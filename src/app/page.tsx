import { Comparison } from "@/components/Comparison";
import { Concierge } from "@/components/Concierge";
import { Configurator } from "@/components/configurator/Configurator";
import { Finale } from "@/components/Finale";
import { Fleet } from "@/components/Fleet";
import { JsonLd } from "@/components/JsonLd";
import { Footer } from "@/components/Footer";
import { Globe } from "@/components/Globe";
import { Hero } from "@/components/Hero";
import { Manifesto } from "@/components/Manifesto";
import { Navbar } from "@/components/Navbar";
import { PointerFX } from "@/components/PointerFX";
import { Preloader } from "@/components/Preloader";
import { CatalogProvider } from "@/components/providers/CatalogProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { RoiCalculator } from "@/components/RoiCalculator";
import { StatsBand } from "@/components/StatsBand";
import { Vault } from "@/components/Vault";
import { getCatalog } from "@/lib/catalog";

export default async function Home() {
  // Live fleet, add-ons, shipping and ROI data (falls back to built-in defaults without Supabase keys).
  const catalog = await getCatalog();

  return (
    <LanguageProvider>
      <JsonLd catalog={catalog} />
      <CatalogProvider catalog={catalog}>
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
      </CatalogProvider>
    </LanguageProvider>
  );
}
