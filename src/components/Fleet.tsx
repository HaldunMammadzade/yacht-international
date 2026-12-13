"use client";

import { useCallback, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, FileText, Gauge, Ruler, ShieldCheck, Users, Ship, MessageCircle } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { Button, LinkButton, Modal, SectionHeading, TelegramIcon, cx, glass } from "@/components/ui";
import { useCatalog, useContact } from "@/components/providers/CatalogProvider";
import { modelCopy } from "@/lib/copy";
import { tpl, type ModelId, type YachtModel } from "@/lib/data";
import { requestConfigure } from "@/lib/events";

/** Alternating 5/7 · 7/5 bento rhythm; a lone last card spans the full row. */
const SPANS = ["lg:col-span-5", "lg:col-span-7", "lg:col-span-7", "lg:col-span-5"];
const spanFor = (i: number, total: number) => (total % 2 === 1 && i === total - 1 ? "lg:col-span-12" : SPANS[i % 4]);

export function Fleet() {
  const { t, eur, num, lang } = useLang();
  const { models } = useCatalog();
  const contact = useContact();
  const scrollTo = useScrollTo();
  const [dossier, setDossier] = useState<YachtModel | null>(null);
  const closeDossier = useCallback(() => setDossier(null), []);

  const configure = (id: ModelId) => {
    setDossier(null);
    requestConfigure(id);
    scrollTo("#configurator");
  };

  return (
    <section id="fleet" className="relative bg-midnight py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.08),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={t.fleet.eyebrow} title={t.fleet.title} subtitle={t.fleet.subtitle} />

        <div className="mt-16 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          {models.map((m, i) => {
            const copy = modelCopy(t, m, lang);
            return (
              <article
                key={m.id}
                data-reveal
                style={{ "--reveal-delay": `${(i % 2) * 120}ms` } as CSSProperties}
                className={cx(
                  "spot tilt group relative isolate min-h-[540px] overflow-hidden rounded-[28px] border border-white/10 bg-obsidian transition-[border-color,box-shadow] duration-700 hover:border-gold/40 hover:shadow-[0_30px_90px_-40px_rgba(212,175,55,0.45)] sm:min-h-[580px]",
                  spanFor(i, models.length),
                )}
              >
                <div className="absolute inset-x-0 top-0 -z-10 h-[56%] overflow-hidden">
                  <Image
                    src={m.image}
                    alt={`${m.code} ${m.name}`}
                    fill
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover transition-transform duration-[1800ms] ease-luxe group-hover:scale-[1.07]"
                    style={{ objectPosition: m.imagePosition }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-midnight/35" />
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-obsidian to-transparent" />
                </div>

                <div className="flex h-full min-h-[inherit] flex-col justify-between p-5 sm:p-8">
                  <div className="flex items-start justify-between gap-3">
                    <span className={`${glass} rounded-full px-4 py-1.5 font-serif text-sm tracking-[0.2em] text-champagne`} dir="ltr">
                      {m.code}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full border border-gold/30 bg-midnight/50 px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.18em] text-gold uppercase backdrop-blur-md">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {t.fleet.ceCategory} {m.ceCategory}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl leading-tight font-medium tracking-[0.06em] text-alabaster sm:text-[2rem]">
                      {m.name}
                    </h3>
                    <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-alabaster/65">{copy.tagline}</p>

                    <dl className="mt-6 grid grid-cols-[1.35fr_1fr_0.7fr] gap-3 border-y border-white/10 py-4 sm:grid-cols-3">
                      <Spec icon={<Ruler className="h-3.5 w-3.5" />} label={t.fleet.length} value={`${num(m.lengthM, 1)} m · ${m.lengthFt} ft`} />
                      <Spec icon={<Gauge className="h-3.5 w-3.5" />} label={t.fleet.power} value={`2 × ${m.engines[0].hp} HP`} />
                      <Spec icon={<Users className="h-3.5 w-3.5" />} label={t.fleet.guests} value={`${m.guestsDay}`} />
                    </dl>

                    <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <div className="text-[10.5px] font-semibold tracking-[0.3em] text-alabaster/45 uppercase">{t.fleet.from}</div>
                        <div className="text-gold-gradient mt-1 font-serif text-3xl font-medium">
                          <span dir="ltr">{eur(m.basePrice)}</span>
                        </div>
                      </div>
                      <div className="flex w-full gap-2 sm:w-auto">
                        <Button variant="glass" onClick={() => setDossier(m)} className="flex-1 px-3.5 py-3 text-[11px] tracking-[0.08em] whitespace-nowrap sm:flex-none sm:px-5 sm:tracking-[0.14em]">
                          <FileText className="hidden h-3.5 w-3.5 min-[420px]:block" />
                          {t.fleet.dossier}
                        </Button>
                        <Button onClick={() => configure(m.id)} className="flex-1 px-3.5 py-3 text-[11px] tracking-[0.08em] whitespace-nowrap sm:flex-none sm:px-5 sm:tracking-[0.14em]">
                          {t.fleet.configure}
                          <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}

          <article
            data-reveal
            className={`${glass} spot relative overflow-hidden rounded-[28px] p-6 sm:p-10 lg:col-span-12`}
          >
            <div className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex gap-6">
                <div className="hidden h-16 w-16 shrink-0 place-items-center rounded-2xl border border-gold/30 bg-gold/5 sm:grid">
                  <Ship className="h-7 w-7 text-gold" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold tracking-[0.4em] text-gold uppercase">{t.fleet.brokerage.eyebrow}</div>
                  <h3 className="mt-3 font-serif text-2xl tracking-[0.05em] text-alabaster sm:text-3xl">{t.fleet.brokerage.title}</h3>
                  <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-alabaster/60">{t.fleet.brokerage.text}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {t.fleet.brokerage.tags.map((tag) => (
                      <li key={tag} className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-alabaster/70">
                        <Check className="h-3 w-3 text-gold" />
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <LinkButton href={contact.whatsapp(`${t.concierge.waIntro}\n${t.fleet.brokerage.title}`)} variant="ghost" className="text-center">
                  <MessageCircle className="h-4 w-4" />
                  {t.fleet.brokerage.cta}
                </LinkButton>
                <LinkButton href={contact.telegram(`${t.concierge.waIntro}\n${t.fleet.brokerage.title}`)} variant="ghost" className="text-center">
                  <TelegramIcon className="h-4 w-4" />
                  {t.footer.telegram}
                </LinkButton>
              </div>
            </div>
          </article>
        </div>
      </div>

      <Modal open={dossier !== null} onClose={closeDossier} title={dossier ? `${dossier.code} · ${t.dossier.title}` : ""} size="xl">
        {dossier && <Dossier model={dossier} onConfigure={() => configure(dossier.id)} />}
      </Modal>
    </section>
  );
}

