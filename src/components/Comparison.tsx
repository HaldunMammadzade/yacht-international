"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { ChevronsLeftRight, ShieldCheck } from "lucide-react";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { useLang } from "@/components/providers/LanguageProvider";
import { SectionHeading, cx, glass } from "@/components/ui";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { DEFAULT_CONFIG, getModel, quote, tpl, type ModelId } from "@/lib/data";

const clamp = (v: number) => Math.min(94, Math.max(6, v));

export function Comparison() {
  const { t, eur, pct, dir } = useLang();
  const c = t.compare;
  const catalog = useCatalog();
  const [modelId, setModelId] = useState<ModelId>("yi58");
  const [pos, setPos] = useState(50);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const model = getModel(modelId, catalog);
  const grossSaving = model.euPrice - model.basePrice;
  const grossPct = (grossSaving / model.euPrice) * 100;
  const net = quote({ ...DEFAULT_CONFIG, model: model.id, port: "hamburg" }, catalog).saving;

  const moveTo = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos(clamp(((clientX - rect.left) / rect.width) * 100));
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(e.clientX);
  };
  const onPointerUp = () => {
    dragging.current = false;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") setPos((p) => clamp(p - 4));
    if (e.key === "ArrowRight") setPos((p) => clamp(p + 4));
  };

  const rows = [
    { label: c.ce, china: tpl(c.ceValue, { cat: model.ceCategory }), europe: tpl(c.ceValue, { cat: model.ceCategory }) },
    { label: c.warranty, china: c.warrantyChina, europe: c.warrantyEurope },
    { label: c.leadTime, china: c.leadChina, europe: c.leadEurope },
    { label: c.spec, china: c.specValue, europe: c.specValue },
  ];

  return (
    <section id="comparison" className="relative bg-midnight py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} />

        <div data-reveal className="mt-12 flex justify-center">
          <div className={`${glass} flex flex-wrap justify-center gap-1 rounded-full p-1.5`}>
            {catalog.models.map((m) => (
              <button
                key={m.id}
                onClick={() => setModelId(m.id)}
                className={cx(
                  "cursor-pointer rounded-full px-4 py-2 font-serif text-[13px] tracking-[0.14em] transition-all duration-500 sm:px-6",
                  model.id === m.id ? "bg-gold-gradient text-midnight" : "text-alabaster/60 hover:text-champagne",
                )}
              >
                {m.code}
              </button>
            ))}
          </div>
        </div>

        <div data-reveal className="mt-8">
          <div
            ref={frameRef}
            dir="ltr"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative h-[460px] cursor-ew-resize touch-pan-y overflow-hidden rounded-[28px] border border-white/10 select-none sm:h-[560px]"
          >
            <Layer
              side="europe"
              image={model.image}
              position={model.imagePosition}
              label={c.europe}
              priceLabel={c.price}
              price={eur(model.euPrice)}
              rows={rows.map((r) => ({ label: r.label, value: r.europe }))}
              dir={dir}
            />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <Layer
                side="china"
                image={model.image}
                position={model.imagePosition}
                label={c.china}
                priceLabel={c.price}
                price={eur(model.basePrice)}
                rows={rows.map((r) => ({ label: r.label, value: r.china }))}
                dir={dir}
              />
            </div>

            <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
              <div className="absolute inset-y-0 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-champagne to-transparent" />
              <div
                role="slider"
                tabIndex={0}
                aria-label={c.drag}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(pos)}
                onKeyDown={onKeyDown}
                className="pointer-events-auto absolute top-[42%] grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 sm:top-1/2 sm:h-14 sm:w-14 place-items-center rounded-full bg-gold-gradient text-midnight shadow-[0_0_0_6px_rgba(212,175,55,0.15),0_10px_40px_rgba(0,0,0,0.5)] outline-none focus-visible:ring-4 focus-visible:ring-champagne/60"
              >
                <ChevronsLeftRight className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center px-4" dir={dir}>
              <div className={`${glass} rounded-2xl bg-midnight/60 px-6 py-4 text-center`}>
                <div className="text-[10px] font-semibold tracking-[0.34em] text-gold uppercase">{c.saved}</div>
                <div className="mt-1 flex items-baseline justify-center gap-3">
                  <AnimatedNumber value={grossSaving} format={eur} className="text-gold-gradient font-serif text-3xl sm:text-4xl" />
                  <span className="text-sm text-champagne/80" dir="ltr">−{pct(grossPct, 1)}</span>
                </div>
                <div className="mt-1 text-[11.5px] text-alabaster/60">
                  {c.savedNet}: <span className="font-semibold text-champagne" dir="ltr">{eur(net)}</span>
                </div>
              </div>
            </div>
          </div>

          <dl className="mt-4 divide-y divide-white/5 rounded-2xl border border-white/10 bg-white/[0.02] text-[13px] md:hidden">
            {rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[1fr_1fr] gap-3 px-4 py-3">
                <dt className="col-span-2 text-[10px] font-semibold tracking-[0.24em] text-alabaster/40 uppercase">{r.label}</dt>
                <dd className="text-champagne">{r.china}</dd>
                <dd className="text-alabaster/55">{r.europe}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Layer({
  side,
  image,
  position,
  label,
  priceLabel,
  price,
  rows,
  dir,
}: {
  side: "china" | "europe";
  image: string;
  position: string;
  label: string;
  priceLabel: string;
  price: string;
  rows: { label: string; value: string }[];
  dir: "ltr" | "rtl";
}) {
  const china = side === "china";
  return (
    <div className="absolute inset-0">
      <Image
        src={image}
        alt=""
        fill
        sizes="(min-width: 1280px) 1280px, 100vw"
        className={cx("object-cover", china ? "saturate-[1.15]" : "brightness-[0.55] grayscale")}
        style={{ objectPosition: position }}
        draggable={false}
      />
      <div
        className={cx(
          "absolute inset-0",
          china
            ? "bg-gradient-to-r from-midnight/95 via-midnight/55 to-[#3a2c08]/30"
            : "bg-gradient-to-l from-[#0b1220]/95 via-[#0b1220]/65 to-transparent",
        )}
      />
      <div
        dir={dir}
        className={cx(
          "absolute inset-y-0 flex w-1/2 flex-col justify-start p-4 pt-9 sm:justify-center sm:p-10 sm:pb-40",
          china ? "left-0" : "right-0 items-end text-end",
        )}
      >
        <div
          className={cx(
            "flex min-h-[2.6em] items-start gap-2 text-[9.5px] leading-[1.3] font-semibold tracking-[0.18em] uppercase sm:min-h-0 sm:items-center sm:text-[11px] sm:tracking-[0.3em]",
            china ? "text-gold" : "text-alabaster/55",
          )}
        >
          {china && <ShieldCheck className="h-4 w-4 shrink-0" />}
          {label}
        </div>
        <div className="mt-4 text-[9.5px] tracking-[0.2em] text-alabaster/40 uppercase sm:text-[10px] sm:tracking-[0.3em]">{priceLabel}</div>
        <div className={cx("mt-1 font-serif text-[clamp(1.3rem,6.2vw,1.9rem)] sm:text-5xl", china ? "text-gold-gradient" : "text-alabaster/70 line-through decoration-1")}>
          <span dir="ltr">{price}</span>
        </div>
        <dl className="mt-6 hidden max-w-sm space-y-3 md:block">
          {rows.map((r) => (
            <div key={r.label}>
              <dt className="text-[10px] font-semibold tracking-[0.24em] text-alabaster/40 uppercase">{r.label}</dt>
              <dd className={cx("mt-0.5 text-sm", china ? "text-alabaster/90" : "text-alabaster/55")}>{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
