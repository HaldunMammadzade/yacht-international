"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Menu, MessageCircle, X } from "lucide-react";
import { useContact } from "@/components/providers/CatalogProvider";
import { useLang } from "@/components/providers/LanguageProvider";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { Emblem, TelegramIcon, cx } from "@/components/ui";
import { LANGS } from "@/lib/data";
import { DICTS } from "@/lib/i18n";

export function LanguageToggle({ className, stretch = false }: { className?: string; stretch?: boolean }) {
  const { lang, setLang, t } = useLang();
  return (
    <div
      role="radiogroup"
      aria-label={t.nav.language}
      dir="ltr"
      className={cx(
        "relative flex items-center rounded-full border border-white/10 bg-white/[0.03] p-1",
        stretch && "w-full sm:w-auto",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute top-1 bottom-1 left-1 rounded-full bg-gold-gradient shadow-[0_4px_18px_-4px_rgba(212,175,55,0.6)] transition-transform duration-500 ease-luxe"
        style={{ width: `calc((100% - 8px) / ${LANGS.length})`, transform: `translateX(${LANGS.indexOf(lang) * 100}%)` }}
      />
      {LANGS.map((code) => (
        <button
          key={code}
          role="radio"
          aria-checked={lang === code}
          aria-label={DICTS[code].langName}
          title={DICTS[code].langName}
          onClick={() => setLang(code)}
          className={cx(
            "relative z-10 cursor-pointer rounded-full text-[11px] font-bold tracking-[0.12em] transition-colors duration-300",
            stretch ? "flex-1 py-2 sm:w-10 sm:flex-none sm:py-1.5" : "w-10 py-1.5",
            lang === code ? "text-midnight" : "text-alabaster/60 hover:text-champagne",
          )}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function LanguageMenu({ className }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cx("relative", className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.nav.language}: ${t.langName}`}
        className={cx(
          "flex h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[11px] font-bold tracking-[0.14em] transition-colors duration-300",
          open
            ? "border-gold/50 bg-gold/10 text-champagne"
            : "border-white/10 bg-white/[0.03] text-alabaster/80 hover:border-gold/40 hover:text-champagne",
        )}
      >
        <Globe className="h-3.5 w-3.5 text-champagne" strokeWidth={1.6} />
        <span dir="ltr">{lang.toUpperCase()}</span>
        <ChevronDown className={cx("h-3 w-3 opacity-60 transition-transform duration-500 ease-luxe", open && "rotate-180")} />
      </button>

      <div
        role="menu"
        aria-label={t.nav.language}
        inert={!open}
        className={cx(
          "absolute end-0 top-full mt-3 w-52 origin-top-right rounded-2xl border border-white/10 bg-midnight/95 p-1.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] transition-all duration-500 ease-luxe rtl:origin-top-left",
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-1 scale-95 opacity-0",
        )}
      >
        <p className="px-3.5 pt-2.5 pb-2 text-[9.5px] font-semibold tracking-[0.32em] text-gold/80 uppercase">{t.nav.language}</p>
        {LANGS.map((code) => {
          const active = lang === code;
          return (
            <button
              key={code}
              type="button"
              role="menuitemradio"
              aria-checked={active}
              onClick={() => {
                setLang(code);
                setOpen(false);
              }}
              className={cx(
                "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-start transition-colors duration-300",
                active ? "bg-gold/10 text-champagne" : "text-alabaster/75 hover:bg-white/[0.04] hover:text-champagne",
              )}
            >
              <span
                dir="ltr"
                className={cx("w-6 text-[10px] font-bold tracking-[0.14em]", active ? "text-gold" : "text-alabaster/40")}
              >
                {code.toUpperCase()}
              </span>
              <span className="flex-1 text-[14px] tracking-[0.02em]">
                <bdi lang={code}>{DICTS[code].langName}</bdi>
              </span>
              {active && <Check className="h-3.5 w-3.5 text-gold" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Navbar() {
  const { t } = useLang();
  const contact = useContact();
  const scrollTo = useScrollTo();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const links = [
    { id: "#fleet", label: t.nav.fleet },
    { id: "#configurator", label: t.nav.configurator },
    { id: "#comparison", label: t.nav.compare },
    { id: "#logistics", label: t.nav.logistics },
    { id: "#roi", label: t.nav.roi },
    { id: "#vault", label: t.nav.vault },
  ];

  const go = (id: string) => {
    setOpen(false);
    scrollTo(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[90] px-3 pt-3 sm:px-6 sm:pt-5">
      <div
        ref={progressRef}
        aria-hidden
        className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-gold-deep via-gold to-champagne rtl:origin-right"
      />
      <nav
        className={cx(
          "mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full border px-3 py-2.5 transition-all duration-700 ease-luxe sm:px-5",
          scrolled || open
            ? "border-white/10 bg-midnight/60 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
            : "border-white/[0.06] bg-white/[0.03] backdrop-blur-xl",
        )}
      >
        <button onClick={() => go("#top")} className="flex cursor-pointer items-center gap-3" aria-label="Yacht International">
          <Emblem className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
          <span className="flex flex-col items-start leading-none" dir="ltr">
            <span className="text-gold-gradient font-serif text-[13px] font-semibold tracking-[0.28em] sm:text-[15px]">YACHT</span>
            <span className="mt-1 font-serif text-[8.5px] tracking-[0.52em] text-alabaster/70 sm:text-[9.5px]">INTERNATIONAL</span>
          </span>
        </button>

        <ul className="hidden items-center gap-0.5 xl:flex">
          {links.map((l) => (
            <li key={l.id}>
              <button
                onClick={() => go(l.id)}
                className="relative cursor-pointer rounded-full px-2.5 py-2 text-[12.5px] font-medium tracking-[0.05em] whitespace-nowrap text-alabaster/70 transition-colors hover:text-champagne 2xl:px-3 2xl:tracking-[0.06em]"
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3 xl:gap-2 2xl:gap-3">
          <LanguageMenu className="hidden sm:block" />
          <a
            href={contact.whatsapp(t.concierge.waIntro)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full bg-gold-gradient px-5 py-2.5 text-[11.5px] font-bold tracking-[0.14em] whitespace-nowrap text-midnight uppercase shadow-[0_8px_30px_-10px_rgba(212,175,55,0.7)] transition-all duration-500 hover:bg-[position:100%_center] md:inline-flex xl:px-4 xl:tracking-[0.12em] 2xl:px-5 2xl:tracking-[0.14em]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {t.nav.consult}
          </a>
          <a
            href={contact.telegram(t.concierge.waIntro)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.footer.telegram}
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-gold/40 text-champagne transition hover:border-gold hover:bg-gold/10 md:inline-flex"
          >
            <TelegramIcon className="h-4 w-4" />
          </a>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={t.nav.menu}
            aria-expanded={open}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/10 text-champagne xl:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <div
        className={cx(
          "mx-auto mt-2 max-w-7xl overflow-hidden rounded-3xl border border-white/10 bg-midnight/85 backdrop-blur-2xl transition-all duration-700 ease-luxe xl:hidden",
          open ? "max-h-[620px] opacity-100" : "pointer-events-none max-h-0 opacity-0",
        )}
        inert={!open}
      >
        <ul className="flex flex-col p-4">
          {links.map((l) => (
            <li key={l.id}>
              <button
                onClick={() => go(l.id)}
                className="w-full cursor-pointer border-b border-white/5 px-3 py-4 text-start font-serif text-lg tracking-[0.08em] text-alabaster/85 hover:text-champagne"
              >
                {l.label}
              </button>
            </li>
          ))}
          <li className="flex flex-col gap-4 px-3 pt-5 pb-2 sm:flex-row sm:items-center sm:justify-between">
            <LanguageToggle stretch />
            <div className="flex items-center gap-2">
              <a
                href={contact.whatsapp(t.concierge.waIntro)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gold-gradient px-4 py-2.5 text-[11px] font-bold tracking-[0.12em] whitespace-nowrap text-midnight uppercase sm:flex-none"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t.nav.consult}
              </a>
              <a
                href={contact.telegram(t.concierge.waIntro)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.footer.telegram}
                className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-champagne"
              >
                <TelegramIcon className="h-4 w-4" />
              </a>
            </div>
          </li>
        </ul>
      </div>
    </header>
  );
}
