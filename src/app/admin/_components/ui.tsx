import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/** Server-side currency formatting (client components use `useAdmin().eur`). */
export const formatEurLocale = (v: number, locale: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-[26px] leading-tight font-medium tracking-[0.04em] text-slate-900">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-slate-500">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Card({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return <div id={id} className={cx("rounded-2xl border border-white/[0.07] bg-card shadow-[0_20px_50px_-30px_rgba(0,0,0,0.8)]", className)}>{children}</div>;
}

export function CardHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
      <div>
        <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
        {description && <p className="mt-0.5 text-[13px] text-slate-500">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

type Tone = "slate" | "blue" | "green" | "amber" | "red";
const tones: Record<Tone, string> = {
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  red: "bg-red-50 text-red-700 ring-red-200",
};

export function Badge({ tone = "slate", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium ring-1 ring-inset", tones[tone])}>{children}</span>;
}

type Variant = "primary" | "secondary" | "ghost" | "danger";
const variants: Record<Variant, string> = {
  primary: "bg-gold-gradient font-semibold text-midnight shadow-[0_8px_24px_-10px_rgba(212,175,55,0.55)] hover:brightness-105",
  secondary: "bg-card text-slate-700 ring-1 ring-inset ring-white/10 hover:bg-white/5",
  ghost: "text-slate-600 hover:bg-slate-100",
  danger: "bg-card text-red-600 ring-1 ring-inset ring-red-200 hover:bg-red-50",
};

export function buttonClass(variant: Variant = "secondary", extra?: string) {
  return cx(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg max-sm:min-h-11 px-3.5 py-2 text-[13.5px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    extra,
  );
}

export function Button({ variant = "secondary", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" {...props} className={buttonClass(variant, className)} />;
}

export const inputClass =
  "w-full rounded-lg border border-slate-200 bg-card px-3.5 py-3 text-base sm:px-3 sm:py-2 sm:text-[14px] text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-gold/70 focus:ring-4 focus:ring-gold/10 disabled:bg-slate-50 disabled:text-slate-500";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(inputClass, className)} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cx(inputClass, "cursor-pointer pr-8", className)} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(inputClass, "min-h-28 resize-y leading-relaxed", className)} />;
}

export function Field({ label, hint, children, className, right }: { label: string; hint?: string; children: ReactNode; className?: string; right?: ReactNode }) {
  const title = <span className="block text-[14px] font-medium text-slate-800 sm:text-[13px] sm:text-slate-700">{label}</span>;
  const note = hint && <span className="mt-1.5 block text-[12px] leading-snug text-slate-500">{hint}</span>;
  // With extra controls next to the label we cannot wrap everything in a <label>.
  if (right) {
    return (
      <div className={cx("block", className)}>
        <div className="mb-1.5 flex items-center justify-between gap-3">
          {title}
          {right}
        </div>
        {children}
        {note}
      </div>
    );
  }
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block">{title}</span>
      {children}
      {note}
    </label>
  );
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text?: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-500">{icon}</div>
      <div className="mt-4 text-[15px] font-medium text-slate-900">{title}</div>
      {text && <p className="mt-1 max-w-sm text-[13.5px] text-slate-500">{text}</p>}
    </div>
  );
}

export function Notice({ tone = "amber", title, children }: { tone?: "amber" | "red" | "blue"; title: string; children?: ReactNode }) {
  const palette = {
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    red: "border-red-200 bg-red-50 text-red-900",
    blue: "border-blue-200 bg-blue-50 text-blue-900",
  };
  return (
    <div className={cx("rounded-xl border px-4 py-3.5 text-[13.5px] leading-relaxed", palette[tone])}>
      <div className="font-semibold">{title}</div>
      {children && <div className="mt-1 opacity-90">{children}</div>}
    </div>
  );
}
