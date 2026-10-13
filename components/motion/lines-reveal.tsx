"use client";

import { useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { gsap, SplitText, useGSAP } from "./gsap";

// Parágrafos que entram linha por linha. O split é refeito sozinho quando a
// fonte carrega ou a largura muda, e a animação acompanha.
export function LinesReveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const paragraphs = el.querySelectorAll("p");
      const scrollTrigger = { trigger: el, start: "top 82%", once: true };
      if (reduced) {
        gsap.from(paragraphs, { autoAlpha: 0, duration: 0.6, stagger: 0.1, scrollTrigger });
        return;
      }
      const split = SplitText.create(paragraphs, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, { yPercent: 105, duration: 1, ease: "expo.out", stagger: 0.07, scrollTrigger }),
      });
      return () => split.revert();
    },
    { scope: ref, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
