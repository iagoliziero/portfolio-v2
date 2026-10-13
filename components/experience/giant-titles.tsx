"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { readScene } from "./scene-state";

// Título vazado e gigante atrás da cena. Fica dentro do WebGL para que a gota
// de vidro também o refrate.
const DEPTH = -3.5;
// Altura de cada título, em fração da tela: embaixo quando o texto da seção
// está no meio, em cima quando o conteúdo fica embaixo. Assim o contorno não
// atravessa os parágrafos.
const ANCHORS = [0, -0.36, -0.36, 0.36, 0.34];

function smooth(a: number, b: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function drawTitle(word: string, family: string) {
  const width = 2048;
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) return null;
  probe.font = `800 400px ${family}`;
  if ("fontStretch" in probe) probe.fontStretch = "expanded";
  const size = Math.floor((400 * width * 0.98) / probe.measureText(word).width);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.ceil(size * 1.05);
  const g = canvas.getContext("2d");
  if (!g) return null;
  g.font = `800 ${size}px ${family}`;
  if ("fontStretch" in g) g.fontStretch = "expanded";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineWidth = 2;
  g.strokeStyle = "rgba(166, 155, 255, 0.32)";
  g.strokeText(word, width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function GiantTitles({ titles }: { titles: string[] }) {
  const [textures, setTextures] = useState<(THREE.CanvasTexture | null)[]>([]);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const depth = useMemo(() => new THREE.Vector3(0, 0, DEPTH), []);

  useEffect(() => {
    let cancelled = false;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "sans-serif";
    document.fonts
      .load(`800 200px ${family}`)
      .catch(() => [])
      .then(() => {
        if (!cancelled) setTextures(titles.map((word) => (word ? drawTitle(word, family) : null)));
      });
    return () => {
      cancelled = true;
    };
  }, [titles]);

  useEffect(() => () => textures.forEach((texture) => texture?.dispose()), [textures]);

  useFrame((state) => {
    const scene = readScene();
    const view = state.viewport.getCurrentViewport(state.camera, depth);
    meshes.current.forEach((mesh, i) => {
      const texture = textures[i];
      if (!mesh || !texture) return;
      const distance = scene - i;
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = 1 - smooth(0.2, 0.7, Math.abs(distance));
      mesh.visible = material.opacity > 0.01;
      const image = texture.image as HTMLCanvasElement;
      const width = view.width * 0.96;
      mesh.scale.set(width, (width * image.height) / image.width, 1);
      // Sobe mais devagar que a página: um leve parallax.
      mesh.position.set(0, (ANCHORS[i] ?? 0) * view.height - distance * view.height * 0.35, DEPTH);
    });
  });

  return (
    <>
      {textures.map((texture, i) =>
        texture ? (
          <mesh
            key={i}
            ref={(el) => {
              meshes.current[i] = el;
            }}
          >
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={0} toneMapped={false} />
          </mesh>
        ) : null,
      )}
    </>
  );
}
