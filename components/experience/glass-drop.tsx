"use client";

import { MeshTransmissionMaterial } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { pointer, readScene } from "./scene-state";

// A gota fica na frente das partículas; o material de transmissão renderiza
// a cena inteira num buffer e a refrata, então os pontos entortam através dela.
const DEPTH = 2.6;
const SPOTS_WIDE = [[0.22, 0.12], [-0.1, 0.06], [0.1, -0.06], [-0.22, 0.22], [0.17, 0.2]];
// No celular a gota fica na borda de cada forma, sem cobrir o rosto.
const SPOTS_NARROW = [[0.18, 0.2], [0.22, 0.16], [-0.2, 0.12], [0.2, 0.3], [0.2, 0.25]];

const { damp, lerp } = THREE.MathUtils;

// Icosfera soldada: sem a costura de UV da esfera comum, as normais ficam
// lisas depois da deformação.
function buildDrop(detail: number) {
  const ico = new THREE.IcosahedronGeometry(1, detail);
  ico.deleteAttribute("normal");
  ico.deleteAttribute("uv");
  const drop = mergeVertices(ico);
  drop.computeVertexNormals();
  ico.dispose();
  return drop;
}

export function GlassDrop({ still }: { still: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const narrow = useThree((state) => state.size.width < 768);
  const geometry = useMemo(() => buildDrop(narrow ? 14 : 22), [narrow]);
  const base = useMemo(() => Float32Array.from(geometry.attributes.position.array), [geometry]);
  const helpers = useMemo(
    () => ({
      raycaster: new THREE.Raycaster(),
      plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), -DEPTH),
      hit: new THREE.Vector3(),
      ndc: new THREE.Vector2(),
      depth: new THREE.Vector3(0, 0, DEPTH),
    }),
    [],
  );
  const live = useRef({ x: 0, y: 0, vx: 0, vy: 0, time: 0, grow: still ? 1 : 0, stretch: 0, scene: 0, shaped: false });

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    const drop = mesh.current;
    if (!drop) return;
    const dt = Math.min(delta, 1 / 20);
    const s = live.current;
    if (!still) s.time += dt;

    // Forma líquida: deslocamento radial que muda com o tempo.
    if (!still || !s.shaped) {
      const position = drop.geometry.attributes.position as THREE.BufferAttribute;
      const array = position.array as Float32Array;
      const t = s.time;
      for (let i = 0; i < array.length; i += 3) {
        const x = base[i];
        const y = base[i + 1];
        const z = base[i + 2];
        const n =
          Math.sin(x * 1.8 + t * 0.9) * Math.sin(y * 1.6 + t * 0.7) * Math.sin(z * 1.7 + t * 0.8) * 0.24 +
          Math.sin(y * 3.1 + t * 1.3) * 0.05;
        array[i] = x * (1 + n);
        array[i + 1] = y * (1 + n);
        array[i + 2] = z * (1 + n);
      }
      position.needsUpdate = true;
      drop.geometry.computeVertexNormals();
      s.shaped = true;
    }

    const view = state.viewport.getCurrentViewport(state.camera, helpers.depth);
    const scene = readScene();
    const wide = state.size.width >= 768;
    const spots = wide ? SPOTS_WIDE : SPOTS_NARROW;
    const a = Math.min(spots.length - 2, Math.floor(scene));
    const f = scene - a;
    let tx = lerp(spots[a][0], spots[a + 1][0], f) * view.width + Math.sin(s.time * 0.5) * view.width * 0.02;
    let ty = lerp(spots[a][1], spots[a + 1][1], f) * view.height + Math.cos(s.time * 0.4) * view.height * 0.02;

    // Com mouse, a gota persegue o cursor como uma lente.
    if (pointer.active && wide && !still) {
      helpers.ndc.set(pointer.x, pointer.y);
      helpers.raycaster.setFromCamera(helpers.ndc, state.camera);
      if (helpers.raycaster.ray.intersectPlane(helpers.plane, helpers.hit)) {
        tx = helpers.hit.x;
        ty = helpers.hit.y;
      }
    }

    if (still) {
      s.x = tx;
      s.y = ty;
    } else {
      // Mola amortecida: a gota chega, passa um pouco e volta.
      s.vx += ((tx - s.x) * 30 - s.vx * 7.5) * dt;
      s.vy += ((ty - s.y) * 30 - s.vy * 7.5) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }

    s.grow = still ? 1 : damp(s.grow, s.time > 1.1 ? 1 : 0, 3.2, dt);
    const scrollSpeed = Math.abs(scene - s.scene) / Math.max(dt, 1e-3);
    s.scene = scene;
    const speed = Math.hypot(s.vx, s.vy) * 0.06 + scrollSpeed * 0.5;
    s.stretch = still ? 0 : damp(s.stretch, Math.min(speed, 0.4), 8, dt);

    const size = (wide ? Math.min(view.height * 0.16, view.width * 0.12) : view.width * 0.19) * s.grow;
    drop.visible = s.grow > 0.01;
    drop.position.set(s.x, s.y, DEPTH);
    drop.scale.set(size * (1 - s.stretch * 0.3), size * (1 + s.stretch), size * (1 - s.stretch * 0.3));
    drop.rotation.set(s.time * 0.15, s.time * 0.21, 0);
  });

  return (
    <mesh ref={mesh} geometry={geometry}>
      {/* Sem a face de trás e com pouca espessura, a gota mostra o que está
          logo atrás dela (ampliado, com as bordas em cores) em vez de virar a
          imagem e escurecer. */}
      <MeshTransmissionMaterial
        thickness={0.55}
        roughness={0.02}
        ior={1.3}
        chromaticAberration={0.8}
        anisotropicBlur={0.06}
        distortion={0.25}
        distortionScale={0.4}
        temporalDistortion={0.05}
        samples={narrow ? 4 : 6}
        resolution={narrow ? 256 : 512}
        envMapIntensity={1.6}
        color="#ffffff"
      />
    </mesh>
  );
}
