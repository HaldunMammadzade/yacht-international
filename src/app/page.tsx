import { Comparison } from "@/components/Comparison";
import { Concierge } from "@/components/Concierge";
import { Configurator } from "@/components/configurator/Configurator";
import { Finale } from "@/components/Finale";
import { Fleet } from "@/components/Fleet";
import { Footer } from "@/components/Footer";
import { Globe } from "@/components/Globe";
import { Hero } from "@/components/Hero";
import { Manifesto } from "@/components/Manifesto";
import { Navbar } from "@/components/Navbar";
import { PointerFX } from "@/components/PointerFX";
import { Preloader } from "@/components/Preloader";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { RoiCalculator } from "@/components/RoiCalculator";
import { StatsBand } from "@/components/StatsBand";
import { Vault } from "@/components/Vault";

export default function Home() {
  return (
    <LanguageProvider>
      <SmoothScroll>
        <Preloader />
        <Navbar />
        <main>
          <Hero />
          <Manifesto />
          <StatsBand />
          <Fleet />
          <Configurator />
          <Comparison />
          <Globe />
          <RoiCalculator />
          <Vault />
          <Finale />
        </main>
        <Footer />
        <Concierge />
        <PointerFX />
      </SmoothScroll>
    </LanguageProvider>
  );
}
