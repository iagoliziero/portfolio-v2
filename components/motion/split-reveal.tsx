"use client";

import { useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { gsap, SplitText, useGSAP } from "./gsap";

type SplitRevealProps = {
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
  children: string;
  delay?: number;
  // Anima ao carregar a página em vez de esperar o scroll (usado no início).
  onLoad?: boolean;
};

// Título que sobe letra por letra, cada palavra dentro da própria máscara.
export function SplitReveal({ as: Tag = "h2", id, className, children, delay = 0, onLoad = false }: SplitRevealProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const scrollTrigger = onLoad ? undefined : { trigger: el, start: "top 85%", once: true };
      if (reduced) {
        gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, delay, scrollTrigger });
        return;
      }
      const split = SplitText.create(el, { type: "words,chars", mask: "words" });
      gsap.set(el, { autoAlpha: 1 });
      gsap.from(split.chars, { yPercent: 120, rotate: 6, duration: 1.1, ease: "expo.out", stagger: 0.03, delay, scrollTrigger });
      return () => split.revert();
    },
    { scope: ref, dependencies: [reduced, onLoad, delay], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-reveal={onLoad ? "" : undefined}>
      {children}
    </Tag>
  );
}
