import { contact } from "@/constants/landing";
import { Appear } from "../motion/appear";
import { Magnetic } from "../motion/magnetic";
import { SplitReveal } from "../motion/split-reveal";

// O @ de partículas fica no alto; o convite e o e-mail, embaixo.
export default function Contact() {
  return (
    <section
      id="contact"
      data-scene="4"
      aria-labelledby="contact-title"
      className="relative mx-auto flex min-h-svh w-full max-w-7xl flex-col items-center justify-end px-5 pb-[12svh] text-center sm:px-8"
    >
      <SplitReveal id="contact-title" className="font-display text-heading expanded text-balance">
        {contact.title}
      </SplitReveal>
      <Appear className="mt-6 flex flex-col items-center gap-8">
        <p className="max-w-xl text-lead text-nevoa">{contact.text}</p>
        <Magnetic strength={0.12}>
          {/* Em telas estreitas, o e-mail quebra antes do @, não no meio do domínio. */}
          <a href={`mailto:${contact.email}`} className="email-link font-display text-mail expanded wrap-anywhere">
            {contact.email.split("@")[0]}
            <wbr />@{contact.email.split("@")[1]}
          </a>
        </Magnetic>
        <ul className="flex gap-8">
          {contact.links.map((link) => (
            <li key={link.href}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="link">
                {link.label}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
          ))}
        </ul>
      </Appear>
    </section>
  );
}
