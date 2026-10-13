import { stack, stackLabels, stackSection } from "@/constants/landing";
import { Appear } from "../motion/appear";
import { ScrambleHeading } from "../motion/scramble-heading";

// Os anéis de partículas ficam à direita; a lista, à esquerda.
export default function TechStack() {
  return (
    <section
      id="stack"
      data-scene="2"
      aria-labelledby="stack-title"
      className="relative mx-auto grid min-h-[135svh] w-full max-w-7xl items-end px-5 pb-[14svh] sm:px-8 lg:grid-cols-2 lg:items-center lg:pb-0"
    >
      <div className="panel">
        <ScrambleHeading id="stack-title" className="font-display text-heading expanded">
          {stackSection.title}
        </ScrambleHeading>
        <Appear stagger blur className="mt-10">
          <dl className="grid gap-7">
            {stack.map((group) => (
              <div key={group.id} data-stagger>
                <dt className="font-display font-bold text-lavanda">{stackLabels[group.stackType]}</dt>
                <dd className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-lead">
                  {group.stackItems.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <p data-stagger className="mt-9 text-nevoa">
            {stackSection.note}
          </p>
        </Appear>
      </div>
      <div aria-hidden className="hidden lg:block" />
    </section>
  );
}
