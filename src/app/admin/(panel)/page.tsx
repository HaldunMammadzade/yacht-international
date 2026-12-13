import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Anchor, ArrowRight, CheckCircle2, ImageOff, Inbox, MessageCircle, TrendingUp } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import type { InquiryRow } from "@/lib/types";
import { getT } from "../_i18n/server";
import { InquiriesTable } from "../_components/InquiriesTable";
import { Card, Notice, PageHeader, cx, formatEurLocale } from "../_components/ui";

export const metadata: Metadata = { title: "Übersicht" };

export default async function OverviewPage() {
  const [{ supabase }, { t }] = await Promise.all([requireAdmin(), getT()]);
  const [vessels, inquiries] = await Promise.all([
    supabase.from("yachts").select("id, images").eq("status", "active"),
    supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(300),
  ]);

  const failure = vessels.error ?? inquiries.error;
  if (failure) {
    return (
      <>
        <PageHeader title={t.overview.title} />
        <Notice tone="red" title={t.common.loadError}>
          {failure.message}. {t.common.runSchema}
        </Notice>
      </>
    );
  }

  const rows = (inquiries.data ?? []) as InquiryRow[];
  const active = (vessels.data ?? []) as { id: string; images: string[] | null }[];
  const valued = rows.map((r) => Number(r.estimated_total)).filter((n) => n > 0);
  const average = valued.length ? valued.reduce((a, b) => a + b, 0) / valued.length : 0;
  const fresh = rows.filter((r) => r.status === "new").length;
  const withoutPhoto = active.filter((y) => !y.images?.length).length;

  const todos: { icon: ReactNode; text: string; href: string; tone: "blue" | "amber" }[] = [];
  if (fresh > 0) todos.push({ icon: <MessageCircle className="h-4 w-4" />, text: t.overview.todoNew(fresh), href: "#inquiries", tone: "blue" });
  if (active.length === 0) todos.push({ icon: <Anchor className="h-4 w-4" />, text: t.overview.todoNoActive, href: "/admin/yachts", tone: "amber" });
  if (withoutPhoto > 0) todos.push({ icon: <ImageOff className="h-4 w-4" />, text: t.overview.todoNoPhoto(withoutPhoto), href: "/admin/yachts", tone: "amber" });

  return (
    <>
      <PageHeader title={t.overview.title} description={t.overview.description} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi icon={<Anchor className="h-[18px] w-[18px]" />} label={t.overview.kpiVessels} value={String(active.length)} note={t.overview.kpiVesselsNote} />
        <Kpi icon={<Inbox className="h-[18px] w-[18px]" />} label={t.overview.kpiNew} value={String(fresh)} note={t.overview.kpiNewNote(rows.length)} highlight={fresh > 0} />
        <Kpi icon={<TrendingUp className="h-[18px] w-[18px]" />} label={t.overview.kpiAvg} value={average ? formatEurLocale(average, t.locale) : t.common.dash} note={t.overview.kpiAvgNote} />
      </div>

      <Card className="mt-6 p-5 sm:p-6">
        <h2 className="text-[15px] font-semibold text-slate-900">{t.overview.todoTitle}</h2>
        {todos.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 text-[14px] text-slate-600">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {t.overview.todoAllDone}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {todos.map((todo) => (
              <li key={todo.text}>
                <Link href={todo.href} className="group flex items-center gap-3 py-3 text-[14px] text-slate-700 transition hover:text-slate-900">
                  <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-lg", todo.tone === "blue" ? "bg-blue-50 text-blue-300" : "bg-amber-50 text-amber-600")}>{todo.icon}</span>
                  <span className="flex-1">{todo.text}</span>
                  <span className="flex items-center gap-1 text-[13px] font-medium text-slate-400 group-hover:text-slate-700">
                    {t.overview.todoOpen} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card id="inquiries" className="mt-6 scroll-mt-6 overflow-hidden">
        <InquiriesTable rows={rows} />
      </Card>

      <div className="mt-10">
        <h2 className="text-[13px] font-semibold tracking-wide text-slate-400 uppercase">{t.overview.guideTitle}</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {t.overview.guide.map((g, i) => (
            <div key={g.title} className="rounded-2xl border border-slate-200/70 bg-card/60 p-5">
              <div className="grid h-7 w-7 place-items-center rounded-full bg-gold text-[13px] font-semibold text-midnight">{i + 1}</div>
              <div className="mt-3 text-[14.5px] font-semibold text-slate-900">{g.title}</div>
              <p className="mt-1 text-[13.5px] leading-relaxed text-slate-500">{g.text}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Kpi({ icon, label, value, note, highlight }: { icon: ReactNode; label: string; value: string; note: string; highlight?: boolean }) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-slate-500">{label}</span>
        <span className={highlight ? "grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-300" : "grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500"}>{icon}</span>
      </div>
      <div className="mt-3 text-[32px] leading-none font-semibold tracking-tight text-slate-900 tabular-nums">{value}</div>
      <div className="mt-2 text-[12.5px] text-slate-400">{note}</div>
    </Card>
  );
}
