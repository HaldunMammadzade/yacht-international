import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminLogo } from "../_components/Logo";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AdminI18nProvider } from "../_i18n/provider";
import { getT } from "../_i18n/server";
import { LangSwitch } from "../_components/LangSwitch";
import { Notice } from "../_components/ui";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Anmelden" };

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LoginView />
    </Suspense>
  );
}

async function LoginView() {
  const { lang, t } = await getT();
  return (
    <AdminI18nProvider lang={lang}>
      <div className="relative grid min-h-screen place-items-center px-4 pt-20 pb-12">
        <div className="absolute top-4 right-4">
          <LangSwitch />
        </div>
        <div className="w-full max-w-[400px]">
          <div className="mb-8 flex flex-col items-center text-center">
            <AdminLogo size="lg" />
            <h1 className="mt-5 text-[24px] font-semibold tracking-tight text-slate-900">{t.login.title}</h1>
            <p className="mt-1.5 text-[14px] text-slate-500">{t.login.subtitle}</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.12)] sm:p-7">
            {isSupabaseConfigured ? (
              <LoginForm />
            ) : (
              <Notice title={t.gate.notConfiguredTitle}>{t.gate.notConfiguredText}</Notice>
            )}
          </div>
          <p className="mt-6 text-center text-[12.5px] text-slate-400">{t.login.restricted}</p>
        </div>
      </div>
    </AdminI18nProvider>
  );
}
