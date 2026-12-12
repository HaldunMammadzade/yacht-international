"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/components/providers/LanguageProvider";
import { Emblem, Eyebrow } from "@/components/ui";

/** A statement of intent whose words light up, one by one, as the reader scrolls through it. */
export function Manifesto() {
  const { t } = useLang();
  const textRef = useRef<HTMLParagraphElement>(null);
  const words = t.manifesto.text.split(" ");
  const count = words.length;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = textRef.current;
    if (!el) return;
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 82%",
      end: "bottom 48%",
      onUpdate: (self) => el.style.setProperty("--p", (self.progress * (count + 4)).toFixed(2)),
    });
    return () => trigger.kill();
  }, [count]);

  return (
    <section className="relative z-10 -mt-px overflow-hidden bg-midnight pt-24 pb-20 sm:pt-36 sm:pb-28">
      <div className="pointer-events-none absolute top-0 left-1/2 h-[520px] w-[min(1100px,120%)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.09),transparent_62%)]" />
      <div className="relative mx-auto max-w-5xl px-6 sm:px-10">
        <div data-reveal>
          <Eyebrow>{t.manifesto.eyebrow}</Eyebrow>
        </div>
        <p
          ref={textRef}
          className="lit mt-8 font-serif text-[clamp(1.3rem,3.5vw,2.9rem)] leading-[1.42] font-medium tracking-[0.03em] text-alabaster sm:mt-10"
        >
          {words.map((word, i) => (
            <Fragment key={`${word}-${i}`}>
              <span style={{ "--i": i } as CSSProperties}>{word}</span>{" "}
            </Fragment>
          ))}
        </p>
        <div data-reveal className="mt-10 flex items-center gap-4 sm:mt-14">
          <Emblem className="h-11 w-11 shrink-0" />
          <span className="h-px w-10 bg-gradient-to-r from-gold to-transparent rtl:bg-gradient-to-l" />
          <span className="text-[11px] font-semibold tracking-[0.3em] text-alabaster/55 uppercase">{t.manifesto.signature}</span>
        </div>
      </div>
    </section>
  );
}
