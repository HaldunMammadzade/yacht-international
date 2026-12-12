"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { Button, SplitWords } from "@/components/ui";
import { HERO_FRAMES, heroFocusAt } from "@/lib/data";
import { FrameSequence } from "@/lib/frame-sequence";
import { introStore, useIntro } from "@/lib/intro";

const ASPECT = 16 / 9;
/** Below this visible share of the frame width the film is letterboxed instead of cropped. */
const MIN_VISIBLE = 0.58;
/** Scroll-progress windows in which each of the four chapters is on screen. */
const SCENE_WINDOWS: [number, number][] = [
  [-1, 0.2],
  [0.27, 0.46],
  [0.53, 0.73],
  [0.8, 2],
];
const sceneAt = (p: number) => SCENE_WINDOWS.findIndex(([from, to]) => p >= from && p < to);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const delay = (ms: number, index = 0) => ({ "--d": `${ms}ms`, "--i": index }) as CSSProperties;

export function Hero() {
  const { t } = useLang();
  const scrollTo = useScrollTo();
  const intro = useIntro();
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!section || !viewport || !stage || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const compact = window.innerWidth < 900 || Math.min(window.innerWidth, window.innerHeight) < 700;
    const set = compact ? HERO_FRAMES.mobile : HERO_FRAMES.desktop;
    const last = HERO_FRAMES.count - 1;

    const sequence = new FrameSequence({
      count: HERO_FRAMES.count,
      dir: set.dir,
      previewDir: HERO_FRAMES.previewDir,
      previewStep: HERO_FRAMES.previewStep,
      previewCount: HERO_FRAMES.previewCount,
      window: set.window,
      onProgress: introStore.setProgress,
      onReady: introStore.setReady,
    });

    // Geometry of the film inside the canvas, in device pixels.
    const film = { width: 0, height: 0, top: 0 };
    const state = { frame: 0 };
    let display = 0;
    let lastTarget = 0;
    let direction = 1;
    let drawnFrame = -1;
    let drawnVersion = -1;
    let dirty = true;
    let inView = true;

    const layout = () => {
      const cw = viewport.clientWidth;
      const ch = viewport.clientHeight;
      if (!cw || !ch) return;
      const coverWidth = Math.max(cw, ch * ASPECT);
      const letterbox = cw / coverWidth < MIN_VISIBLE;
      const cssFilmWidth = letterbox ? cw / MIN_VISIBLE : coverWidth;
      const cssFilmHeight = cssFilmWidth / ASPECT;
      const cssCanvasHeight = letterbox ? cssFilmHeight : ch;
      const ratio = clamp((set.width * 1.2) / cssFilmWidth, 0.75, Math.min(window.devicePixelRatio || 1, 2));

      stage.dataset.mode = letterbox ? "letterbox" : "cover";
      canvas.style.height = `${cssCanvasHeight}px`;
      canvas.style.top = letterbox ? `${Math.max(ch * 0.43 - cssFilmHeight / 2, ch * 0.09)}px` : "0px";

      const w = Math.round(cw * ratio);
      const h = Math.round(cssCanvasHeight * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      film.width = cssFilmWidth * ratio;
      film.height = cssFilmHeight * ratio;
      film.top = letterbox ? 0 : (h - film.height) / 2;
      dirty = true;
    };

    const draw = () => {
      const pick = sequence.pick(display);
      if (!pick || !film.width) return false;
      // Keep the yacht in view when the frame is wider than the screen.
      const left = clamp(canvas.width / 2 - heroFocusAt(display / last) * film.width, canvas.width - film.width, 0);
      ctx.globalAlpha = 1;
      ctx.drawImage(pick.a, left, film.top, film.width, film.height);
      if (pick.b && pick.mix > 0.01) {
        ctx.globalAlpha = pick.mix;
        ctx.drawImage(pick.b, left, film.top, film.width, film.height);
        ctx.globalAlpha = 1;
      }
      return true;
    };

    const tick = () => {
      if (!inView) return;
      const target = state.frame;
      const delta = target - lastTarget;
      lastTarget = target;
      const moving = Math.abs(delta) > 0.002;
      if (moving) direction = delta > 0 ? 1 : -1;
      // Blend between frames while travelling, settle on a single sharp frame at rest.
      const goal = moving ? target : Math.round(target);
      const gap = goal - display;
      display = Math.abs(gap) < 0.003 ? goal : display + gap * (moving ? 0.55 : 0.16);
      sequence.prime(Math.round(display), direction);
      if ((dirty || display !== drawnFrame || sequence.version !== drawnVersion) && draw()) {
        drawnFrame = display;
        drawnVersion = sequence.version;
        dirty = false;
      }
    };

    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(viewport);
    layout();

    const viewObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      dirty = true;
    });
    viewObserver.observe(section);

    sequence.start(0);
    gsap.ticker.add(tick);

    let currentScene = 0;
    const gctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.8 },
      });
      tl.to(state, { frame: last, duration: 1 }, 0)
        .fromTo(stage, { scale: 1 }, { scale: 1.12, duration: 1 }, 0)
        .fromTo("[data-progress]", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
        .to("[data-scroll-hint]", { autoAlpha: 0, duration: 0.03 }, 0.012)
        .fromTo("[data-vignette]", { opacity: 0.7 }, { opacity: 1, duration: 0.2 }, 0.8)
        .fromTo("[data-scrim]", { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.74);
      tl.eventCallback("onUpdate", () => {
        const scene = sceneAt(tl.progress());
        if (scene === currentScene) return;
        currentScene = scene;
        setActive(scene);
        if (scene >= 0) setChapter(scene);
      });
    }, section);

    return () => {
      gsap.ticker.remove(tick);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      gctx.revert();
      sequence.dispose();
    };
  }, []);

  const scenes = t.hero.scenes;
  const [brand, ...brandRest] = scenes[0].title.split(" ");
  const shown = (index: number) => intro.done && active === index;
  const kicker = "fx text-[10.5px] font-semibold tracking-[0.42em] text-gold uppercase sm:text-[11px]";
  const heading =
    "mt-4 font-serif text-[clamp(1.6rem,4.7vw,3.4rem)] leading-[1.12] font-medium tracking-[0.05em] text-alabaster sm:mt-5";
  const lead = "fx mt-4 max-w-xl text-[15px] leading-relaxed font-light text-alabaster/80 sm:mt-6 sm:text-lg";

  return (
    <section id="top" ref={sectionRef} className="relative h-[460vh] md:h-[400vh]" aria-label="Yacht International">
      <div ref={viewportRef} className="sticky top-0 h-[100svh] w-full overflow-hidden bg-midnight">
        <div ref={stageRef} data-mode="cover" className="hero-stage absolute inset-0 origin-center will-change-transform">
          <canvas ref={canvasRef} className="absolute inset-x-0 top-0 block h-full w-full" />
        </div>

        <div
          data-vignette
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(4,8,18,0.5)_70%,rgba(4,8,18,0.92)_100%)]"
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-midnight/80 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-midnight via-midnight/65 to-transparent" />
        <div
          data-scrim
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(4,8,18,0.74)_0%,rgba(4,8,18,0.58)_48%,rgba(4,8,18,0.86)_100%)] opacity-0"
        />
        <div aria-hidden className="grain" />

        <div className="absolute inset-0">
          <div data-scene data-active={shown(0)} className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center portrait-film:justify-end portrait-film:pb-[25svh]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_58%_34%_at_50%_50%,rgb(4_8_18/0.5),transparent_72%)] portrait-film:bg-[radial-gradient(ellipse_80%_26%_at_50%_68%,rgb(4_8_18/0.55),transparent_72%)]"
            />
            <p
              className="fx relative text-[10.5px] font-semibold tracking-[0.5em] text-champagne uppercase [text-shadow:0_1px_14px_rgb(4_8_18/0.9)] sm:text-xs"
              style={delay(100)}
            >
              {scenes[0].kicker}
            </p>
            <h1
              dir="ltr"
              aria-label={scenes[0].title}
              className="hero-brand relative mt-5 font-serif text-[clamp(3.4rem,min(15.5vw,25svh),12.5rem)] leading-[0.95] font-medium sm:mt-7 portrait-film:text-[min(19vw,12.5rem)]"
            >
              <span aria-hidden className="block ps-[0.08em] tracking-[0.08em]">
                {Array.from(brand).map((char, i) => (
                  <span key={i} className="w">
                    <span className="gold-char" style={delay(250, i * 1.6)}>
                      {char}
                    </span>
                  </span>
                ))}
              </span>
              <span aria-hidden className="mt-[0.09em] block ps-[0.62em] text-[0.245em] tracking-[0.62em]">
                {Array.from(brandRest.join(" ")).map((char, i) => (
                  <span key={i} className="w">
                    <span className="gold-char" style={delay(650, i * 0.7)}>
                      {char}
                    </span>
                  </span>
                ))}
              </span>
            </h1>
            <div className="fx hairline relative mt-7 w-40 sm:mt-9 sm:w-56" style={delay(1150)} />
            <p
              className="fx relative mt-6 max-w-2xl text-[15px] leading-relaxed font-light text-alabaster/90 [text-shadow:0_2px_20px_rgb(4_8_18/0.9)] sm:mt-7 sm:text-xl"
              style={delay(1300)}
            >
              {scenes[0].subtitle}
            </p>
          </div>

          <div data-scene data-active={shown(1)} className="absolute inset-0 flex items-end px-6 pb-[12svh] sm:px-12 lg:px-20">
            <div className="max-w-3xl text-start [text-shadow:0_2px_28px_rgb(4_8_18/0.8)]">
              <p className={kicker}>{scenes[1].kicker}</p>
              <h2 className={heading}>
                <SplitWords text={scenes[1].title} baseDelay={120} />
              </h2>
              <p className={lead} style={delay(520)}>
                {scenes[1].subtitle}
              </p>
            </div>
          </div>

          <div data-scene data-active={shown(2)} className="absolute inset-0 flex items-end justify-end px-6 pb-[12svh] sm:px-12 lg:px-20">
            <div className="max-w-3xl text-end [text-shadow:0_2px_28px_rgb(4_8_18/0.8)]">
              <p className={kicker}>{scenes[2].kicker}</p>
              <h2 className={heading}>
                <SplitWords text={scenes[2].title} baseDelay={120} />
              </h2>
              <p className={`${lead} ms-auto`} style={delay(520)}>
                {scenes[2].subtitle}
              </p>
            </div>
          </div>

          <div data-scene data-active={shown(3)} className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <p className={kicker}>{scenes[3].kicker}</p>
            <h2 className="mt-5 max-w-5xl font-serif text-[clamp(1.9rem,6.4vw,4.6rem)] leading-[1.08] font-medium tracking-[0.06em]">
              <SplitWords text={scenes[3].title} baseDelay={120} className="gold-char" />
            </h2>
            <p className={`${lead} max-w-2xl`} style={delay(560)}>
              {scenes[3].subtitle}
            </p>
            <div className="fx mt-8 flex w-full max-w-xs flex-col items-stretch gap-3 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-4" style={delay(720)}>
              <Button onClick={() => scrollTo("#configurator")} className="px-9 py-4">
                {t.hero.cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </Button>
              <Button variant="ghost" onClick={() => scrollTo("#fleet")} className="px-9 py-4">
                {t.hero.secondary}
              </Button>
            </div>
          </div>
        </div>

        <div
          className={`pointer-events-none absolute inset-0 transition-opacity delay-[1400ms] duration-1000 ${intro.done ? "opacity-100" : "opacity-0"}`}
        >
          <div
            data-scroll-hint
            className="absolute bottom-[9svh] left-1/2 flex w-max -translate-x-1/2 flex-col items-center gap-3 text-[10px] tracking-[0.4em] whitespace-nowrap text-alabaster/60 uppercase"
          >
            {t.hero.scroll}
            <span className="relative block h-12 w-px overflow-hidden bg-white/15">
              <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent to-gold" />
            </span>
          </div>

          <div className="absolute inset-x-6 bottom-5 flex items-center gap-4 sm:inset-x-12 sm:bottom-7 lg:inset-x-20" dir="ltr">
            <span className="w-6 font-serif text-sm tracking-[0.1em] text-champagne tabular-nums">0{chapter + 1}</span>
            <div className="relative h-px flex-1 overflow-hidden bg-white/12">
              <div data-progress className="absolute inset-0 origin-left bg-gradient-to-r from-gold-deep via-gold to-champagne" />
            </div>
            <span className="w-6 text-end font-serif text-sm tracking-[0.1em] text-alabaster/40 tabular-nums">0{scenes.length}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
