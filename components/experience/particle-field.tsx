"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createShapes, sampleGlyph, samplePortrait } from "./particle-shapes";
import { particleFragment, particleVertex } from "./particle-shaders";
import { pointer, readScene } from "./scene-state";

// Lugar da nuvem em cada seção, em fração da tela (x, y). O texto de cada
// seção ocupa o outro lado.
const SPOTS_WIDE = [[0, 0], [-0.25, 0], [0.25, 0], [0, 0.24], [0, 0.2]];
const SPOTS_NARROW = [[0, 0.06], [0, 0.22], [0, 0.22], [0, 0.22], [0, 0.2]];

const { damp, lerp } = THREE.MathUtils;
const ease = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

function fitsFor(width: number, height: number, wide: boolean) {
  if (wide) {
    return [
      Math.min(1.1, (height * 0.7) / 4.2),
      Math.min(1, (width * 0.44) / 3.9, (height * 0.8) / 3.9),
      Math.min(1, (width * 0.38) / 4.2, (height * 0.8) / 3.2),
      Math.min(1, (width * 0.56) / 5.4, (height * 0.38) / 3.4),
      Math.min(1, (height * 0.4) / 4),
    ];
  }
  const side = Math.min(1, (width * 0.86) / 4.6, (height * 0.42) / 4.2);
  return [Math.min(1, (width * 0.92) / 4.2), side, side, side, side];
}

export function ParticleField({ still }: { still: boolean }) {
  const points = useRef<THREE.Points>(null);
  const narrow = useThree((state) => state.size.width < 768);
  const invalidate = useThree((state) => state.invalidate);
  const shapes = useMemo(() => createShapes(narrow ? 96 : 128), [narrow]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(shapes.sphere, 3));
    g.setAttribute("aRings", new THREE.BufferAttribute(shapes.rings, 3));
    g.setAttribute("aPlane", new THREE.BufferAttribute(shapes.plane, 3));
    g.setAttribute("aPortrait", new THREE.BufferAttribute(shapes.portrait, 3));
    g.setAttribute("aAt", new THREE.BufferAttribute(shapes.at, 3));
    g.setAttribute("aScatter", new THREE.BufferAttribute(shapes.scatter, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(shapes.seed, 1));
    g.setAttribute("aLum", new THREE.BufferAttribute(shapes.lum, 1));
    g.setAttribute("aRing", new THREE.BufferAttribute(shapes.ring, 1));
    return g;
  }, [shapes]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uShape: { value: 0 },
          uTime: { value: 0 },
          uIntro: { value: 0 },
          uMouse: { value: new THREE.Vector2() },
          uMouseOn: { value: 0 },
          uSize: { value: 30 },
          uDpr: { value: 1 },
          uScale: { value: 1 },
          uColorA: { value: new THREE.Color("#a69bff") },
          uColorB: { value: new THREE.Color("#6fe0ff") },
          uWarm: { value: new THREE.Color("#fff1e3") },
        },
      }),
    [],
  );

  const helpers = useMemo(
    () => ({
      raycaster: new THREE.Raycaster(),
      plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
      hit: new THREE.Vector3(),
      ndc: new THREE.Vector2(),
    }),
    [],
  );
  const live = useRef({ scene: 0, time: 0, intro: still ? 1 : 0, mx: 0, my: 0, on: 0 });

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  // O rosto e o @ dependem da foto e da fonte; entram quando carregam.
  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.onload = () => {
      const target = points.current;
      if (cancelled || !target) return;
      const { positions, lum } = samplePortrait(image, shapes.side);
      const g = target.geometry;
      (g.attributes.aPortrait.array as Float32Array).set(positions);
      (g.attributes.aLum.array as Float32Array).set(lum);
      g.attributes.aPortrait.needsUpdate = true;
      g.attributes.aLum.needsUpdate = true;
      invalidate();
    };
    image.src = "/img-iago.png";

    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "sans-serif";
    document.fonts
      .load(`800 200px ${family}`)
      .catch(() => [])
      .then(() => {
        const target = points.current;
        if (cancelled || !target) return;
        const positions = sampleGlyph("@", family, shapes.count);
        const g = target.geometry;
        (g.attributes.aAt.array as Float32Array).set(positions);
        g.attributes.aAt.needsUpdate = true;
        invalidate();
      });

    return () => {
      cancelled = true;
    };
  }, [shapes, invalidate]);

  useFrame((state, delta) => {
    const mesh = points.current;
    if (!mesh) return;
    const uniforms = (mesh.material as THREE.ShaderMaterial).uniforms;
    const dt = Math.min(delta, 1 / 20);
    const s = live.current;

    const target = readScene();
    s.scene = still ? target : damp(s.scene, target, 5, dt);
    if (!still) {
      s.time += dt;
      s.intro = Math.min(1, s.intro + dt / 2.4);
    }

    const { raycaster, plane, hit, ndc } = helpers;
    ndc.set(pointer.x, pointer.y);
    raycaster.setFromCamera(ndc, state.camera);
    if (raycaster.ray.intersectPlane(plane, hit)) {
      s.mx = damp(s.mx, hit.x, 10, dt);
      s.my = damp(s.my, hit.y, 10, dt);
    }
    s.on = still ? 0 : damp(s.on, pointer.active ? 1 : 0, 4, dt);

    uniforms.uShape.value = s.scene;
    uniforms.uTime.value = s.time;
    uniforms.uIntro.value = s.intro;
    uniforms.uMouse.value.set(s.mx, s.my);
    uniforms.uMouseOn.value = s.on;
    uniforms.uDpr.value = state.viewport.dpr;

    const { width, height } = state.viewport;
    const wide = state.size.width >= 768;
    const spots = wide ? SPOTS_WIDE : SPOTS_NARROW;
    const fits = fitsFor(width, height, wide);
    let x = spots[0][0];
    let y = spots[0][1];
    let fit = fits[0];
    for (let k = 1; k < spots.length; k++) {
      const w = ease(s.scene - (k - 1));
      x = lerp(x, spots[k][0], w);
      y = lerp(y, spots[k][1], w);
      fit = lerp(fit, fits[k], w);
    }
    mesh.position.set(x * width, y * height, 0);
    mesh.scale.setScalar(fit);
    // Os pontos encolhem junto com a cena; senão o rosto estoura em telas pequenas.
    uniforms.uScale.value = fit;
    mesh.rotation.set(-s.my * 0.04 * s.on, s.mx * 0.05 * s.on, 0);
  });

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} />;
}
