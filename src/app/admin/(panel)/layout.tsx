import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LogOut } from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import { signOut } from "../actions";
import { AdminI18nProvider } from "../_i18n/provider";
import { getT } from "../_i18n/server";
import { AdminNav } from "../_components/AdminNav";
import { ToastProvider } from "../_components/toast";
import { NotificationProvider } from "../_components/Notifications";
import { Button, Notice } from "../_components/ui";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="p-10"><PageSkeleton /></div>}>
      <LocalizedShell>{children}</LocalizedShell>
    </Suspense>
  );
}

/** Reads the admin language cookie (German by default) and provides it to the whole panel. */
async function LocalizedShell({ children }: { children: ReactNode }) {
  await connection();
  const { lang, t } = await getT();
  return (
    <AdminI18nProvider lang={lang}>
      <ToastProvider>
       <NotificationProvider>
        <div className="lg:flex">
          <AdminNav
            account={
              <Suspense fallback={<div className="h-10" />}>
                <Account />
              </Suspense>
            }
          />
          <main className="min-w-0 flex-1 px-4 pt-5 pb-28 sm:px-8 sm:pt-9 lg:px-12 lg:py-12">
            <div className="mx-auto max-w-6xl">
              <Suspense fallback={<PageSkeleton />}>
                <Gate t={t}>{children}</Gate>
              </Suspense>
            </div>
          </main>
        </div>
       </NotificationProvider>
      </ToastProvider>
    </AdminI18nProvider>
  );
}

async function Account() {
  const [session, { t }] = await Promise.all([getAdminSession(), getT()]);
  if (!session.configured || !session.user) return null;
  return (
    <form action={signOut} className="flex items-center justify-between gap-3">
      <div className="min-w-0 text-[12.5px] leading-tight">
        <div className="truncate font-medium text-slate-700">{session.user.email}</div>
        <div className="text-slate-400">{session.isAdmin ? t.nav.admin : t.nav.noAccess}</div>
      </div>
      <button
        type="submit"
        title={t.common.signOut}
        aria-label={t.common.signOut}
        className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </form>
  );
}

async function Gate({ children, t }: { children: ReactNode; t: Awaited<ReturnType<typeof getT>>["t"] }) {
  const session = await getAdminSession();
  if (!session.configured) {
    return <Notice title={t.gate.notConfiguredTitle}>{t.gate.notConfiguredText}</Notice>;
  }
  if (!session.user) redirect("/admin/login");
  if (!session.isAdmin) {
    return (
      <div className="mx-auto max-w-lg pt-16">
        <Notice tone="red" title={t.gate.notAdminTitle}>
          {t.gate.notAdminText(session.user.email ?? "")}
        </Notice>
        <form action={signOut} className="mt-4">
          <Button type="submit" variant="secondary">
            <LogOut className="h-4 w-4" /> {t.common.signOut}
          </Button>
        </form>
      </div>
    );
  }
  return children;
}

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true">
      <div className="h-8 w-64 rounded-lg bg-slate-200/70" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-slate-200/60" />
        ))}
      </div>
      <div className="h-80 rounded-2xl bg-slate-200/50" />
    </div>
  );
}