function Spec({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.22em] text-alabaster/40 uppercase">
        <span className="text-gold/80">{icon}</span>
        {label}
      </dt>
      <dd className="mt-1.5 text-[13.5px] font-medium text-alabaster/90">
        <bdi>{value}</bdi>
      </dd>
    </div>
  );
}

function Dossier({ model: m, onConfigure }: { model: YachtModel; onConfigure: () => void }) {
  const { t, eur, num, lang } = useLang();
  const contact = useContact();
  const d = t.dossier;
  const copy = modelCopy(t, m, lang);

  const dimensions: [string, string][] = [
    [d.loa, `${num(m.lengthM, 1)} m · ${m.lengthFt} ft`],
    [d.beam, `${num(m.beamM, 2)} m`],
    [d.draft, `${num(m.draftM, 2)} m`],
    [d.displacement, `${num(m.displacementT, 1)} ${d.tonnes}`],
    [d.fuel, `${num(m.fuelL)} ${d.litres}`],
    [d.water, `${num(m.waterL)} ${d.litres}`],
    [d.guests, tpl(d.guestsValue, { day: m.guestsDay, night: m.guestsNight })],
    [d.cabins, tpl(d.cabinsValue, { cabins: m.cabins, berths: m.berths })],
    ...(m.crewCabins ? ([[d.crewCabins, String(m.crewCabins)]] as [string, string][]) : []),
  ];

  const performance: [string, string][] = [
    [d.topSpeed, `${m.topSpeedKn} ${d.knots}`],
    [d.cruise, `${m.cruiseKn} ${d.knots}`],
    [d.range, `${num(m.rangeNm)} ${d.nm}`],
    [d.engineStd, `2 × ${m.engines[0].name} · ${num(m.engines[0].hp)} HP`],
    [d.certification, tpl(d.certificationValue, { cat: m.ceCategory })],
  ];

  return (
    <div>
      <div className="relative h-64 overflow-hidden sm:h-80">
        <Image src={m.image} alt="" fill sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" style={{ objectPosition: m.imagePosition }} />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
        <div className="absolute inset-x-6 bottom-6 flex flex-wrap items-end justify-between gap-4 sm:inset-x-8">
          <div>
            <div className="font-serif text-sm tracking-[0.3em] text-gold">{m.code}</div>
            <h4 className="mt-2 font-serif text-3xl tracking-[0.05em] text-alabaster sm:text-4xl">{m.name}</h4>
            <p className="mt-2 max-w-xl text-sm text-alabaster/70">{copy.tagline}</p>
          </div>
          <div className="text-end">
            <div className="text-[10px] font-semibold tracking-[0.3em] text-alabaster/50 uppercase">{t.fleet.from}</div>
            <div className="text-gold-gradient font-serif text-3xl">
              <span dir="ltr">{eur(m.basePrice)}</span>
            </div>
            <div className="mt-1 text-xs text-alabaster/45">
              {d.europeanPrice}: <span className="line-through" dir="ltr">{eur(m.euPrice)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-2">
        <SpecTable title={d.dimensions} rows={dimensions} />
        <div>
          <SpecTable title={d.performance} rows={performance} />
          <h5 className="mt-8 text-[11px] font-semibold tracking-[0.3em] text-gold uppercase">{d.engineOptions}</h5>
          <ul className="mt-3 space-y-2">
            {m.engines.slice(1).map((e) => (
              <li key={e.tier} className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 text-sm">
                <span className="text-alabaster/80" dir="ltr">2 × {e.name} · {num(e.hp)} HP</span>
                <span className="shrink-0 text-champagne" dir="ltr">+{eur(e.price)}</span>
              </li>
            ))}
          </ul>
        </div>

        {(m.images?.length ?? 0) > 1 && (
          <div className="lg:col-span-2">
            <h5 className="text-[11px] font-semibold tracking-[0.3em] text-gold uppercase">{lang === "de" ? "Galerie" : lang === "ar" ? "المعرض" : "Gallery"}</h5>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(m.images ?? []).slice(1).map((src) => (
                <div key={src} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/5">
                  <Image src={src} alt={m.name} fill sizes="(min-width: 640px) 320px, 50vw" className="object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}

        {copy.hull.length > 0 && <BulletList title={d.hull} items={copy.hull} />}
        {copy.interior.length > 0 && <BulletList title={d.interior} items={copy.interior} />}

        <div className="rounded-2xl border border-gold/20 bg-gold/[0.04] p-6 lg:col-span-2">
          <h5 className="text-[11px] font-semibold tracking-[0.3em] text-gold uppercase">{d.included}</h5>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {d.includedItems.map((item) => (
              <li key={item} className="flex gap-3 text-sm text-alabaster/80">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:col-span-2">
          <Button onClick={onConfigure} className="flex-1">
            {d.configureThis}
            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
          </Button>
          <LinkButton
            href={contact.whatsapp(`${t.concierge.waIntro}\n${d.request}: ${m.code} ${m.name}`)}
            variant="ghost"
            className="flex-1"
          >
            <MessageCircle className="h-4 w-4" />
            {d.request}
          </LinkButton>
          <LinkButton
            href={contact.telegram(`${t.concierge.waIntro}\n${d.request}: ${m.code} ${m.name}`)}
            variant="ghost"
            className="flex-1"
          >
            <TelegramIcon className="h-4 w-4" />
            {t.footer.telegram}
          </LinkButton>
        </div>
      </div>
    </div>
  );
}

function SpecTable({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div>
      <h5 className="text-[11px] font-semibold tracking-[0.3em] text-gold uppercase">{title}</h5>
      <dl className="mt-3 divide-y divide-white/5 rounded-2xl border border-white/5 bg-white/[0.02]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 px-4 py-3 text-sm">
            <dt className="text-alabaster/50">{label}</dt>
            <dd className="text-end font-medium text-alabaster/90">
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function BulletList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h5 className="text-[11px] font-semibold tracking-[0.3em] text-gold uppercase">{title}</h5>
      <ul className="mt-3 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-[14.5px] leading-relaxed text-alabaster/75">
            <span className="mt-2.5 h-px w-4 shrink-0 bg-gold" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
