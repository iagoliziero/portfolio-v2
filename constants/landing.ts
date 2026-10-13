import {
  heroLinksProps as links,
  projectProps as project,
  stackProps as stacks,
} from "@/types/types";

// Todo o texto do site mora aqui: troque à vontade sem mexer nos componentes.

export const navLinks: links[] = [
  { label: "Sobre", href: "#about" },
  { label: "Stack", href: "#stack" },
  { label: "Projetos", href: "#projects" },
  { label: "Contato", href: "#contact" },
];

export const hero = {
  name: "Iago Liziero",
  role: "Desenvolvedor full stack",
  primaryCta: "Ver projetos",
  secondaryCta: "Falar comigo",
  scrollCue: "Role para explorar",
};

export const about = {
  title: "Sobre",
  paragraphs: [
    "Eu sou Iago Liziero, desenvolvedor full stack júnior, em início de carreira, e gosto de entender antes de construir. Antes de escrever código, penso no problema, no contexto e em quem vai usar a solução.",
    "Meu foco está em construir interfaces claras e backends robustos. Hoje, trabalho desenvolvendo aplicações web full stack e busco evoluir em arquitetura de sistemas e design de APIs.",
  ],
};

export const stackSection = {
  title: "Stack",
  note: "Isso é o que eu realmente uso no dia a dia.",
};

export const stack: stacks[] = [
  {
    id: 1,
    stackType: "frontend",
    stackItems: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "HTML5",
      "CSS3",
    ],
  },
  {
    id: 2,
    stackType: "backend",
    stackItems: ["PHP", "Laravel", "Selenium", "Node.js", "Express.js"],
  },
  {
    id: 3,
    stackType: "database",
    stackItems: ["MySQL", "MongoDB"],
  },
  {
    id: 4,
    stackType: "devops",
    stackItems: ["Git", "GitHub", "Docker", "Rancher Desktop"],
  },
];

export const stackLabels: Record<stacks["stackType"], string> = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Banco de dados",
  devops: "DevOps",
  other: "Outros",
};

export const projectsSection = {
  title: "Projetos",
  linkLabel: "Ver código no GitHub",
};

export const projects: project[] = [
  {
    id: 1,
    title: "Peak Form",
    context: "Plataforma front-end para gerenciamento de treinos integrada a um backend MVC.",
    problem: "Gerenciar autenticação e estado global de forma consistente no front-end.",
    solution: "Autenticação JWT integrada ao backend e estado global com Context API.",
    stack: ["Vite", "React", "JavaScript", "Tailwind"],
    link: "https://github.com/iagoliziero/peak-form",
  },
  {
    id: 2,
    title: "Backend Peak Form",
    context: "API REST para gerenciamento de usuários, treinos e métricas corporais.",
    problem: "Ausência de backend seguro e estruturado para persistência de dados.",
    solution: "Backend em Node.js com JWT e PostgreSQL.",
    stack: ["Node.js", "JavaScript", "Express", "JWT", "PostgreSQL"],
    link: "https://github.com/iagoliziero/backend-peakform",
  },
];

export const contact = {
  title: "Vamos conversar?",
  text: "Aberto a conversas sobre software, ideias ou projetos interessantes.",
  email: "contatoiagoliziero@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/iagoliziero" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/iagoliziero/" },
  ] satisfies links[],
};

// Títulos gigantes que aparecem atrás da cena 3D em cada seção (o início não tem).
export const sceneTitles = ["", "SOBRE", "STACK", "PROJETOS", "CONTATO"];
