"use client";

import { Fragment, useEffect, useId, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useLang } from "@/components/providers/LanguageProvider";

export const glass = "bg-white/[0.03] backdrop-blur-2xl border border-white/10";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function TelegramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M21.8 4.3c.4-.2.9 0 1 .5.5 1.8-1.3 10.4-1.8 12.6-.2 1-.8 1.3-1.4 1.3-.8 0-1.5-.5-2.3-1l-3.2-2.1c-1.5 1.4-2.8 2.6-3.5 2.6-.5 0-.8-.4-1-1.1l-.9-4.5L3 10.5c-1.1-.4-1.1-1.1.2-1.6L20.3 4c.5-.2 1-.1 1.5.3zM9.7 15.3l.6 3.4c.1.4.2.5.4.5.2 0 .5-.2 1-.7l2.1-2-2.6-1.7c-.6-.4-1.2.1-1.5 1.2z" />
    </svg>
  );
}

export function Emblem({ className = "h-9 w-9" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F3E5AB" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8A6D1D" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22.5" fill="none" stroke={`url(#g-${id})`} strokeWidth="1" />
      <circle cx="24" cy="24" r="19" fill="none" stroke={`url(#g-${id})`} strokeWidth="0.5" strokeDasharray="1 2.2" />
      <path d="M24 7.5 L26 22 L24 24 L22 22 Z" fill={`url(#g-${id})`} />
      <path d="M24 40.5 L22 26 L24 24 L26 26 Z" fill={`url(#g-${id})`} opacity="0.55" />
      <path d="M7.5 24 L22 22 L24 24 L22 26 Z" fill={`url(#g-${id})`} opacity="0.55" />
      <path d="M40.5 24 L26 26 L24 24 L26 22 Z" fill={`url(#g-${id})`} opacity="0.55" />
      <text
        x="24"
        y="27.6"
        textAnchor="middle"
        fontFamily="var(--font-cinzel), serif"
        fontSize="9.5"
        fontWeight="600"
        fill="#040812"
        stroke={`url(#g-${id})`}
        strokeWidth="2.6"
        paintOrder="stroke"
      >
        YI
      </text>
    </svg>
  );
}

type ButtonVariant = "gold" | "ghost" | "glass";

const BUTTON_BASE =
  "group inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-[13px] font-semibold tracking-[0.14em] uppercase transition-all duration-500 ease-luxe";
const OVERRIDABLE = [/^px-/, /^py-/, /^text-\[/, /^tracking-/];

/** Lets a caller's sizing utilities replace the button defaults instead of fighting them in the cascade. */
function buttonClass(variant: ButtonVariant, className?: string, extra?: string) {
  const custom = className?.split(/\s+/) ?? [];
  const base = BUTTON_BASE.split(" ").filter((token) => !OVERRIDABLE.some((group) => group.test(token) && custom.some((c) => group.test(c))));
  return cx(base.join(" "), extra, variants[variant], className);
}

const variants: Record<ButtonVariant, string> = {
  gold:
    "bg-gold-gradient text-midnight shadow-[0_10px_40px_-12px_rgba(212,175,55,0.65)] hover:bg-[position:100%_center] hover:shadow-[0_14px_50px_-10px_rgba(212,175,55,0.8)]",
  ghost: "border border-gold/40 text-champagne hover:border-gold hover:bg-gold/10",
  glass: `${glass} text-alabaster hover:border-gold/40 hover:bg-white/[0.06]`,
};

export function Button({
  variant = "gold",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      {...props}
      className={buttonClass(variant, className, "cursor-pointer disabled:cursor-not-allowed disabled:opacity-50")}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "gold",
  className,
  children,
  onClick,
}: {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClass(variant, className)}
    >
      {children}
    </a>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx("flex items-center gap-3 text-[11px] font-semibold tracking-[0.42em] text-gold uppercase", className)}>
      <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold rtl:bg-gradient-to-l" />
      {children}
    </div>
  );
}

/** Splits a phrase into masked words that rise into place when an ancestor becomes visible/active. */
export function SplitWords({
  text,
  className,
  baseDelay = 0,
}: {
  text: string;
  className?: string;
  baseDelay?: number;
}) {
  return text.split(" ").map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      <span className="w">
        <span className={className} style={{ "--i": i, "--d": `${baseDelay}ms` } as CSSProperties}>
          {word}
        </span>
      </span>{" "}
    </Fragment>
  ));
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "start";
}) {
  const centered = align === "center";
  return (
    <div data-reveal="words" className={cx("max-w-3xl", centered ? "mx-auto text-center" : "")}>
      <Eyebrow className={cx("fx", centered ? "justify-center" : "")}>{eyebrow}</Eyebrow>
      <h2 className="mt-5 font-serif text-[clamp(1.65rem,4.6vw,3rem)] leading-[1.18] font-medium tracking-[0.04em] text-alabaster">
        <SplitWords text={title} baseDelay={80} />
      </h2>
      {subtitle && (
        <p
          className="fx mt-5 text-[15px] leading-relaxed font-light text-alabaster/60 sm:text-lg"
          style={{ "--d": "380ms" } as CSSProperties}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  size = "lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "md" | "lg" | "xl";
}) {
  const lenisRef = useLenis();
  const { t, dir } = useLang();
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const lenis = lenisRef.current;
    lenis?.stop();
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = previous;
      lenis?.start();
    };
  }, [open, onClose, lenisRef]);

  if (!open) return null;

  const widths = { md: "max-w-lg", lg: "max-w-3xl", xl: "max-w-5xl" };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      dir={dir}
    >
      <div className="no-print absolute inset-0 animate-fade-in bg-midnight/80 backdrop-blur-md" onClick={onClose} />
      <div
        data-lenis-prevent
        className={cx(
          "relative max-h-[94svh] w-full animate-modal-in overflow-y-auto overscroll-contain rounded-t-3xl border border-white/10 bg-obsidian/95 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] sm:rounded-3xl",
          widths[size],
        )}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
        <div className="no-print sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/5 bg-obsidian/90 px-6 py-4 backdrop-blur-xl sm:px-8">
          <h3 id={titleId} className="font-serif text-lg tracking-[0.08em] text-champagne">
            {title}
          </h3>
          <button
            onClick={onClose}
            aria-label={t.common.close}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/10 text-alabaster/70 transition hover:border-gold/50 hover:text-champagne"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[11px] font-semibold tracking-[0.24em] text-alabaster/50 uppercase">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-[15px] text-alabaster placeholder:text-alabaster/25 outline-none transition focus:border-gold/60 focus:bg-white/[0.05] focus:ring-4 focus:ring-gold/10";

export function rangeStyle(value: number, min: number, max: number): CSSProperties {
  return { "--fill": `${((value - min) / (max - min)) * 100}%` } as CSSProperties;
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}
