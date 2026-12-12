"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { LANGS, formatEUR, formatNumber, formatPercent, type Lang } from "@/lib/data";
import { DICTS, type Dict } from "@/lib/i18n";

const STORAGE_KEY = "yi-lang";
const listeners = new Set<() => void>();
let current: Lang = "en";
let hydratedFromStorage = false;

function isLang(value: unknown): value is Lang {
  return LANGS.includes(value as Lang);
}

function getSnapshot(): Lang {
  if (!hydratedFromStorage) {
    hydratedFromStorage = true;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (isLang(stored)) current = stored;
    } catch {}
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setLang(lang: Lang) {
  current = lang;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {}
  listeners.forEach((l) => l());
}

interface LanguageContextValue {
  lang: Lang;
  t: Dict;
  dir: "ltr" | "rtl";
  setLang: (lang: Lang) => void;
  eur: (value: number) => string;
  num: (value: number, digits?: number) => string;
  pct: (value: number, digits?: number) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, () => "en" as Lang);
  const t = DICTS[lang];

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = t.dir;
    window.dispatchEvent(new Event("yi:layout"));
  }, [lang, t.dir]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      t,
      dir: t.dir,
      setLang,
      eur: (v) => formatEUR(v, lang),
      num: (v, d) => formatNumber(v, lang, d),
      pct: (v, d) => formatPercent(v, lang, d),
    }),
    [lang, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
