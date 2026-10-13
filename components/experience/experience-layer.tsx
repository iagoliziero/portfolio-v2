"use client";

import dynamic from "next/dynamic";

const Experience = dynamic(() => import("./experience"), { ssr: false });

// Camada 3D fixa atrás de toda a página; o conteúdo rola por cima.
export function ExperienceLayer() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <Experience />
    </div>
  );
}
