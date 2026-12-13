"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DICTS, type AdminLang, type Dict } from "./dict";

interface Ctx {
  lang: AdminLang;
  t: Dict;
  eur: (v: number) => string;
  dateTime: (iso: string) => string;
}

const I18nContext = createContext<Ctx | null>(null);

export function formatEur(v: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);
}

export function AdminI18nProvider({ lang, children }: { lang: AdminLang; children: ReactNode }) {
  const value = useMemo<Ctx>(() => {
    const t = DICTS[lang];
    const dt = new Intl.DateTimeFormat(t.locale, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    return { lang, t, eur: (v) => formatEur(v, t.locale), dateTime: (iso) => dt.format(new Date(iso)) };
  }, [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminI18nProvider");
  return ctx;
}
