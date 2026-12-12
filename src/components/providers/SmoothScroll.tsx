"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode, type RefObject } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { introStore } from "@/lib/intro";

const LenisContext = createContext<RefObject<Lenis | null> | null>(null);

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: !reduceMotion,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    // Hold the page still behind the opening curtain, then release it.
    if (!introStore.get().done) lenis.stop();
    const releaseIntro = introStore.subscribe(() => {
      if (!introStore.get().done) return;
      releaseIntro();
      lenis.start();
      ScrollTrigger.refresh();
    });

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("yi:layout", refresh);

    return () => {
      releaseIntro();
      window.removeEventListener("yi:layout", refresh);
      observer.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}

export function useLenis() {
  const ctx = useContext(LenisContext);
  if (!ctx) throw new Error("useLenis must be used within SmoothScroll");
  return ctx;
}

export function useScrollTo() {
  const lenisRef = useLenis();
  return useCallback(
    (target: string) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, { offset: -72, duration: 1.8 });
      } else {
        document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [lenisRef],
  );
}
