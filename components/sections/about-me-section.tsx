import { about } from "@/constants/landing";
import { LinesReveal } from "../motion/lines-reveal";
import { SplitReveal } from "../motion/split-reveal";

// O rosto em partículas ocupa a metade esquerda (no celular, a parte de cima).
export default function AboutMe() {
  return (
    <section
      id="about"
      data-scene="1"
      aria-labelledby="about-title"
      className="relative mx-auto grid min-h-[135svh] w-full max-w-7xl items-end px-5 pb-[14svh] sm:px-8 lg:grid-cols-2 lg:items-center lg:pb-0"
    >
      <div aria-hidden className="hidden lg:block" />
      <div className="panel">
        <SplitReveal id="about-title" className="font-display text-heading expanded">
          {about.title}
        </SplitReveal>
        <LinesReveal className="mt-8 space-y-5 text-lead text-luz/90">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </LinesReveal>
      </div>
    </section>
  );
}
