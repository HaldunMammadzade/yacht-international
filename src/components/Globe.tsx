"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Move3d, Navigation } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { SectionHeading, cx, glass } from "@/components/ui";
import { GLOBE_ROUTES, SHIPYARD_ORIGIN } from "@/lib/data";
import { LAND_POINT_COUNT, LAND_POINTS_B64 } from "@/lib/globe-land";

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const SEGMENTS = 72;
const CYCLE_MS = 6200;
const TRAVEL_MS = 2300;
const MAX_TILT = 58 * DEG;
const RADIUS = 0.4;

type Vec = [number, number, number];

interface Route {
  /** Lifted great-circle arc, xyz triples. */
  points: Float32Array;
  end: Vec;
  viewLat: number;
  viewLon: number;
}

const toVec = (lat: number, lon: number): Vec => [
  Math.cos(lat * DEG) * Math.sin(lon * DEG),
  Math.sin(lat * DEG),
  Math.cos(lat * DEG) * Math.cos(lon * DEG),
];

function decodeLand() {
  const binary = atob(LAND_POINTS_B64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const view = new DataView(bytes.buffer);
  const out = new Float32Array(LAND_POINT_COUNT * 3);
  for (let i = 0; i < LAND_POINT_COUNT; i++) {
    const [x, y, z] = toVec(view.getInt16(i * 4, true) / 100, view.getInt16(i * 4 + 2, true) / 100);
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

function buildRoute(a: Vec, b: Vec): Route {
  const omega = Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  const sinOmega = Math.sin(omega);
  const lift = 0.05 + 0.24 * (omega / Math.PI);
  const points = new Float32Array((SEGMENTS + 1) * 3);
  for (let k = 0; k <= SEGMENTS; k++) {
    const t = k / SEGMENTS;
    const s1 = Math.sin((1 - t) * omega) / sinOmega;
    const s2 = Math.sin(t * omega) / sinOmega;
    const height = 1 + lift * Math.sin(Math.PI * t);
    points[k * 3] = (a[0] * s1 + b[0] * s2) * height;
    points[k * 3 + 1] = (a[1] * s1 + b[1] * s2) * height;
    points[k * 3 + 2] = (a[2] * s1 + b[2] * s2) * height;
  }
  // Look at the midpoint of the voyage so both harbours stay in view.
  const mx = a[0] + b[0];
  const my = a[1] + b[1];
  const mz = a[2] + b[2];
  const norm = Math.hypot(mx, my, mz) || 1;
  return {
    points,
    end: b,
    viewLat: Math.min(MAX_TILT, Math.max(4 * DEG, Math.asin(my / norm))),
    viewLon: Math.atan2(mx, mz),
  };
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function Globe() {
  const { t } = useLang();
  const g = t.globe;
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originLabelRef = useRef<HTMLDivElement>(null);
  const portLabelRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const startedRef = useRef(0);

  useEffect(() => {
    activeRef.current = active;
    startedRef.current = performance.now();
  }, [active]);

  useEffect(() => {
    const id = window.setTimeout(() => setActive((i) => (i + 1) % GLOBE_ROUTES.length), CYCLE_MS);
    return () => clearTimeout(id);
  }, [active, cycle]);

  const select = (index: number) => {
    setActive(index);
    setCycle((c) => c + 1);
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const originLabel = originLabelRef.current;
    const portLabel = portLabelRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx || !originLabel || !portLabel) return;

    const land = decodeLand();
    const origin = toVec(SHIPYARD_ORIGIN.lat, SHIPYARD_ORIGIN.lon);
    const routes = GLOBE_ROUTES.map((r) => buildRoute(origin, toVec(r.lat, r.lon)));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let size = 0;
    let dpr = 1;
    let lat0 = routes[0].viewLat;
    let lon0 = routes[0].viewLon - 0.9;
    let raf = 0;
    let running = false;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let holdUntil = 0;

    // Rotation terms and the latest projection result (device pixels).
    let cosLon = 1;
    let sinLon = 0;
    let cosLat = 1;
    let sinLat = 0;
    let px = 0;
    let py = 0;
    let pz = 0;
    let beyondLimb = false;

    const project = (x: number, y: number, z: number, cx: number, cy: number, radius: number) => {
      const x1 = x * cosLon - z * sinLon;
      const z1 = x * sinLon + z * cosLon;
      const y2 = y * cosLat - z1 * sinLat;
      pz = y * sinLat + z1 * cosLat;
      px = cx + x1 * radius;
      py = cy - y2 * radius;
      beyondLimb = x1 * x1 + y2 * y2 > 1;
    };

    const strokeArc = (route: Route, upTo: number, cx: number, cy: number, radius: number) => {
      const { points } = route;
      const limit = upTo * SEGMENTS;
      const whole = Math.floor(limit);
      let pen = false;
      ctx.beginPath();
      for (let k = 0; k <= whole; k++) {
        project(points[k * 3], points[k * 3 + 1], points[k * 3 + 2], cx, cy, radius);
        if (pz > 0 || beyondLimb) {
          if (pen) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
          pen = true;
        } else pen = false;
      }
      ctx.stroke();
    };

    const pointOnArc = (route: Route, at: number, cx: number, cy: number, radius: number) => {
      const { points } = route;
      const f = Math.min(SEGMENTS - 0.0001, Math.max(0, at * SEGMENTS));
      const k = Math.floor(f);
      const m = f - k;
      project(
        points[k * 3] + (points[k * 3 + 3] - points[k * 3]) * m,
        points[k * 3 + 1] + (points[k * 3 + 4] - points[k * 3 + 1]) * m,
        points[k * 3 + 2] + (points[k * 3 + 5] - points[k * 3 + 2]) * m,
        cx,
        cy,
        radius,
      );
      return pz > 0 || beyondLimb;
    };

    const glowDot = (x: number, y: number, r: number, alpha: number) => {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 4.5);
      glow.addColorStop(0, `rgba(243,229,171,${0.55 * alpha})`);
      glow.addColorStop(1, "rgba(212,175,55,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, r * 4.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(255,246,214,${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    };

    const placeLabel = (el: HTMLElement, v: Vec, cx: number, cy: number, radius: number) => {
      project(v[0], v[1], v[2], cx, cy, radius);
      if (pz < 0.06) {
        el.style.opacity = "0";
        return;
      }
      const half = el.offsetWidth / 2 + 2;
      const x = Math.min(size - half, Math.max(half, px / dpr)) - half;
      const y = Math.max(0, py / dpr - el.offsetHeight - 14);
      el.style.opacity = "1";
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };

    const render = (now: number) => {
      const w = canvas.width;
      if (!w) return;
      const cx = w / 2;
      const cy = w / 2;
      const radius = w * RADIUS;
      const activeIndex = activeRef.current;
      const route = routes[activeIndex];
      cosLon = Math.cos(lon0);
      sinLon = Math.sin(lon0);
      cosLat = Math.cos(lat0);
      sinLat = Math.sin(lat0);

      ctx.clearRect(0, 0, w, w);

      // Atmosphere
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.92, cx, cy, radius * 1.25);
      halo.addColorStop(0, "rgba(212,175,55,0.2)");
      halo.addColorStop(0.35, "rgba(212,175,55,0.07)");
      halo.addColorStop(1, "rgba(212,175,55,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.25, 0, TAU);
      ctx.fill();

      // Ocean
      const ocean = ctx.createRadialGradient(cx - radius * 0.38, cy - radius * 0.46, radius * 0.08, cx, cy, radius);
      ocean.addColorStop(0, "#15233f");
      ocean.addColorStop(0.55, "#0a1326");
      ocean.addColorStop(1, "#050a15");
      ctx.fillStyle = ocean;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "rgba(243,229,171,0.3)";
      ctx.lineWidth = dpr;
      ctx.stroke();

      // Land, drawn in three depth bands so the globe reads as a sphere
      const dot = Math.max(0.9 * dpr, w * 0.0021);
      for (let band = 0; band < 3; band++) {
        const min = band / 3;
        const max = (band + 1) / 3;
        ctx.fillStyle = `rgba(236,214,142,${0.3 + band * 0.3})`;
        ctx.beginPath();
        for (let i = 0; i < LAND_POINT_COUNT; i++) {
          project(land[i * 3], land[i * 3 + 1], land[i * 3 + 2], cx, cy, radius);
          if (pz <= min || pz > max || (band === 0 && pz < 0.03)) continue;
          const r = dot * (0.62 + 0.38 * pz);
          ctx.moveTo(px + r, py);
          ctx.arc(px, py, r, 0, TAU);
        }
        ctx.fill();
      }

      // Voyages
      ctx.lineCap = "round";
      ctx.lineWidth = dpr;
      ctx.strokeStyle = "rgba(212,175,55,0.2)";
      routes.forEach((r, i) => {
        if (i !== activeIndex) strokeArc(r, 1, cx, cy, radius);
      });

      const elapsed = now - startedRef.current;
      const travel = reduceMotion ? 1 : easeInOut(Math.min(1, Math.max(0, elapsed / TRAVEL_MS)));
      ctx.strokeStyle = "rgba(212,175,55,0.22)";
      strokeArc(route, 1, cx, cy, radius);
      ctx.save();
      ctx.shadowColor = "rgba(243,229,171,0.9)";
      ctx.shadowBlur = 10 * dpr;
      ctx.lineWidth = 1.7 * dpr;
      ctx.strokeStyle = "rgba(243,229,171,0.95)";
      strokeArc(route, travel, cx, cy, radius);
      ctx.restore();

      const head = travel < 1 ? travel : reduceMotion ? 1 : ((elapsed - TRAVEL_MS) % 2600) / 2600;
      if (pointOnArc(route, head, cx, cy, radius)) glowDot(px, py, 2.6 * dpr, 1);

      // Harbours
      routes.forEach((r, i) => {
        project(r.end[0], r.end[1], r.end[2], cx, cy, radius);
        if (pz <= 0.02) return;
        const isActive = i === activeIndex;
        if (isActive && travel >= 1 && !reduceMotion) {
          const pulse = ((elapsed - TRAVEL_MS) % 1800) / 1800;
          ctx.strokeStyle = `rgba(243,229,171,${0.7 * (1 - pulse)})`;
          ctx.lineWidth = dpr;
          ctx.beginPath();
          ctx.arc(px, py, (4 + pulse * 16) * dpr, 0, TAU);
          ctx.stroke();
        }
        if (isActive) glowDot(px, py, 3.2 * dpr, travel);
        ctx.fillStyle = isActive ? "rgba(255,246,214,1)" : "rgba(212,175,55,0.75)";
        ctx.beginPath();
        ctx.arc(px, py, (isActive ? 2.6 : 2) * dpr, 0, TAU);
        ctx.fill();
      });

      project(origin[0], origin[1], origin[2], cx, cy, radius);
      if (pz > 0.02) {
        const beat = reduceMotion ? 0.5 : (now % 2200) / 2200;
        ctx.strokeStyle = `rgba(212,175,55,${0.8 * (1 - beat)})`;
        ctx.lineWidth = dpr;
        ctx.beginPath();
        ctx.arc(px, py, (5 + beat * 20) * dpr, 0, TAU);
        ctx.stroke();
        glowDot(px, py, 3.6 * dpr, 1);
      }

      placeLabel(originLabel, origin, cx, cy, radius);
      placeLabel(portLabel, route.end, cx, cy, radius);
    };

    const resize = () => {
      const next = wrap.clientWidth;
      if (!next) return;
      size = next;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      if (!running) render(performance.now());
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!dragging && now > holdUntil) {
        const route = routes[activeRef.current];
        const dLon = route.viewLon - lon0;
        lon0 += Math.atan2(Math.sin(dLon), Math.cos(dLon)) * 0.04;
        lat0 += (route.viewLat - lat0) * 0.04;
      }
      render(now);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      wrap.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const scale = 1 / (size * RADIUS);
      lon0 -= (e.clientX - lastX) * scale;
      lat0 = Math.min(MAX_TILT, Math.max(-MAX_TILT, lat0 + (e.clientY - lastY) * scale));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      holdUntil = performance.now() + 2600;
    };

    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrap);
    resize();

    const viewObserver = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), {
      rootMargin: "120px",
    });
    viewObserver.observe(wrap);

    return () => {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerup", onUp);
      wrap.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const current = GLOBE_ROUTES[active];
  const port = g.ports[current.id];
  const label =
    "pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-500 will-change-transform";

  return (
    <section id="logistics" className="relative overflow-hidden bg-midnight py-24 sm:py-32">
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-[720px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(30,58,110,0.22),transparent_65%)]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={g.eyebrow} title={g.title} subtitle={g.subtitle} />

        <div className="mt-10 grid items-center gap-8 sm:mt-14 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14">
          <div data-reveal className="relative mx-auto w-full max-w-[640px]">
            <div
              ref={wrapRef}
              data-cursor
              className="relative aspect-square w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
            >
              <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
              <div ref={originLabelRef} className={label}>
                <div className="rounded-xl border border-gold/40 bg-midnight/80 px-3 py-1.5 text-center whitespace-nowrap backdrop-blur-md">
                  <div className="font-serif text-[13px] tracking-[0.14em] text-champagne">{g.origin}</div>
                  <div className="text-[9.5px] tracking-[0.16em] text-alabaster/50 uppercase">{g.originNote}</div>
                </div>
              </div>
              <div ref={portLabelRef} className={label}>
                <div
                  key={current.id}
                  className="animate-fade-in rounded-xl border border-white/15 bg-midnight/80 px-3 py-1.5 text-center whitespace-nowrap backdrop-blur-md"
                >
                  <div className="font-serif text-[13px] tracking-[0.14em] text-alabaster">{port.city}</div>
                  <div className="text-[9.5px] tracking-[0.16em] text-gold uppercase">
                    <bdi>{current.days}</bdi> {g.days}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-1 flex items-center justify-center gap-2 text-[10px] tracking-[0.3em] text-alabaster/35 uppercase">
              <Move3d className="h-3.5 w-3.5 text-gold/60" />
              {g.drag}
            </div>
          </div>

          <div data-reveal style={{ "--reveal-delay": "140ms" } as CSSProperties}>
            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
              {GLOBE_ROUTES.map((r, i) => {
                const p = g.ports[r.id];
                const selected = i === active;
                return (
                  <li key={r.id}>
                    <button
                      onClick={() => select(i)}
                      aria-pressed={selected}
                      className={cx(
                        "spot relative w-full cursor-pointer overflow-hidden rounded-2xl border px-4 py-3.5 text-start transition-colors duration-500",
                        selected ? "border-gold/50 bg-gold/[0.07]" : "border-white/10 bg-white/[0.02] hover:border-white/25",
                      )}
                    >
                      <span className={cx("block font-serif text-[15px] tracking-[0.08em]", selected ? "text-champagne" : "text-alabaster/85")}>
                        {p.city}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-alabaster/45">{p.country}</span>
                      {selected && (
                        <span
                          key={`${active}-${cycle}`}
                          className="route-timer absolute inset-x-0 bottom-0 h-px origin-left bg-gradient-to-r from-gold to-champagne rtl:origin-right"
                          style={{ animationDuration: `${CYCLE_MS}ms` }}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className={`${glass} relative mt-4 overflow-hidden rounded-3xl p-6 sm:p-7`}>
              <div className="pointer-events-none absolute -end-20 -top-20 h-52 w-52 rounded-full bg-gold/10 blur-3xl" />
              <div className="relative flex items-center gap-3 text-[11px] font-semibold tracking-[0.26em] text-gold uppercase">
                <Navigation className="h-4 w-4" />
                <span className="flex items-center gap-2">
                  {g.origin}
                  <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                  {port.city}
                </span>
              </div>
              <dl key={current.id} className="relative mt-5 grid grid-cols-2 gap-5">
                <div className="animate-rise">
                  <dt className="text-[10px] font-semibold tracking-[0.22em] text-alabaster/45 uppercase">{g.transit}</dt>
                  <dd className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-gold-gradient font-serif text-4xl sm:text-5xl" dir="ltr">
                      {current.days}
                    </span>
                    <span className="text-xs text-alabaster/55">{g.days}</span>
                  </dd>
                </div>
                <div className="animate-rise border-s border-white/10 ps-5">
                  <dt className="text-[10px] font-semibold tracking-[0.22em] text-alabaster/45 uppercase">{g.door}</dt>
                  <dd className="mt-1.5 flex items-baseline gap-2">
                    <span className="font-serif text-4xl text-alabaster sm:text-5xl" dir="ltr">
                      ~{current.weeks}
                    </span>
                    <span className="text-xs text-alabaster/55">{g.weeks}</span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <ul className="mt-12 grid gap-3 sm:mt-16 sm:grid-cols-3 sm:gap-4">
          {g.facts.map((fact, i) => (
            <li
              key={fact.label}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as CSSProperties}
              className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-4"
            >
              <span className="text-gold-gradient shrink-0 font-serif text-2xl sm:text-3xl" dir="ltr">
                {fact.value}
              </span>
              <span className="text-[13px] leading-snug text-alabaster/60">{fact.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
