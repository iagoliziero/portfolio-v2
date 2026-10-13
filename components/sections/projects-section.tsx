import { projects, projectsSection } from "@/constants/landing";
import { ProjectCard } from "../motion/project-card";
import { SplitReveal } from "../motion/split-reveal";

const ACCENTS = ["#a69bff", "#6fe0ff"];

// A "tela" de partículas ondula no alto; os cards ficam embaixo.
export default function Projects() {
  return (
    <section
      id="projects"
      data-scene="3"
      aria-labelledby="projects-title"
      className="relative mx-auto flex min-h-[150svh] w-full max-w-7xl flex-col justify-end px-5 pb-[12svh] sm:px-8"
    >
      <SplitReveal id="projects-title" className="font-display text-heading expanded">
        {projectsSection.title}
      </SplitReveal>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {projects.map((project, i) => (
          <ProjectCard key={project.id} project={project} accent={ACCENTS[i % ACCENTS.length]} linkLabel={projectsSection.linkLabel} />
        ))}
      </div>
    </section>
  );
}
