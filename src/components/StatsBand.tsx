"use client";

import type { CSSProperties } from "react";
import { Anchor } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { glass } from "@/components/ui";

export function StatsBand() {
  const { t } = useLang();
  const destinations = [...t.destinations, ...t.destinations];

  return (
    <section className="relative z-10 bg-midnight pt-2 pb-20 sm:pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {t.stats.map((s, i) => (
            <div
              key={s.value}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as CSSProperties}
              className={`${glass} spot group relative overflow-hidden rounded-2xl p-5 sm:p-8`}
            >
              <div className="pointer-events-none absolute -top-16 -end-16 h-40 w-40 rounded-full bg-gold/10 blur-3xl transition-opacity duration-700 group-hover:opacity-100 sm:opacity-60" />
              <div className="text-gold-gradient font-serif text-[1.7rem] font-medium tracking-[0.04em] sm:text-4xl">
                <span dir={/[\u0600-\u06FF]/.test(s.value) ? "rtl" : "ltr"}>{s.value}</span>
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-alabaster/55 sm:text-[13px]">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-14 overflow-hidden border-y border-white/5 py-5" dir="ltr">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r sm:w-32 from-midnight to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l sm:w-32 from-midnight to-transparent" />
        <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
          {destinations.map((d, i) => (
            <span key={`${d}-${i}`} className="flex items-center gap-10 font-serif text-sm tracking-[0.32em] text-alabaster/45 uppercase">
              {i % t.destinations.length === 0 && (
                <span className="text-[10px] font-sans font-semibold tracking-[0.4em] text-gold">{t.destinationsLabel}</span>
              )}
              {d}
              <Anchor className="h-3 w-3 text-gold/50" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
