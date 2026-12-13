"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { Anchor, Camera, CheckCircle2, Crown, KeyRound, Lock, MessageCircle, Radio, ShieldCheck, Ship } from "lucide-react";
import { useContact } from "@/components/providers/CatalogProvider";
import { useLang } from "@/components/providers/LanguageProvider";
import { Button, Field, LinkButton, Modal, SectionHeading, TelegramIcon, cx, glass, inputClass, isEmail } from "@/components/ui";
import { still } from "@/lib/data";

const STEP_ICONS = [Camera, ShieldCheck, Ship, KeyRound];
const PHOTO_STILLS = [2, 5, 7];

export function Vault() {
  const { t } = useLang();
  const v = t.vault;
  const [requestOpen, setRequestOpen] = useState(false);
  const closeRequest = useCallback(() => setRequestOpen(false), []);

  return (
    <section id="vault" className="relative bg-midnight py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={v.eyebrow} title={v.title} subtitle={v.subtitle} />

        <div className="mt-16 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          <article
            data-reveal
            className="relative overflow-hidden rounded-[28px] border border-gold/25 bg-gradient-to-br from-[#14110a] via-obsidian to-midnight p-7 sm:p-9"
          >
            <div className="pointer-events-none absolute -top-24 -end-20 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.3em] text-gold uppercase">
                  <Crown className="h-3.5 w-3.5" />
                  {v.badge}
                </span>
                <Lock className="h-5 w-5 text-gold/70" />
              </div>
              <h3 className="mt-7 font-serif text-2xl leading-snug tracking-[0.05em] text-alabaster sm:text-3xl">{v.offTitle}</h3>
              <p className="mt-4 text-[14.5px] leading-relaxed text-alabaster/60">{v.offText}</p>

              <ul className="mt-6 space-y-3">
                {v.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-3 text-sm text-alabaster/80">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    {perk}
                  </li>
                ))}
              </ul>

              <div className="mt-8 space-y-2.5">
                {v.listings.map((l, i) => (
                  <div key={l.title} className="relative flex items-center gap-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3">
                    <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl">
                      <Image src={still([5, 2, 8][i])} alt="" fill sizes="80px" className="object-cover blur-[1.5px]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium text-alabaster/90">{l.title}</div>
                      <div className="truncate text-[11.5px] text-alabaster/45">{l.meta}</div>
                    </div>
                    <div className="relative shrink-0 text-end">
                      <div className="text-sm font-semibold text-champagne blur-[5px] select-none" aria-hidden>
                        {l.tag}
                      </div>
                      <div className="absolute inset-0 flex items-center justify-end gap-1 text-[10px] font-semibold tracking-[0.16em] text-gold uppercase">
                        <Lock className="h-3 w-3" />
                        {v.locked}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Button onClick={() => setRequestOpen(true)} className="mt-8 w-full">
                <Crown className="h-4 w-4" />
                {v.request}
              </Button>
            </div>
          </article>

          <TrackingVault />
        </div>
      </div>

      <Modal open={requestOpen} onClose={closeRequest} title={v.modal.title} size="md">
        <VipRequestForm />
      </Modal>
    </section>
  );
}

function TrackingVault() {
  const { t } = useLang();
  const v = t.vault;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % 4), 5200);
    return () => window.clearInterval(id);
  }, [paused]);

  const select = (i: number) => {
    setPaused(true);
    setActive(i);
  };

  return (
    <article data-reveal className={`${glass} relative overflow-hidden rounded-[28px] p-7 sm:p-9`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full border border-white/10 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.28em] text-alabaster/60 uppercase">
          {v.trackBadge}
        </span>
        <span className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-emerald-300 uppercase">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          {v.live}
        </span>
      </div>
      <h3 className="mt-6 font-serif text-2xl tracking-[0.05em] text-alabaster sm:text-3xl">{v.trackTitle}</h3>
      <p className="mt-3 text-[14.5px] text-alabaster/60">{v.trackText}</p>

      <div className="relative mt-8">
        <div aria-hidden className="absolute top-5 right-[12.5%] left-[12.5%] h-px bg-white/10" />
        <div
          aria-hidden
          className="absolute top-5 h-px bg-gradient-to-r from-gold to-champagne transition-all duration-700 ease-luxe ltr:left-[12.5%] rtl:right-[12.5%] rtl:bg-gradient-to-l"
          style={{ width: `${(active / 3) * 75}%` }}
        />
      <ol className="relative grid grid-cols-4 gap-2">
        {v.steps.map((s, i) => {
          const Icon = STEP_ICONS[i];
          const done = i <= active;
          return (
            <li key={s.title} className="relative flex flex-col items-center text-center">
              <button
                onClick={() => select(i)}
                aria-pressed={i === active}
                aria-label={s.title}
                className={cx(
                  "relative z-10 grid h-10 w-10 cursor-pointer place-items-center rounded-full border transition-all duration-500",
                  i === active
                    ? "border-gold bg-gold-gradient text-midnight shadow-[0_0_0_6px_rgba(212,175,55,0.15)]"
                    : done
                      ? "border-gold/60 bg-obsidian text-gold"
                      : "border-white/15 bg-obsidian text-alabaster/40 hover:border-white/30",
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
              <span className={cx("mt-3 text-[11px] leading-tight sm:text-xs", i === active ? "text-champagne" : "text-alabaster/45")}>
                <span className="font-serif tracking-[0.1em] sm:hidden">0{i + 1}</span>
                <span className="hidden sm:inline">
                  {i + 1}. {s.title}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
      </div>

      <div className="mt-8 min-h-[290px] rounded-2xl border border-white/[0.07] bg-midnight/50 p-5 sm:p-6">
        <div key={active} className="animate-rise">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.3em] text-gold uppercase">{v.sample}</div>
              <h4 className="mt-2 font-serif text-lg tracking-[0.05em] text-alabaster">{v.steps[active].title}</h4>
              <p className="mt-1 max-w-md text-[13px] text-alabaster/55">{v.steps[active].text}</p>
            </div>
          </div>
          <div className="mt-5">{renderStep(active)}</div>
        </div>
      </div>
    </article>
  );

  function renderStep(step: number) {
    if (step === 0) {
      return (
        <div className="grid grid-cols-3 gap-2.5">
          {PHOTO_STILLS.map((f, i) => (
            <figure key={f} className="overflow-hidden rounded-xl border border-white/5">
              <div className="relative aspect-[4/3]">
                <Image src={still(f)} alt={v.photos[i]} fill sizes="200px" className="object-cover sepia-[0.25]" />
                <span className="absolute top-2 start-2 rounded-full bg-midnight/70 px-2 py-0.5 text-[9px] text-champagne backdrop-blur" dir="ltr">
                  W{i + 2}
                </span>
              </div>
              <figcaption className="px-2.5 py-2 text-[11px] text-alabaster/60">{v.photos[i]}</figcaption>
            </figure>
          ))}
        </div>
      );
    }
    if (step === 1) {
      return (
        <div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-gold/25 bg-gold/[0.05] px-4 py-3">
            <span className="flex items-center gap-2 text-[13px] text-alabaster/85">
              <ShieldCheck className="h-4 w-4 text-gold" />
              {v.certificate}
            </span>
            <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-emerald-300 uppercase">
              {v.passed}
            </span>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {v.trialData.map((d) => (
              <div key={d.label} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <dt className="text-[10px] text-alabaster/45">{d.label}</dt>
                <dd className="mt-1 font-serif text-lg text-champagne">{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      );
    }
    if (step === 2) {
      const progress = 58;
      return (
        <div>
          <div className="grid grid-cols-3 gap-2.5 text-[12px]">
            <Info label={v.vesselLabel} value="MAERSK" />
            <Info label={v.containerLabel} value="MAEU 702 418 36" />
            <Info label={v.etaLabel} value={v.etaValue} />
          </div>
          <div className="relative mt-8 px-2">
            <div className="h-px w-full bg-white/10" />
            <div className="absolute top-0 h-px bg-gradient-to-r from-gold to-champagne ltr:left-2 rtl:right-2 rtl:bg-gradient-to-l" style={{ width: `calc(${progress}% - 8px)` }} />
            <div className="absolute -top-3.5 grid h-7 w-7 -translate-x-1/2 place-items-center rounded-full bg-gold-gradient text-midnight shadow-[0_0_0_5px_rgba(212,175,55,0.15)] ltr:left-[58%] rtl:right-[58%] rtl:translate-x-1/2">
              <Ship className="h-3.5 w-3.5" />
            </div>
            <div className="mt-4 flex justify-between">
              {v.routePorts.map((p, i) => (
                <div key={p} className="flex flex-col items-center gap-1.5">
                  <span className={cx("-mt-[21px] h-2 w-2 rounded-full", i < 2 ? "bg-gold" : "border border-white/30 bg-obsidian")} />
                  <span className="text-[11px] text-alabaster/60">{p}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2 text-[12px] text-alabaster/50">
            <Radio className="h-3.5 w-3.5 text-emerald-300" />
            AIS · 24.1° N, 37.2° E · 17.4 kn
          </div>
        </div>
      );
    }
    return (
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {v.handoverItems.map((item) => (
          <li key={item} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 text-[13px] text-alabaster/80">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
            {item}
          </li>
        ))}
        <li className="flex items-center gap-3 rounded-xl border border-gold/25 bg-gold/[0.05] px-4 py-3 text-[13px] text-champagne sm:col-span-2">
          <Anchor className="h-4 w-4 shrink-0 text-gold" />
          {t.config.ports.hamburg.city} · {t.config.phases.handover}
        </li>
      </ul>
    );
  }
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
      <div className="text-[10px] text-alabaster/45">{label}</div>
      <div className="mt-1 truncate font-medium text-alabaster/90">{value}</div>
    </div>
  );
}

function VipRequestForm() {
  const { t } = useLang();
  const contact = useContact();
  const m = t.vault.modal;
  const [form, setForm] = useState({ name: "", email: "", phone: "", interest: 0, budget: 1 });
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) return setError(t.offer.required);
    if (!isEmail(form.email)) return setError(t.offer.invalidEmail);
    setError(null);
    setSent(true);
  };

  const message = [
    m.waIntro,
    "",
    `${m.name}: ${form.name}`,
    `${m.email}: ${form.email}`,
    `${m.phone}: ${form.phone}`,
    `${m.interest}: ${m.interests[form.interest]}`,
    `${m.budget}: ${m.budgets[form.budget]}`,
  ].join("\n");

  if (sent) {
    return (
      <div className="p-8 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold/40 bg-gold/10">
          <Crown className="h-7 w-7 text-gold" />
        </div>
        <h4 className="mt-6 font-serif text-2xl tracking-[0.05em] text-alabaster">{m.successTitle}</h4>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-alabaster/60">{m.successText}</p>
        <div className="mt-8 flex flex-col gap-3">
          <LinkButton href={contact.whatsapp(message)} className="w-full">
            <MessageCircle className="h-4 w-4" />
            {m.whatsapp}
          </LinkButton>
          <LinkButton href={contact.telegram(message)} variant="ghost" className="w-full">
            <TelegramIcon className="h-4 w-4" />
            {m.telegram}
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5 p-6 sm:p-8">
      <p className="text-sm leading-relaxed text-alabaster/60">{m.text}</p>
      <Field label={m.name}>
        <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
      </Field>
      <Field label={m.email}>
        <input
          type="email"
          dir="ltr"
          className={inputClass}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          autoComplete="email"
        />
      </Field>
      <Field label={m.phone}>
        <input
          className={inputClass}
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          placeholder={t.offer.contactPlaceholder}
          autoComplete="tel"
        />
      </Field>
      <div>
        <span className="mb-2 block text-[11px] font-semibold tracking-[0.24em] text-alabaster/50 uppercase">{m.interest}</span>
        <div className="flex flex-wrap gap-2">
          {m.interests.map((label, i) => (
            <button
              type="button"
              key={label}
              onClick={() => setForm({ ...form, interest: i })}
              className={cx(
                "cursor-pointer rounded-full border px-4 py-2 text-[12.5px] transition",
                form.interest === i ? "border-gold bg-gold/10 text-champagne" : "border-white/10 text-alabaster/60 hover:border-white/25",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <Field label={m.budget}>
        <select
          className={cx(inputClass, "cursor-pointer appearance-none")}
          value={form.budget}
          onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })}
        >
          {m.budgets.map((b, i) => (
            <option key={b} value={i} className="bg-obsidian">
              {b}
            </option>
          ))}
        </select>
      </Field>
      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full">
        {m.submit}
      </Button>
    </form>
  );
}
