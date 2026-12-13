"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MessageCircle, RotateCcw, Sparkles, X } from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Emblem, LinkButton, TelegramIcon, cx } from "@/components/ui";
import { useCatalog, useContact } from "@/components/providers/CatalogProvider";
import { attachInquiryContact, submitInquiry } from "@/lib/inquiries";
import { tpl, type Profile, type YachtModel } from "@/lib/data";

const STEPS = ["type", "budget", "country", "timeline"] as const;
type StepKey = (typeof STEPS)[number];
type Answers = Partial<Record<StepKey, string>>;

const TYPE_PROFILE: Record<string, Profile | null> = {
  sport: "sport",
  coupe: "coupe",
  fly: "fly",
  trideck: "trideck",
  brokerage: null,
};
const BUDGET_MAX: Record<string, number> = { b1: 200_000, b2: 400_000, b3: 700_000, b4: Infinity };
const COUNTRY_WEEKS: Record<string, number> = { de: 12, es: 11, hr: 11, fr: 11, ae: 10, us: 12, other: 12 };

function recommend(answers: Answers, models: YachtModel[]) {
  const profile = TYPE_PROFILE[answers.type ?? ""];
  if (!profile || models.length === 0) return null;
  const max = BUDGET_MAX[answers.budget ?? "b4"];
  const ordered = [...models].sort((a, b) => a.basePrice - b.basePrice);
  const wanted = models.find((m) => m.profile === profile);
  if (wanted && wanted.basePrice <= max) return wanted;
  return ordered.filter((m) => m.basePrice <= max).pop() ?? wanted ?? ordered[0];
}

