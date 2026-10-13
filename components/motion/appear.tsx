"use client";

import { useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { gsap, useGSAP } from "./gsap";

type AppearProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  // "load" anima ao abrir a página; "scroll", quando o bloco entra na tela.
  on?: "load" | "scroll";
  // Desfoque na entrada, para listas que chegam em cascata.
  blur?: boolean;
  // Anima os filhos marcados com data-stagger, um depois do outro.
  stagger?: boolean;
};

export function Appear({ children, className, delay = 0, on = "scroll", blur = false, stagger = false }: AppearProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const targets = stagger ? el.querySelectorAll("[data-stagger]") : el;
      const scrollTrigger = on === "scroll" ? { trigger: el, start: "top 85%", once: true } : undefined;
      const useBlur = blur && !reduced;
      gsap.set(el, { autoAlpha: 1 });
      gsap.fromTo(
        targets,
        { autoAlpha: 0, y: reduced ? 0 : 22, ...(useBlur ? { filter: "blur(10px)" } : {}) },
        {
          autoAlpha: 1,
          y: 0,
          ...(useBlur ? { filter: "blur(0px)", clearProps: "filter" } : {}),
          duration: reduced ? 0.5 : 1,
          ease: "expo.out",
          delay,
          stagger: stagger ? 0.07 : 0,
          scrollTrigger,
        },
      );
    },
    { scope: ref, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={className} data-reveal={on === "load" ? "" : undefined}>
      {children}
    </div>
  );
}
