"use client";

import { useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { gsap, useGSAP } from "./gsap";

// Puxa o elemento na direção do cursor e devolve com uma curva de saída
// exponencial. Só reage a mouse.
export function Magnetic({ children, strength = 0.32 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (!el || reduced || !contextSafe) return;
      const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "expo.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "expo.out" });
      const onMove = contextSafe((event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const rect = el.getBoundingClientRect();
        xTo((event.clientX - rect.left - rect.width / 2) * strength);
        yTo((event.clientY - rect.top - rect.height / 2) * strength);
      });
      const onLeave = contextSafe(() => {
        xTo(0);
        yTo(0);
      });
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      return () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: ref, dependencies: [reduced, strength], revertOnUpdate: true },
  );

  return (
    <span ref={ref} className="inline-block">
      {children}
    </span>
  );
}