export function Concierge() {
  const { t, eur, dir, lang } = useLang();
  const { models } = useCatalog();
  const contact = useContact();
  const c = t.concierge;
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const leadId = useRef<string | null>(null);
  const [contactName, setContactName] = useState("");
  const [contactReach, setContactReach] = useState("");
  const [contactState, setContactState] = useState<"idle" | "sending" | "sent" | "missing" | "error">("idle");

  const step = STEPS.findIndex((k) => !answers[k]);
  const done = step === -1;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [answers, typing, open]);

  const choose = (key: StepKey, value: string) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    setTyping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setTyping(false), 850);
  };

  const restart = () => {
    leadId.current = null;
    setContactState("idle");
    window.clearTimeout(timer.current);
    setTyping(false);
    setAnswers({});
  };

  const label = (key: StepKey, value: string) => c.options[key][value];
  const model = done ? recommend(answers, models) : null;
  const weeks = COUNTRY_WEEKS[answers.country ?? "other"];

  const waMessage = done
    ? [
        c.waIntro,
        "",
        ...STEPS.map((k) => `• ${c.waLabels[k]}: ${label(k, answers[k]!)}`),
        ...(model ? [`• ${c.waLabels.model}: ${model.code} ${model.name} (${eur(model.basePrice)})`] : []),
        "",
        c.waOutro,
      ].join("\n")
    : "";

  const leadSummary = () => ({
    language: lang,
    answers: Object.fromEntries(STEPS.map((k) => [k, label(k, answers[k]!)])),
    estimatedDeliveryWeeks: weeks,
  });

  // The lead is stored as soon as the brief is complete, so it reaches the admin dashboard even if the
  // visitor never taps WhatsApp / Telegram. Contact details can be attached to it afterwards.
  useEffect(() => {
    if (!done || leadId.current) return;
    const id = crypto.randomUUID();
    leadId.current = id;
    void submitInquiry({
      id,
      source: "concierge",
      yacht: model ? `${model.code} ${model.name}` : "Brokerage",
      total: model?.basePrice,
      summary: leadSummary(),
    }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const sendContact = async (e: React.FormEvent) => {
    e.preventDefault();
    const reach = contactReach.trim();
    if (!reach) return setContactState("missing"); // only when the field is really empty
    setContactState("sending");
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reach);
    let ok = false;
    if (leadId.current) {
      ok = Boolean((await attachInquiryContact({ id: leadId.current, name: contactName, contact: reach }).catch(() => null))?.ok);
    }
    if (!ok) {
      // Fallback: never lose a contact — store it as its own lead.
      const res = await submitInquiry({
        source: "concierge",
        name: contactName,
        email: isEmail ? reach : "",
        phone: isEmail ? "" : reach,
        yacht: model ? `${model.code} ${model.name}` : "Brokerage",
        total: model?.basePrice,
        summary: leadSummary(),
      }).catch(() => null);
      ok = Boolean(res?.ok);
    }
    setContactState(ok ? "sent" : "error");
  };

  return (
    <>
      <div
        dir={dir}
        className={cx(
          "fixed right-4 bottom-24 z-[95] flex h-[min(640px,calc(100svh-8rem))] w-[min(400px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-[26px] border border-gold/25 bg-obsidian/90 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] backdrop-blur-2xl transition-all duration-500 ease-luxe sm:right-6",
          open ? "scale-100 opacity-100" : "pointer-events-none scale-90 opacity-0",
        )}
        role="region"
        aria-label={c.title}
        inert={!open}
      >
        <div className="relative flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
          <Emblem className="h-10 w-10 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="truncate font-serif text-[15px] tracking-[0.08em] text-champagne">{c.title}</div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-300/90">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {c.status}
            </div>
          </div>
          <button
            onClick={restart}
            aria-label={c.restart}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-alabaster/50 transition hover:bg-white/5 hover:text-champagne"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            onClick={() => setOpen(false)}
            aria-label={t.common.close}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-alabaster/50 transition hover:bg-white/5 hover:text-champagne"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={scrollRef} data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-5">
          <Bot>{c.greeting}</Bot>

          {STEPS.map((key, i) => {
            const answer = answers[key];
            if (!answer) return null;
            return (
              <div key={key} className="space-y-3">
                <Bot>{c.questions[key]}</Bot>
                <User>{label(key, answer)}</User>
                {typing && i === (done ? STEPS.length - 1 : step - 1) && <Typing label={c.typing} />}
              </div>
            );
          })}

          {!typing && !done && (
            <div className="space-y-3">
              <Bot>{c.questions[STEPS[step]]}</Bot>
              <div className="flex flex-wrap gap-2 ps-1">
                {Object.entries(c.options[STEPS[step]]).map(([value, text]) => (
                  <button
                    key={value}
                    onClick={() => choose(STEPS[step], value)}
                    className="animate-rise cursor-pointer rounded-full border border-gold/35 bg-gold/[0.06] px-3.5 py-2 text-[12.5px] text-champagne transition hover:border-gold hover:bg-gold/15"
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!typing && done && (
            <div className="space-y-3">
              <Bot>
                {model
                  ? tpl(c.recommendation, { model: `${model.code} ${model.name}`, price: eur(model.basePrice), weeks })
                  : c.brokerageNote}
              </Bot>
              <div className="animate-rise rounded-2xl border border-gold/30 bg-gold/[0.05] p-4">
                <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.3em] text-gold uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  {c.summary}
                </div>
                <dl className="mt-3 space-y-1.5 text-[12.5px]">
                  {STEPS.map((k) => (
                    <div key={k} className="flex justify-between gap-3">
                      <dt className="text-alabaster/50">{c.waLabels[k]}</dt>
                      <dd className="text-end text-alabaster/90">{label(k, answers[k]!)}</dd>
                    </div>
                  ))}
                  {model && (
                    <div className="flex justify-between gap-3 border-t border-white/10 pt-1.5">
                      <dt className="text-alabaster/50">{c.waLabels.model}</dt>
                      <dd className="text-end font-semibold text-champagne">{model.code}</dd>
                    </div>
                  )}
                </dl>
                <form onSubmit={sendContact} className="mt-4 space-y-2 border-t border-white/10 pt-4">
                  <div className="text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">{c.contact.title}</div>
                  <p className="text-[11.5px] leading-relaxed text-alabaster/50">{c.contact.hint}</p>
                  {contactState === "sent" ? (
                    <p className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-2.5 text-[12.5px] text-emerald-200">{c.contact.thanks}</p>
                  ) : (
                    <>
                      <input
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder={c.contact.name}
                        autoComplete="name"
                        maxLength={200}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-[13px] text-alabaster outline-none placeholder:text-alabaster/35 focus:border-gold/60"
                      />
                      <input
                        value={contactReach}
                        onChange={(e) => {
                          setContactReach(e.target.value);
                          if (contactState === "missing" || contactState === "error") setContactState("idle");
                        }}
                        placeholder={c.contact.reach}
                        autoComplete="email"
                        maxLength={200}
                        dir="ltr"
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-[13px] text-alabaster outline-none placeholder:text-alabaster/35 focus:border-gold/60"
                      />
                      {contactState === "missing" && <p className="text-[11.5px] text-red-300">{c.contact.missing}</p>}
                      {contactState === "error" && <p className="text-[11.5px] text-red-300">{c.contact.failed}</p>}
                      <button
                        type="submit"
                        disabled={contactState === "sending"}
                        className="w-full cursor-pointer rounded-xl border border-gold/50 bg-gold/10 px-4 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-champagne uppercase transition hover:bg-gold/20 disabled:opacity-60"
                      >
                        {c.contact.send}
                      </button>
                    </>
                  )}
                </form>
                <div className="mt-4 flex flex-col gap-2">
                  <LinkButton href={contact.whatsapp(waMessage)} className="w-full px-4 py-3 text-[11px]">
                    <MessageCircle className="h-3.5 w-3.5" />
                    {c.send}
                  </LinkButton>
                  <LinkButton href={contact.telegram(waMessage)} variant="ghost" className="w-full px-4 py-3 text-[11px]">
                    <TelegramIcon className="h-3.5 w-3.5" />
                    {c.sendTelegram}
                  </LinkButton>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-white/5 px-5 py-3 text-center text-[10.5px] text-alabaster/35" dir="ltr">
          WhatsApp / Telegram · {contact.display}
        </div>
      </div>

      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={c.open}
        className="group fixed right-4 bottom-5 z-[96] flex cursor-pointer items-center gap-3 rounded-full border border-gold/40 bg-midnight/70 py-2 ps-2 pe-5 shadow-[0_20px_60px_-15px_rgba(212,175,55,0.5)] backdrop-blur-2xl transition-all duration-500 hover:border-gold sm:right-6"
      >
        <span className="relative grid h-11 w-11 place-items-center rounded-full bg-gold-gradient text-midnight">
          {!open && <span className="absolute inset-0 animate-pulse-ring rounded-full border border-gold" />}
          {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        </span>
        <span className="hidden text-start sm:block">
          <span className="block text-[12px] font-semibold tracking-[0.16em] text-champagne uppercase">{c.open}</span>
          <span className="block text-[10.5px] text-alabaster/50">{c.status}</span>
        </span>
      </button>
    </>
  );
}

function Bot({ children }: { children: ReactNode }) {
  return (
    <div className="flex animate-rise items-end gap-2">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold">
        <Sparkles className="h-3.5 w-3.5" />
      </span>
      <div className="max-w-[85%] rounded-2xl rounded-es-sm border border-white/10 bg-white/[0.04] px-4 py-2.5 text-[13.5px] leading-relaxed text-alabaster/85">
        {children}
      </div>
    </div>
  );
}

function User({ children }: { children: ReactNode }) {
  return (
    <div className="flex animate-rise justify-end">
      <div className="max-w-[80%] rounded-2xl rounded-ee-sm bg-gold-gradient px-4 py-2.5 text-[13px] font-medium text-midnight">
        {children}
      </div>
    </div>
  );
}

function Typing({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 ps-9" aria-label={label}>
      <div className="flex gap-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold" style={{ animationDelay: `${i * 140}ms` }} />
        ))}
      </div>
    </div>
  );
}
