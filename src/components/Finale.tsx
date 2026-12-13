"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { useContact } from "@/components/providers/CatalogProvider";
import { useLang } from "@/components/providers/LanguageProvider";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { Button, Eyebrow, LinkButton, SplitWords, TelegramIcon } from "@/components/ui";
import { still } from "@/lib/data";

const BAND = Array.from({ length: 4 }, (_, i) => i);

/** Closing act: the film returns behind an oversized wordmark and a single invitation. */
export function Finale() {
  const { t } = useLang();
  const contact = useContact();
  const scrollTo = useScrollTo();
  const sectionRef = useRef<HTMLElement>(null);
  const f = t.finale;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gctx = gsap.context(() => {
      const scrollTrigger = { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.6 };
      gsap.fromTo("[data-band]", { xPercent: -4 }, { xPercent: -34, ease: "none", scrollTrigger });
      gsap.fromTo("[data-backdrop]", { yPercent: -9 }, { yPercent: 9, ease: "none", scrollTrigger });
    }, section);
    return () => gctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative isolate flex min-h-[92svh] items-center overflow-hidden bg-midnight py-28 sm:py-36"
    >
      <div data-backdrop className="absolute -inset-y-[12%] inset-x-0 -z-20">
        <Image src={still(8)} alt="" fill sizes="100vw" className="object-cover object-[50%_45%]" />
      </div>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(4,8,18,0.55)_0%,rgba(4,8,18,0.82)_62%,#040812_100%)]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-56 bg-gradient-to-b from-midnight to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-midnight to-transparent" />

      <div aria-hidden dir="ltr" className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 overflow-hidden">
        <div data-band className="flex w-max font-serif text-[clamp(5rem,19vw,17rem)] leading-none font-medium whitespace-nowrap will-change-transform">
          {BAND.map((i) => (
            <span key={i} className="text-outline px-[0.18em] tracking-[0.06em]">
              YACHT INTERNATIONAL
            </span>
          ))}
        </div>
      </div>

      <div data-reveal="words" className="relative mx-auto flex w-full max-w-4xl flex-col items-center px-6 text-center">
        <Eyebrow className="fx justify-center">{f.eyebrow}</Eyebrow>
        <h2 className="mt-6 font-serif text-[clamp(2.2rem,7.4vw,5.6rem)] leading-[1.06] font-medium tracking-[0.05em]">
          <SplitWords text={f.title} baseDelay={100} className="gold-char" />
        </h2>
        <p
          className="fx mt-7 max-w-2xl text-base leading-relaxed font-light text-alabaster/75 sm:text-xl"
          style={{ "--d": "420ms" } as CSSProperties}
        >
          {f.text}
        </p>
        <div
          className="fx mt-10 flex w-full max-w-sm flex-col items-stretch gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4"
          style={{ "--d": "560ms" } as CSSProperties}
        >
          <LinkButton href={contact.whatsapp(t.concierge.waIntro)} className="px-9 py-4">
            <MessageCircle className="h-4 w-4" />
            {f.cta}
          </LinkButton>
          <LinkButton href={contact.telegram(t.concierge.waIntro)} variant="ghost" className="bg-midnight/40 px-9 py-4 backdrop-blur-md">
            <TelegramIcon className="h-4 w-4" />
            {f.telegram}
          </LinkButton>
          <Button variant="ghost" onClick={() => scrollTo("#configurator")} className="bg-midnight/40 px-9 py-4 backdrop-blur-md">
            {f.secondary}
            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
          </Button>
        </div>
        <p className="fx mt-7 text-[10.5px] tracking-[0.3em] text-alabaster/45 uppercase" style={{ "--d": "700ms" } as CSSProperties}>
          {f.note}
        </p>
      </div>
    </section>
  );
}
