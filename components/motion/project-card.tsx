"use client";

import { useId, useRef } from "react";
import type { projectProps } from "@/types/types";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { gsap, useGSAP } from "./gsap";

type ProjectCardProps = {
  project: projectProps;
  accent: string;
  linkLabel: string;
};

// Card que inclina com o mouse; a capa com o nome do projeto ondula como água
// (filtro SVG de deslocamento ligado só durante o hover).
export function ProjectCard({ project, accent, linkLabel }: ProjectCardProps) {
  const card = useRef<HTMLElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const displacement = useRef<SVGFEDisplacementMapElement>(null);
  const filterId = `liquid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const reduced = usePrefersReducedMotion();

  useGSAP(
    (_, contextSafe) => {
      const el = card.current;
      const coverEl = cover.current;
      if (!el || !coverEl || !contextSafe) return;

      gsap.fromTo(
        el,
        { clipPath: "inset(100% 0% 0% 0% round 16px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 16px)",
          duration: reduced ? 0.01 : 1.2,
          ease: "expo.out",
          clearProps: "clipPath",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        },
      );
      if (reduced) return;

      gsap.set(el, { transformPerspective: 900 });
      const rotateX = gsap.quickTo(el, "rotationX", { duration: 0.8, ease: "expo.out" });
      const rotateY = gsap.quickTo(el, "rotationY", { duration: 0.8, ease: "expo.out" });
      const wave = { scale: 0 };
      const paint = () => displacement.current?.setAttribute("scale", wave.scale.toFixed(1));

      const onEnter = contextSafe((event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        coverEl.style.filter = `url(#${filterId})`;
        gsap.to(wave, { scale: 26, duration: 0.7, ease: "expo.out", onUpdate: paint, overwrite: true });
      });
      const onMove = contextSafe((event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const rect = el.getBoundingClientRect();
        rotateY(((event.clientX - rect.left) / rect.width - 0.5) * 10);
        rotateX(-((event.clientY - rect.top) / rect.height - 0.5) * 10);
      });
      const onLeave = contextSafe(() => {
        rotateX(0);
        rotateY(0);
        gsap.to(wave, {
          scale: 0,
          duration: 0.5,
          ease: "expo.out",
          onUpdate: paint,
          overwrite: true,
          onComplete: () => {
            coverEl.style.filter = "";
          },
        });
      });

      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      return () => {
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: card, dependencies: [reduced, filterId], revertOnUpdate: true },
  );

  return (
    <article ref={card} className="relative overflow-hidden rounded-2xl border border-borda bg-superficie">
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter id={filterId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves={2} seed={4} result="noise" />
          <feDisplacementMap ref={displacement} in="SourceGraphic" in2="noise" scale={0} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div ref={cover} className="flex min-h-44 items-end p-6 text-noite" style={{ backgroundColor: accent }}>
        <h3 className="font-display text-title expanded">{project.title}</h3>
      </div>
      <div className="flex flex-col gap-5 p-6">
        <p className="text-luz">{project.context}</p>
        <dl className="grid gap-3 text-[0.98rem]">
          <div>
            <dt className="text-nevoa">Problema</dt>
            <dd className="text-luz">{project.problem}</dd>
          </div>
          <div>
            <dt className="text-nevoa">Decisão técnica</dt>
            <dd className="text-luz">{project.solution}</dd>
          </div>
          <div>
            <dt className="text-nevoa">Stack</dt>
            <dd className="text-luz">{project.stack.join(", ")}</dd>
          </div>
        </dl>
        {project.link && (
          <a href={project.link} target="_blank" rel="noopener noreferrer" className="link self-start font-bold">
            {linkLabel}
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        )}
      </div>
    </article>
  );
}
