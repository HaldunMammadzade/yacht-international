"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LayoutDashboard, Settings2, Ship, Tags } from "lucide-react";
import { useAdmin } from "../_i18n/provider";
import { AdminLogo } from "./Logo";
import { NotifyToggle } from "./Notifications";
import { LangSwitch } from "./LangSwitch";
import { cx } from "./ui";

const ICONS: { href: string; icon: typeof Ship; exact?: boolean; key: "overview" | "fleet" | "pricing" | "market" }[] = [
  { href: "/admin", icon: LayoutDashboard, exact: true, key: "overview" },
  { href: "/admin/yachts", icon: Ship, key: "fleet" },
  { href: "/admin/pricing", icon: Tags, key: "pricing" },
  { href: "/admin/settings", icon: Settings2, key: "market" },
];

export function AdminNav({ account }: { account: ReactNode }) {
  const pathname = usePathname();
  const { t } = useAdmin();
  const ITEMS = ICONS.map((i) => ({ ...i, label: t.nav[i.key], short: t.nav[`${i.key}Short` as "overviewShort"] }));
  const active = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      {/* Desktop / large tablet sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-white/[0.07] bg-obsidian lg:flex">
        <div className="px-4 pt-6 pb-5">
          <AdminLogo className="w-full" />
          <div className="mt-2 text-center text-[12px] text-slate-500">{t.nav.subtitle}</div>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {ITEMS.map(({ href, label, icon: Icon, exact }) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href, exact) ? "page" : undefined}
              className={cx(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium transition",
                active(href, exact) ? "bg-gold/10 text-champagne ring-1 ring-gold/20" : "text-slate-500 hover:bg-white/5 hover:text-slate-900",
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="space-y-3 border-t border-slate-100 p-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <ExternalLink className="h-4 w-4" /> {t.nav.viewSite}
          </Link>
          <NotifyToggle wide />
          <LangSwitch />
          {account}
        </div>
      </aside>

      {/* Tablet / mobile top bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-obsidian/90 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <AdminLogo size="sm" />
          <div className="flex items-center gap-2">
            <NotifyToggle />
            <LangSwitch />
            <div className="max-w-40">{account}</div>
          </div>
        </div>

      </header>
      {/* Phone / tablet bottom tab bar (thumb-friendly) */}
      <nav
        aria-label="Admin"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-white/[0.07] bg-obsidian/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {ITEMS.map(({ href, short, icon: Icon, exact }) => (
          <Link
            key={href}
            href={href}
            aria-current={active(href, exact) ? "page" : undefined}
            className={cx(
              "flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition",
              active(href, exact) ? "text-champagne" : "text-slate-400 active:text-slate-700",
            )}
          >
            <span className={cx("grid h-7 w-12 place-items-center rounded-full transition", active(href, exact) && "bg-gold text-midnight")}>
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <span className="max-w-full truncate">{short}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
