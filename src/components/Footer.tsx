"use client";

import { MessageCircle, Ship } from "lucide-react";
import { LanguageToggle } from "@/components/Navbar";
import { useContact } from "@/components/providers/CatalogProvider";
import { useLang } from "@/components/providers/LanguageProvider";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { Emblem, TelegramIcon } from "@/components/ui";

export function Footer() {
  const { t } = useLang();
  const contact = useContact();
  const scrollTo = useScrollTo();
  const links = [
    { id: "#fleet", label: t.nav.fleet },
    { id: "#configurator", label: t.nav.configurator },
    { id: "#comparison", label: t.nav.compare },
    { id: "#logistics", label: t.nav.logistics },
    { id: "#roi", label: t.nav.roi },
    { id: "#vault", label: t.nav.vault },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-white/5 bg-midnight pt-20 pb-28">
      <div className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[80%] -translate-x-1/2 rounded-full bg-gold/[0.06] blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-4" dir="ltr">
              <Emblem className="h-14 w-14" />
              <div>
                <div className="text-gold-gradient font-serif text-xl tracking-[0.3em]">YACHT</div>
                <div className="mt-1 font-serif text-[11px] tracking-[0.55em] text-alabaster/70">INTERNATIONAL</div>
              </div>
            </div>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-alabaster/50">{t.footer.tagline}</p>
            <LanguageToggle className="mt-6 w-fit" />
          </div>

          <div>
            <h4 className="text-[11px] font-semibold tracking-[0.32em] text-gold uppercase">{t.footer.explore}</h4>
            <ul className="mt-5 space-y-3">
              {links.map((l) => (
                <li key={l.id}>
                  <button onClick={() => scrollTo(l.id)} className="cursor-pointer text-sm text-alabaster/60 transition hover:text-champagne">
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold tracking-[0.32em] text-gold uppercase">{t.footer.office}</h4>
            <div className="mt-5 space-y-4">
              <a
                href={contact.whatsapp(t.concierge.waIntro)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm text-alabaster/75 transition hover:text-champagne"
              >
                <MessageCircle className="h-4 w-4 text-gold" />
                <span>
                  {t.footer.whatsapp}
                  <span className="block text-alabaster/45" dir="ltr">
                    {contact.display}
                  </span>
                </span>
              </a>
              <a
                href={contact.telegram(t.concierge.waIntro)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm text-alabaster/75 transition hover:text-champagne"
              >
                <TelegramIcon className="h-4 w-4 text-gold" />
                <span>
                  {t.footer.telegram}
                  <span className="block text-alabaster/45" dir="ltr">
                    {contact.display}
                  </span>
                </span>
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold tracking-[0.32em] text-gold uppercase">{t.footer.hubs}</h4>
            <p className="mt-5 text-sm leading-relaxed text-alabaster/60">{t.footer.hubsValue}</p>
            <p className="mt-4 flex items-center gap-2 text-xs text-alabaster/45">
              <Ship className="h-3.5 w-3.5 text-gold" />
              {t.footer.logistics}
            </p>
          </div>
        </div>

        <div className="hairline mt-16" />
        <div className="mt-8 flex flex-col gap-4 text-[11.5px] leading-relaxed text-alabaster/35 lg:flex-row lg:items-start lg:justify-between">
          <p className="max-w-3xl">{t.footer.legal}</p>
          <p className="shrink-0">© 2026 Yacht International. {t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
