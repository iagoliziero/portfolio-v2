"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { sceneTitles } from "@/constants/landing";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { GiantTitles } from "./giant-titles";
import { GlassDrop } from "./glass-drop";
import { ParticleField } from "./particle-field";
import { measureScenes, pointer } from "./scene-state";

// Liga a cena à página: mede as seções, segue o mouse e, com movimento
// reduzido, só redesenha quando a página rola.
function SceneDriver({ still }: { still: boolean }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    measureScenes();
    const onResize = () => {
      measureScenes();
      invalidate();
    };
    const onScroll = () => {
      if (still) invalidate();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const observer = new ResizeObserver(onResize);
    observer.observe(document.body);
    document.fonts?.ready.then(onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [invalidate, still]);

  return null;
}

export default function Experience() {
  const still = usePrefersReducedMotion();

  return (
    <Canvas
      camera={{ fov: 40, position: [0, 0, 8], near: 0.1, far: 60 }}
      dpr={[1, 1.5]}
      flat
      frameloop={still ? "demand" : "always"}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => gl.setClearColor("#0b0c16", 1)}
    >
      <SceneDriver still={still} />
      {/* Luzes de estúdio só para os reflexos do vidro; nada é baixado da rede. */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 5, -6]} scale={[12, 2, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#a69bff" position={[-7, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#6fe0ff" position={[7, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#ffffff" position={[0, 0, 9]} scale={3} />
      </Environment>
      <GiantTitles titles={sceneTitles} />
      <ParticleField still={still} />
      <GlassDrop still={still} />
    </Canvas>
  );
}
