"use client";

import { useState, type ReactNode } from "react";
import { CalendarRange, Coins, Percent, Timer } from "lucide-react";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { useLang } from "@/components/providers/LanguageProvider";
import { SectionHeading, cx, glass, rangeStyle } from "@/components/ui";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { charterRoi, type RoiPresetId } from "@/lib/data";

const VALUE = { min: 120_000, max: 1_500_000, step: 5_000 };
const WEEKS = { min: 12, max: 36, step: 1 };
const RATE = { min: 1_000, max: 12_000, step: 100 };

export function RoiCalculator() {
  const { t, eur, num, pct } = useLang();
  const r = t.roi;
  const { roiPresets: ROI_PRESETS } = useCatalog();
  const [value, setValue] = useState(430_000);
  const [weeks, setWeeks] = useState(ROI_PRESETS[0].weeks);
  const [rate, setRate] = useState(ROI_PRESETS[0].rate);
  const [preset, setPreset] = useState<RoiPresetId | null>("dubai");
  const utilisation = ROI_PRESETS.find((p) => p.id === preset)?.utilisation ?? 0.5;

  const roi = charterRoi(value, weeks, rate, utilisation);
  const viable = roi.net > 0;

  const applyPreset = (id: RoiPresetId) => {
    const p = ROI_PRESETS.find((x) => x.id === id)!;
    setPreset(id);
    setWeeks(p.weeks);
    setRate(p.rate);
  };

  const costParts = [
    { label: r.commission, value: roi.commission, color: "bg-white/25" },
    { label: r.fixed, value: roi.fixed, color: "bg-white/15" },
    { label: r.crew, value: roi.crew, color: "bg-white/[0.08]" },
    { label: r.netShare, value: Math.max(0, roi.net), color: "bg-gold-gradient" },
  ];
  const costTotal = costParts.reduce((s, p) => s + p.value, 0) || 1;

  const years = Array.from({ length: 10 }, (_, i) => roi.net * (i + 1));
  const chartMax = Math.max(value, ...years, 1);

  return (
    <section id="roi" className="relative bg-obsidian py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(212,175,55,0.07),transparent_55%)]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={r.eyebrow} title={r.title} subtitle={r.subtitle} />

        <div className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-8">
          <div data-reveal className={`${glass} rounded-[28px] p-6 sm:p-8`}>
            <div className="text-[11px] font-semibold tracking-[0.32em] text-gold uppercase">{r.presets}</div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {ROI_PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => applyPreset(p.id)}
                  className={cx(
                    "cursor-pointer rounded-2xl border px-3 py-3 text-start transition-all duration-500",
                    preset === p.id ? "border-gold/70 bg-gold/[0.08]" : "border-white/[0.07] hover:border-white/20",
                  )}
                >
                  <div className="text-[13px] font-medium text-alabaster/90">{r.presetNames[p.id].name}</div>
                  <div className="mt-0.5 text-[11px] text-alabaster/45">{r.presetNames[p.id].season}</div>
                </button>
              ))}
            </div>

            <div className="mt-8 space-y-8">
              <Slider
                label={r.vesselValue}
                display={eur(value)}
                value={value}
                {...VALUE}
                onChange={setValue}
                minLabel={eur(VALUE.min)}
                maxLabel={eur(VALUE.max)}
              />
              <Slider
                label={r.weeks}
                display={`${weeks} ${r.weeksUnit}`}
                value={weeks}
                {...WEEKS}
                onChange={setWeeks}
                minLabel={`${WEEKS.min}`}
                maxLabel={`${WEEKS.max}`}
              />
              <Slider
                label={r.rate}
                display={`${eur(rate)} ${r.perDay}`}
                value={rate}
                {...RATE}
                onChange={setRate}
                minLabel={eur(RATE.min)}
                maxLabel={eur(RATE.max)}
              />
            </div>

            <div className="mt-8 flex items-center justify-between rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3 text-[13px]">
              <span className="text-alabaster/55">{r.utilisation}</span>
              <span className="font-semibold text-champagne" dir="ltr">{pct(utilisation * 100)}</span>
            </div>
            <p className="mt-5 text-[11px] leading-relaxed text-alabaster/40">{r.disclaimer}</p>
          </div>

          <div className="space-y-4">
            <div data-reveal className="grid grid-cols-2 gap-3">
              <Metric icon={<Coins className="h-4 w-4" />} label={r.gross}>
                <AnimatedNumber value={roi.gross} format={eur} />
              </Metric>
              <Metric icon={<CalendarRange className="h-4 w-4" />} label={r.net} highlight>
                <AnimatedNumber value={roi.net} format={eur} />
              </Metric>
              <Metric icon={<Percent className="h-4 w-4" />} label={r.yield}>
                <AnimatedNumber value={roi.yieldPct} format={(v) => pct(v, 1)} />
              </Metric>
              <Metric icon={<Timer className="h-4 w-4" />} label={r.breakEven}>
                {roi.breakEven !== null ? (
                  <span>
                    <AnimatedNumber value={roi.breakEven} format={(v) => num(v, 1)} /> <span className="text-base text-alabaster/50">{r.years}</span>
                  </span>
                ) : (
                  <span className="text-base text-alabaster/50">—</span>
                )}
              </Metric>
            </div>

            <div data-reveal className={`${glass} rounded-[24px] p-6`}>
              <div className="text-[11px] font-semibold tracking-[0.32em] text-gold uppercase">{r.costs}</div>
              <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-white/5">
                {costParts.map((p) => (
                  <div
                    key={p.label}
                    className={cx("h-full transition-all duration-700 ease-luxe", p.color)}
                    style={{ width: `${(p.value / costTotal) * 100}%` }}
                  />
                ))}
              </div>
              <ul className="mt-4 grid gap-2 text-[12.5px] sm:grid-cols-2">
                {costParts.map((p) => (
                  <li key={p.label} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-alabaster/60">
                      <span className={cx("h-2 w-2 shrink-0 rounded-full", p.color)} />
                      {p.label}
                    </span>
                    <span className="shrink-0 text-alabaster/85" dir="ltr">{eur(p.value)}</span>
                  </li>
                ))}
              </ul>
              {!viable && <p className="mt-4 text-sm text-red-300/90">{r.notViable}</p>}
            </div>

            <div data-reveal className={`${glass} rounded-[24px] p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <div className="text-[11px] font-semibold tracking-[0.32em] text-gold uppercase">{r.chart}</div>
                <div className="flex items-center gap-2 text-[11px] text-alabaster/50">
                  <span className="h-px w-5 border-t border-dashed border-champagne" />
                  {r.chartValue}
                </div>
              </div>
              <div className="relative mt-6 h-44">
                <div
                  className="absolute inset-x-0 z-10 border-t border-dashed border-champagne/70 transition-all duration-700"
                  style={{ bottom: `${(value / chartMax) * 100}%` }}
                />
                <div className="flex h-full items-end gap-1.5 sm:gap-2.5">
                  {years.map((y, i) => {
                    const h = Math.max(0, y) / chartMax;
                    const paidOff = y >= value;
                    return (
                      <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                        <div
                          className={cx(
                            "w-full rounded-t-md transition-all duration-700 ease-luxe",
                            paidOff ? "bg-gold-gradient" : "bg-white/15",
                          )}
                          style={{ height: `${h * 100}%`, transitionDelay: `${i * 30}ms` }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="mt-2 flex gap-1.5 sm:gap-2.5">
                {years.map((_, i) => (
                  <span key={i} className="flex-1 text-center text-[10px] text-alabaster/40">
                    {r.year}
                    {i + 1}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Slider({
  label,
  display,
  value,
  min,
  max,
  step,
  onChange,
  minLabel,
  maxLabel,
}: {
  label: string;
  display: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  minLabel: string;
  maxLabel: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span className="min-w-0 text-[10.5px] font-semibold tracking-[0.2em] hyphens-auto text-alabaster/55 uppercase sm:text-[11px] sm:tracking-[0.24em]">{label}</span>
        <span className="shrink-0 font-serif text-lg whitespace-nowrap text-champagne sm:text-xl" dir="ltr">{display}</span>
      </div>
      <input
        type="range"
        className="lux-range mt-3"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={rangeStyle(value, min, max)}
        aria-label={label}
      />
      <div className="flex justify-between text-[10.5px] text-alabaster/35">
        <span dir="ltr">{minLabel}</span>
        <span dir="ltr">{maxLabel}</span>
      </div>
    </div>
  );
}

function Metric({
  icon,
  label,
  children,
  highlight,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={cx(
        "rounded-[22px] border p-5",
        highlight ? "border-gold/40 bg-gold/[0.06]" : "border-white/10 bg-white/[0.03] backdrop-blur-2xl",
      )}
    >
      <div className="flex items-center gap-2 text-gold">{icon}</div>
      <div className="mt-3 text-[11px] leading-snug text-alabaster/50">{label}</div>
      <div className={cx("mt-2 font-serif text-2xl sm:text-3xl", highlight ? "text-gold-gradient" : "text-alabaster")}>{children}</div>
    </div>
  );
}
