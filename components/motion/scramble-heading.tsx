"use client";

import { useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { gsap, useGSAP } from "./gsap";

// Título que embaralha os caracteres e se resolve ao entrar na tela.
export function ScrambleHeading({ id, className, children }: { id?: string; className?: string; children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const scrollTrigger = { trigger: el, start: "top 85%", once: true };
      if (reduced) {
        gsap.from(el, { autoAlpha: 0, duration: 0.6, scrollTrigger });
        return;
      }
      gsap.to(el, {
        duration: 1.6,
        ease: "none",
        scrambleText: { text: children, chars: "<>/{}[]=+*01", revealDelay: 0.35, speed: 0.55 },
        scrollTrigger,
      });
    },
    { scope: ref, dependencies: [reduced, children], revertOnUpdate: true },
  );

  return (
    <h2 ref={ref} id={id} className={className} aria-label={children}>
      {children}
    </h2>
  );
}
