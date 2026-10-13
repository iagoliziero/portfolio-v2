import AboutMe from "@/components/sections/about-me-section";
import Contact from "@/components/sections/contact-section";
import HeroSection from "@/components/sections/hero-section";
import Projects from "@/components/sections/projects-section";
import TechStack from "@/components/sections/tech-stack-section";

// Cada seção tem um data-scene (0 a 4) que diz à cena 3D qual forma mostrar.
export default function Home() {
  return (
    <main className="relative z-10">
      <HeroSection />
      <AboutMe />
      <TechStack />
      <Projects />
      <Contact />
    </main>
  );
}
