import type { Metadata, Viewport } from "next";
import { Archivo, Atkinson_Hyperlegible_Next } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { ExperienceLayer } from "@/components/experience/experience-layer";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { LenisProvider } from "@/components/providers/lenis-provider";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
});

// O Next ainda não tem métricas de fallback para essa fonte; declaramos a reserva.
const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
  adjustFontFallback: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

// Antes da primeira pintura, marca se as animações de entrada vão rodar; o CSS
// esconde o texto do início até o GSAP assumir.
const motionScript = `document.documentElement.dataset.motion = matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on";`;

export const metadata: Metadata = {
  title: "Iago Liziero, desenvolvedor full stack",
  description:
    "Portfólio de Iago Liziero, desenvolvedor full stack: projetos, stack e contato.",
};

export const viewport: Viewport = {
  themeColor: "#0b0c16",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${atkinson.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body className="font-sans text-body">
        <LenisProvider>
          <ExperienceLayer />
          <Header />
          {children}
          <Footer />
        </LenisProvider>
      </body>
    </html>
  );
}
