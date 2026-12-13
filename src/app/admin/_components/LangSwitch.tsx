"use client";

import { useTransition } from "react";
import { setAdminLang } from "../actions";
import { useAdmin } from "../_i18n/provider";
import { ADMIN_LANGS } from "../_i18n/dict";
import { cx } from "./ui";

/** DE | EN toggle. Stores the choice in a cookie and re-renders the page. */
export function LangSwitch({ className }: { className?: string }) {
  const { lang, t } = useAdmin();
  const [pending, start] = useTransition();
  return (
    <div className={cx("inline-flex rounded-lg bg-slate-100 p-0.5", pending && "opacity-60", className)} role="group" aria-label={t.nav.language}>
      {ADMIN_LANGS.map((l) => (
        <button
          key={l}
          onClick={() => l !== lang && start(() => setAdminLang(l))}
          aria-pressed={lang === l}
          className={cx(
            "cursor-pointer rounded-md px-2.5 py-1 text-[12px] font-semibold uppercase transition",
            lang === l ? "bg-gold/15 text-champagne shadow-sm" : "text-slate-500 hover:text-slate-800",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
