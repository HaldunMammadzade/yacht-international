"use client";

import { useId } from "react";
import type { HullColor, Profile } from "@/lib/data";

const LENGTHS: Record<Profile, number> = { sport: 600, coupe: 680, fly: 760, trideck: 820 };
const W = 900;
const SHEER = 170;
const KEEL = 228;

const stop = { transition: "stop-color 0.9s cubic-bezier(0.22,1,0.36,1)" };

export function YachtSilhouette({ profile, hull }: { profile: Profile; hull: HullColor }) {
  const uid = useId().replace(/:/g, "");
  const L = LENGTHS[profile];
  const x0 = (W - L) / 2;
  const p = (fx: number, y: number) => `${(x0 + L * fx).toFixed(1)},${y}`;

  const hullPath = `M${p(0, SHEER)} L${p(0.86, SHEER - 4)} Q${p(0.97, SHEER - 8)} ${p(1, SHEER - 22)} L${p(0.93, 200)} Q${p(0.8, KEEL - 2)} ${p(0.55, KEEL)} L${p(0.04, KEEL - 2)} Q${p(0, KEEL - 3)} ${p(0, 212)} Z`;

  const decks: { body: string; glass: string }[] = [];
  if (profile === "sport") {
    decks.push({
      body: `M${p(0.26, SHEER)} L${p(0.4, 140)} L${p(0.62, 137)} Q${p(0.7, 140)} ${p(0.78, SHEER - 4)} Z`,
      glass: `M${p(0.42, 154)} L${p(0.47, 142)} L${p(0.62, 140)} Q${p(0.67, 143)} ${p(0.72, 154)} Z`,
    });
  } else {
    const roofY = profile === "coupe" ? 118 : 122;
    decks.push({
      body: `M${p(0.1, SHEER)} L${p(0.13, roofY + 4)} L${p(0.6, roofY)} Q${p(0.72, roofY + 4)} ${p(0.82, SHEER - 4)} Z`,
      glass: `M${p(0.18, 152)} L${p(0.2, roofY + 14)} L${p(0.58, roofY + 9)} Q${p(0.66, roofY + 12)} ${p(0.72, 152)} Z`,
    });
  }
  if (profile === "trideck") {
    decks.push({
      body: `M${p(0.17, 124)} L${p(0.21, 96)} L${p(0.56, 92)} Q${p(0.63, 96)} ${p(0.68, 122)} Z`,
      glass: `M${p(0.23, 116)} L${p(0.25, 103)} L${p(0.55, 100)} Q${p(0.6, 103)} ${p(0.63, 116)} Z`,
    });
    decks.push({
      body: `M${p(0.27, 94)} L${p(0.31, 72)} L${p(0.5, 70)} L${p(0.55, 92)} Z`,
      glass: `M${p(0.32, 88)} L${p(0.34, 78)} L${p(0.49, 77)} L${p(0.52, 88)} Z`,
    });
  }

  const isLightHull = hull.id === "alabaster";

  return (
    <svg viewBox={`0 0 ${W} 300`} className="h-auto w-full" role="img" aria-label="Yacht preview">
      <defs>
        <linearGradient id={`hull-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hull.light} style={stop} />
          <stop offset="45%" stopColor={hull.hex} style={stop} />
          <stop offset="100%" stopColor={hull.dark} style={stop} />
        </linearGradient>
        <linearGradient id={`sheen-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="55%" stopColor="#fff" stopOpacity={hull.id === "champagne" ? 0.35 : 0.14} style={stop} />
          <stop offset="70%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`super-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c9ced8" />
        </linearGradient>
        <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3a4a66" />
          <stop offset="45%" stopColor="#0b1220" />
          <stop offset="100%" stopColor="#1c2a44" />
        </linearGradient>
        <linearGradient id={`water-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4af37" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`reflect-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`reflect-mask-${uid}`}>
          <rect x="0" y={KEEL} width={W} height="80" fill={`url(#reflect-${uid})`} />
        </mask>
        <clipPath id={`hull-clip-${uid}`}>
          <path d={hullPath} />
        </clipPath>
      </defs>

      <ellipse cx={W / 2} cy={KEEL + 4} rx={L * 0.62} ry="16" fill={`url(#water-${uid})`} />

      <g mask={`url(#reflect-mask-${uid})`} opacity="0.22" transform={`translate(0 ${KEEL * 2 + 2}) scale(1 -1)`}>
        <path d={hullPath} fill={`url(#hull-${uid})`} />
      </g>

      {profile !== "sport" && (
        <g stroke="#c9ced8" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d={`M${p(0.62, 116)} L${p(0.64, 84)}`} />
          <path d={`M${p(0.6, 92)} L${p(0.68, 92)}`} />
        </g>
      )}
      {profile === "sport" && (
        <path
          d={`M${p(0.3, 158)} Q${p(0.34, 104)} ${p(0.46, 104)} L${p(0.5, 104)}`}
          stroke="#c9ced8"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {decks.map((d, i) => (
        <g key={i}>
          <path d={d.body} fill={`url(#super-${uid})`} />
          <path d={d.glass} fill={`url(#glass-${uid})`} />
        </g>
      ))}

      {profile === "fly" && (
        <g>
          <path d={`M${p(0.2, 124)} L${p(0.23, 106)} L${p(0.56, 104)} L${p(0.6, 122)} Z`} fill={`url(#super-${uid})`} />
          <path d={`M${p(0.24, 106)} L${p(0.25, 90)} M${p(0.5, 104)} L${p(0.51, 90)}`} stroke="#c9ced8" strokeWidth="2" />
          <rect x={x0 + L * 0.2} y="84" width={L * 0.34} height="7" rx="3.5" fill="#1a2438" />
        </g>
      )}
      {profile === "trideck" && <rect x={x0 + L * 0.29} y="64" width={L * 0.2} height="6" rx="3" fill="#1a2438" />}

      <path d={hullPath} fill={`url(#hull-${uid})`} />
      <g clipPath={`url(#hull-clip-${uid})`}>
        <rect x={x0} y={SHEER - 30} width={L} height="80" fill={`url(#sheen-${uid})`} />
        <rect x={x0 - 10} y="207" width={L + 20} height="4" fill="#d4af37" opacity="0.9" />
        <rect x={x0 - 10} y="211" width={L + 20} height="30" fill={isLightHull ? "#0b1530" : "#05070c"} opacity="0.85" />
        {[0.34, 0.44, 0.54].map((fx) => (
          <rect key={fx} x={x0 + L * fx} y="184" width={L * 0.07} height="6" rx="3" fill={`url(#glass-${uid})`} />
        ))}
      </g>
      <path d={`M${p(0, SHEER)} L${p(0.86, SHEER - 4)} Q${p(0.97, SHEER - 8)} ${p(1, SHEER - 22)}`} stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.2" fill="none" />

      <g stroke="#f3e5ab" strokeOpacity="0.25" strokeWidth="1" fill="none">
        <path d={`M${x0 - 140} ${KEEL + 6} Q${x0 - 60} ${KEEL + 2} ${x0 + 10} ${KEEL + 3}`} />
        <path d={`M${x0 - 200} ${KEEL + 16} Q${x0 - 80} ${KEEL + 8} ${x0 + 20} ${KEEL + 9}`} strokeOpacity="0.15" />
        <path d={`M${x0 + L * 0.2} ${KEEL + 22} L${x0 + L * 0.8} ${KEEL + 22}`} strokeOpacity="0.1" />
      </g>
    </svg>
  );
}
