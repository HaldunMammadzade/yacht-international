import { Emblem } from "@/components/ui";
import { cx } from "./ui";

/** The website's own emblem + wordmark, on the same midnight tone, so the admin feels like the same brand. */
export function AdminLogo({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const s = {
    sm: { box: "gap-2 px-2.5 py-1.5", emblem: "h-7 w-7", top: "text-[11px] tracking-[0.26em]", sub: "text-[6.5px] tracking-[0.46em]" },
    md: { box: "gap-3 px-3.5 py-2.5", emblem: "h-9 w-9", top: "text-[14px] tracking-[0.28em]", sub: "text-[8.5px] tracking-[0.5em]" },
    lg: { box: "gap-3.5 px-5 py-3.5", emblem: "h-12 w-12", top: "text-lg tracking-[0.3em]", sub: "text-[9.5px] tracking-[0.5em]" },
  }[size];
  return (
    <span dir="ltr" className={cx("inline-flex items-center rounded-2xl bg-[#040812] shadow-sm ring-1 ring-gold/25", s.box, className)}>
      <Emblem className={cx("shrink-0", s.emblem)} />
      <span className="flex flex-col items-start leading-none">
        <span className={cx("text-gold-gradient font-serif font-semibold", s.top)}>YACHT</span>
        <span className={cx("mt-1 font-serif text-alabaster/70", s.sub)}>INTERNATIONAL</span>
      </span>
    </span>
  );
}
