"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Anchor, Check, FileSignature, MapPin, Ship, ShieldCheck, TrendingDown } from "lucide-react";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button, SectionHeading, cx, glass } from "@/components/ui";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { engineTierLabel, hullLabel, navLabel, portLabel, trimLabel } from "@/lib/copy";
import {
  DEFAULT_CONFIG,
  deliveryPhases,
  hullPrice,
  quote,
  resolveConfig,
  trimPrice,
  type Configuration,
  type ModelId,
} from "@/lib/data";
import { CONFIGURE_EVENT } from "@/lib/events";
import { OfferModal } from "./OfferModal";
import { YachtSilhouette } from "./YachtSilhouette";

export function Configurator() {
  const { t, eur, num, pct, lang } = useLang();
  const c = t.config;
  const catalog = useCatalog();
  const [picked, setConfig] = useState<Configuration>(DEFAULT_CONFIG);
  const config = useMemo(() => resolveConfig(picked, catalog), [picked, catalog]);
  const [offerOpen, setOfferOpen] = useState(false);
  const closeOffer = useCallback(() => setOfferOpen(false), []);

  useEffect(() => {
    const onConfigure = (e: Event) => {
      const id = (e as CustomEvent<ModelId>).detail;
      setConfig((prev) => ({ ...prev, model: id }));
    };
    window.addEventListener(CONFIGURE_EVENT, onConfigure);
    return () => window.removeEventListener(CONFIGURE_EVENT, onConfigure);
  }, []);

  const q = useMemo(() => quote(config, catalog), [config, catalog]);
  const model = q.model;
  const hull = q.hullItem;
  const trim = q.trimItem;
  const portName = portLabel(t, q.port);
  const set = <K extends keyof Configuration>(key: K, value: Configuration[K]) =>
    setConfig((prev) => ({ ...prev, [key]: value }));
  const priceTag = (v: number) => (v === 0 ? c.included : `+${eur(v)}`);
  const savingPct = Math.round((q.saving / q.euEquivalent) * 100);

  return (
    <section id="configurator" className="relative bg-obsidian py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(212,175,55,0.07),transparent_55%)]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} />

        <div className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className={`${glass} relative overflow-hidden rounded-[28px] p-6 sm:p-8`}>
              <div
                className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[120%] -translate-x-1/2 rounded-full opacity-40 blur-3xl transition-colors duration-1000"
                style={{ backgroundColor: hull.hex === "#eef0f3" ? "#3b4a6b" : hull.hex }}
              />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <div className="text-[10.5px] font-semibold tracking-[0.36em] text-gold uppercase">{c.preview}</div>
                  <div className="mt-2 font-serif text-2xl tracking-[0.06em] sm:text-3xl">
                    <span className="text-champagne">{model.code}</span> <span className="text-alabaster">{model.name}</span>
                  </div>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-gold/30 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-gold uppercase">
                  <ShieldCheck className="h-3.5 w-3.5" /> CE {model.ceCategory}
                </span>
              </div>

              <div className="relative -mx-4 mt-6 sm:-mx-6" dir="ltr">
                <YachtSilhouette profile={model.profile} hull={hull} />
              </div>

              <div className="relative mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <PreviewStat label={c.steps.hull} value={hullLabel(t, hull, lang)} swatch={<span className="h-3 w-3 rounded-full ring-1 ring-white/30" style={{ background: hull.hex }} />} />
                <PreviewStat
                  label={c.steps.interior}
                  value={trimLabel(t, trim, lang)}
                  swatch={
                    <span className="flex -space-x-1 rtl:space-x-reverse">
                      {trim.swatches.map((s) => (
                        <span key={s} className="h-3 w-3 rounded-full ring-1 ring-white/30" style={{ background: s }} />
                      ))}
                    </span>
                  }
                />
                <PreviewStat label={c.steps.engine} value={`2 × ${num(q.engine.hp)} HP`} />
                <PreviewStat label={c.steps.port} value={portName.city} />
              </div>

              <div className="relative mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-6">
                <div>
                  <div className="text-[10.5px] font-semibold tracking-[0.3em] text-alabaster/45 uppercase">{c.landed}</div>
                  <AnimatedNumber value={q.landed} format={eur} className="text-gold-gradient mt-1 block font-serif text-4xl font-medium sm:text-5xl" />
                  <div className="mt-2 flex items-center gap-2 text-sm text-champagne/90">
                    <TrendingDown className="h-4 w-4 text-gold" />
                    {c.youSave}: <AnimatedNumber value={q.saving} format={eur} className="font-semibold" />
                    <span className="text-alabaster/40">({pct(savingPct)})</span>
                  </div>
                </div>
                <Button onClick={() => setOfferOpen(true)} className="w-full sm:w-auto">
                  <FileSignature className="h-4 w-4" />
                  {c.generate}
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <Group index="01" title={c.steps.model}>
              <div className="grid grid-cols-2 gap-2.5">
                {catalog.models.map((m) => (
                  <Option key={m.id} selected={config.model === m.id} onClick={() => set("model", m.id)}>
                    <div className="font-serif text-sm tracking-[0.16em] text-champagne">{m.code}</div>
                    <div className="mt-1 text-[13px] font-medium text-alabaster/90">{m.name}</div>
                    <div className="mt-2 text-xs text-alabaster/45">
                      <bdi>
                        {num(m.lengthM, 1)} m · {eur(m.basePrice)}
                      </bdi>
                    </div>
                  </Option>
                ))}
              </div>
            </Group>

            <Group index="02" title={c.steps.hull}>
              <div className="grid grid-cols-2 gap-2.5">
                {catalog.hulls.map((h) => (
                  <Option key={h.id} selected={config.hull === h.id} onClick={() => set("hull", h.id)}>
                    <div className="flex items-center gap-3">
                      <span
                        className="h-9 w-9 shrink-0 rounded-full ring-1 ring-white/25"
                        style={{ background: `linear-gradient(145deg, ${h.light}, ${h.hex} 50%, ${h.dark})` }}
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-alabaster/90">{hullLabel(t, h, lang)}</div>
                        <div className="text-[11px] text-alabaster/45">{priceTag(hullPrice(model, h.id, catalog))}</div>
                      </div>
                    </div>
                  </Option>
                ))}
              </div>
              <p className="mt-3 text-xs text-alabaster/45">{c.hullFinish[hull.id] ?? ""}</p>
            </Group>

            <Group index="03" title={c.steps.interior}>
              <div className="space-y-2.5">
                {catalog.trims.map((tr) => (
                  <Option key={tr.id} selected={config.trim === tr.id} onClick={() => set("trim", tr.id)}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex -space-x-2 rtl:space-x-reverse">
                          {tr.swatches.map((s) => (
                            <span key={s} className="h-8 w-8 rounded-full ring-2 ring-obsidian" style={{ background: s }} />
                          ))}
                        </span>
                        <div>
                          <div className="text-[13px] font-medium text-alabaster/90">{trimLabel(t, tr, lang)}</div>
                          <div className="text-[11px] text-alabaster/45">{c.trimNotes[tr.id] ?? ""}</div>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs text-champagne/80" dir="ltr">{priceTag(trimPrice(model, tr.id, catalog))}</span>
                    </div>
                  </Option>
                ))}
              </div>
            </Group>

            <Group index="04" title={c.steps.engine}>
              <div className="space-y-2.5">
                {model.engines.map((e) => (
                  <Option key={e.tier} selected={config.engine === e.tier} onClick={() => set("engine", e.tier)}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        {engineTierLabel(t, e.tier) && <div className="text-[10px] font-semibold tracking-[0.24em] text-gold uppercase">{engineTierLabel(t, e.tier)}</div>}
                        <div className="mt-1 text-[13px] font-medium text-alabaster/90">
                          <bdi>
                            2 × {e.name} · {num(e.hp)} HP
                          </bdi>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs text-champagne/80" dir="ltr">{priceTag(e.price)}</span>
                    </div>
                  </Option>
                ))}
              </div>
            </Group>

            <Group index="05" title={c.steps.navigation}>
              <div className="space-y-2.5">
                {catalog.navSuites.map((n) => (
                  <Option key={n.id} selected={config.nav === n.id} onClick={() => set("nav", n.id)}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[13px] font-medium text-alabaster/90">{navLabel(t, n, lang)}</div>
                        <div className="mt-1 text-[11px] leading-relaxed text-alabaster/45">
                          <bdi>{n.hardware}</bdi>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs text-champagne/80" dir="ltr">{priceTag(n.price)}</span>
                    </div>
                  </Option>
                ))}
              </div>
            </Group>

            <Group index="06" title={c.steps.port}>
              <div className="grid grid-cols-2 gap-2.5">
                {catalog.ports.map((p) => (
                  <Option key={p.id} selected={config.port === p.id} onClick={() => set("port", p.id)}>
                    <div className="flex items-center gap-2 text-[13px] font-medium text-alabaster/90">
                      <MapPin className="h-3.5 w-3.5 text-gold" />
                      {portLabel(t, p).city}
                    </div>
                    <div className="mt-1 text-[11px] text-alabaster/45">{portLabel(t, p).country}</div>
                    <div className="mt-2 text-[11px] text-champagne/80">
                      ~{p.totalWeeks} {c.weeks}
                    </div>
                  </Option>
                ))}
              </div>
            </Group>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
          {renderTimeline()}
          {renderBreakdown()}
        </div>
      </div>

      <OfferModal open={offerOpen} onClose={closeOffer} config={config} quote={q} />
    </section>
  );

  function renderBreakdown() {
    const rows: [string, string][] = [
      [c.baseVessel, eur(q.base)],
      [`${c.hullLine} · ${hullLabel(t, hull, lang)}`, priceTag(q.hull)],
      [`${c.interiorLine} · ${trimLabel(t, trim, lang)}`, priceTag(q.trim)],
      [`${c.engineLine} · ${engineTierLabel(t, q.engine.tier) ?? q.engine.name}`, priceTag(q.engine.price)],
      [`${c.navLine} · ${navLabel(t, q.nav, lang)}`, priceTag(q.nav.price)],
    ];
    const logistics: [string, string][] = [
      [c.freight, eur(q.freight)],
      [c.insurance, eur(q.insurance)],
      [c.handling, eur(q.handling)],
      [`${c.duty} · ${pct(q.port.dutyRate * 100, 1)}`, eur(q.duty)],
    ];
    return (
      <div className={`${glass} rounded-[28px] p-6 sm:p-8`}>
        <h3 className="text-[11px] font-semibold tracking-[0.34em] text-gold uppercase">{c.breakdown}</h3>
        <dl className="mt-4 space-y-2.5 text-[13.5px]">
          {rows.map(([l, v]) => (
            <Line key={l} label={l} value={v} />
          ))}
          <Line label={c.vesselSubtotal} value={eur(q.vessel)} strong />
          <div className="pt-2" />
          {logistics.map(([l, v]) => (
            <Line key={l} label={l} value={v} />
          ))}
        </dl>
        <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-gold/40 pt-5">
          <span className="font-serif text-base tracking-[0.06em] text-alabaster">{c.landed}</span>
          <AnimatedNumber value={q.landed} format={eur} className="text-gold-gradient font-serif text-2xl" />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-4 text-[13px] text-alabaster/50">
          <span>{c.euEquivalent}</span>
          <span className="line-through" dir="ltr">{eur(q.euEquivalent)}</span>
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-4 text-[13px] font-semibold text-champagne">
          <span>{c.youSave}</span>
          <span dir="ltr">{eur(q.saving)}</span>
        </div>
        <p className="mt-5 text-[11px] leading-relaxed text-alabaster/40">{c.exVat}</p>

        <div className="mt-6 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
          <div className="text-[10px] font-semibold tracking-[0.3em] text-alabaster/50 uppercase">{c.payment}</div>
          <ol className="mt-3 space-y-2">
            {c.paymentSteps.map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-[12.5px] text-alabaster/75">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-gold/40 text-[10px] text-gold">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  function renderTimeline() {
    const phases = deliveryPhases(q.port);
    const total = q.port.totalWeeks + 1;
    const port = portName;
    const colors = ["bg-champagne", "bg-gold/70", "bg-gold", "bg-[#3b82f6]/70", "bg-emerald-400/80"];
    return (
      <div className={`${glass} rounded-[28px] p-6 sm:p-8`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.34em] text-gold uppercase">{c.timeline}</h3>
            <div className="mt-3 font-serif text-3xl tracking-[0.04em] text-alabaster">
              ~{q.port.totalWeeks} <span className="text-lg text-alabaster/60">{c.weeks}</span>
            </div>
          </div>
          <div className="space-y-1.5 text-end text-[12.5px] text-alabaster/60">
            <div className="flex items-center justify-end gap-2">
              <Ship className="h-3.5 w-3.5 text-gold" /> {c.methods[q.model.method]}
            </div>
            <div className="flex items-center justify-end gap-2">
              <Anchor className="h-3.5 w-3.5 text-gold" />
              {c.routeFrom} → {port.via} → {port.city}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <div className="relative flex h-3 overflow-hidden rounded-full bg-white/5">
            {phases.map((ph, i) => {
              const span = ph.end - ph.start + 1;
              return (
                <div
                  key={ph.key}
                  className={cx("h-full border-e border-obsidian transition-all duration-700 ease-luxe", colors[i])}
                  style={{ width: `${(span / total) * 100}%` }}
                />
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-alabaster/35">
            {Array.from({ length: total }, (_, w) => (
              <span key={w} className="w-4 text-center">
                {w}
              </span>
            ))}
          </div>
        </div>

        <ol className="mt-6 grid gap-3 sm:grid-cols-2">
          {phases.map((ph, i) => (
            <li key={ph.key} className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <span className={cx("mt-1 h-2.5 w-2.5 shrink-0 rounded-full", colors[i])} />
              <div>
                <div className="text-[13px] font-medium text-alabaster/90">{c.phases[ph.key]}</div>
                <div className="text-[11px] text-alabaster/45">
                  {c.week} {ph.start === ph.end ? ph.start : `${ph.start}–${ph.end}`}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }
}

function Group({ index, title, children }: { index: string; title: string; children: ReactNode }) {
  return (
    <div className={`${glass} rounded-[24px] p-5 sm:p-6`}>
      <div className="mb-4 flex items-center gap-3">
        <span className="font-serif text-sm text-gold" dir="ltr">{index}</span>
        <span className="h-px w-6 bg-gold/40" />
        <h3 className="text-[11px] font-semibold tracking-[0.3em] text-alabaster/80 uppercase">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Option({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cx(
        "relative w-full cursor-pointer rounded-2xl border p-3.5 text-start transition-all duration-500 ease-luxe",
        selected
          ? "border-gold/70 bg-gold/[0.07] shadow-[0_0_0_1px_rgba(212,175,55,0.25),0_12px_40px_-20px_rgba(212,175,55,0.6)]"
          : "border-white/[0.07] bg-white/[0.015] hover:border-white/20 hover:bg-white/[0.04]",
      )}
    >
      {selected && (
        <span className="absolute top-2.5 end-2.5 grid h-4 w-4 place-items-center rounded-full bg-gold text-midnight">
          <Check className="h-2.5 w-2.5" strokeWidth={3} />
        </span>
      )}
      {children}
    </button>
  );
}

function PreviewStat({ label, value, swatch }: { label: string; value: string; swatch?: ReactNode }) {
  return (
    <div className="rounded-xl border border-white/5 bg-midnight/40 px-3 py-2.5">
      <div className="text-[9.5px] font-semibold tracking-[0.22em] text-alabaster/40 uppercase">{label}</div>
      <div className="mt-1 flex items-center gap-2 text-[12.5px] leading-snug text-alabaster/85">
        {swatch}
        <bdi className="line-clamp-2">{value}</bdi>
      </div>
    </div>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cx("flex items-baseline justify-between gap-4", strong && "border-t border-white/10 pt-2.5 font-semibold text-alabaster")}>
      <dt className={strong ? "" : "text-alabaster/55"}>{label}</dt>
      <dd className="shrink-0 text-end text-alabaster/90" dir="ltr">
        {value}
      </dd>
    </div>
  );
}
