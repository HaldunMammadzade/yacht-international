"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Emblem } from "@/components/ui";
import { introStore } from "@/lib/intro";

const MIN_DURATION = 1500;
const MAX_WAIT = 7000;
const EXIT_DURATION = 1700;

/**
 * Opening curtain. Rendered on the server so it covers the very first paint, it holds
 * until the hero sequence is scrubbable and then parts to reveal the film.
 */
export function Preloader() {
  const { t } = useLang();
  const [phase, setPhase] = useState<"loading" | "leaving" | "gone">("loading");
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const started = performance.now();
    let previous = started;
    let shown = 0;
    let raf = 0;
    const timers: number[] = [];

    const leave = () => {
      setPhase("leaving");
      timers.push(window.setTimeout(introStore.setDone, 520));
      timers.push(window.setTimeout(() => setPhase("gone"), EXIT_DURATION));
    };

    const frame = (now: number) => {
      const elapsed = now - started;
      const { progress, ready } = introStore.get();
      const loaded = ready || elapsed > MAX_WAIT ? 1 : progress * 0.96;
      const target = Math.min(loaded, elapsed / MIN_DURATION);
      shown += (target - shown) * (1 - Math.exp(-(now - previous) / 130));
      previous = now;
      if (target - shown < 0.004) shown = target;
      if (counterRef.current) counterRef.current.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown})`;
      if (shown >= 1) {
        leave();
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div className="preloader" data-state={phase} role="status" aria-label={t.hero.loading}>
      <div className="preloader-panel" data-side="top" />
      <div className="preloader-panel" data-side="bottom" />
      <div className="preloader-content flex flex-col items-center justify-center px-6">
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.07] blur-3xl" />
        <Emblem className="relative h-16 w-16 animate-fade-in sm:h-20 sm:w-20" />
        <div className="relative mt-7 flex flex-col items-center" dir="ltr">
          <span className="gold-char font-serif text-2xl font-medium tracking-[0.34em] ps-[0.34em] sm:text-3xl">YACHT</span>
          <span className="mt-2 font-serif text-[10px] tracking-[0.62em] text-alabaster/70 ps-[0.62em] sm:text-xs">INTERNATIONAL</span>
        </div>
        <div className="relative mt-10 h-px w-[min(72vw,22rem)] overflow-hidden bg-white/10" dir="ltr">
          <div ref={barRef} className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-gold-deep via-gold to-champagne" />
        </div>
        <span
          ref={counterRef}
          dir="ltr"
          className="relative mt-5 ps-[0.16em] font-serif text-sm tracking-[0.16em] text-champagne tabular-nums"
        >
          000
        </span>
      </div>
    </div>
  );
}
