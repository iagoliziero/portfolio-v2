import { hero } from "@/constants/landing";
import { Appear } from "../motion/appear";
import { Magnetic } from "../motion/magnetic";
import { SplitReveal } from "../motion/split-reveal";

export default function HeroSection() {
  return (
    <section id="top" data-scene="0" aria-labelledby="hero-title" className="relative grid min-h-svh place-items-center px-5 sm:px-8">
      <div className="relative text-center">
        {/* Um halo escuro atrás do texto mantém a leitura sobre a esfera de luz. */}
        <div aria-hidden className="hero-halo" />
        <SplitReveal as="h1" id="hero-title" onLoad delay={0.55} className="font-display text-display expanded text-balance">
          {hero.name}
        </SplitReveal>
        <Appear on="load" delay={1.05}>
          <p className="mt-5 text-lead text-nevoa">{hero.role}</p>
        </Appear>
        <Appear on="load" delay={1.25} className="mt-9 flex flex-wrap justify-center gap-3">
          <Magnetic>
            <a href="#projects" className="btn btn-solid">
              {hero.primaryCta}
            </a>
          </Magnetic>
          <Magnetic>
            <a href="#contact" className="btn btn-ghost">
              {hero.secondaryCta}
            </a>
          </Magnetic>
        </Appear>
      </div>
      <Appear on="load" delay={1.9} className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-3 text-sm text-nevoa">
        <span>{hero.scrollCue}</span>
        <span aria-hidden className="scroll-line" />
      </Appear>
    </section>
  );
}
