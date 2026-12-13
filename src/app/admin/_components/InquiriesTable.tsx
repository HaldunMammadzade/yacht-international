"use client";

import { Fragment, useState, useTransition } from "react";
import { ChevronDown, Download, Inbox, MessageCircle, Search, Trash2 } from "lucide-react";
import type { InquiryRow, InquiryStatus } from "@/lib/types";
import { deleteInquiry, setInquiryStatus } from "../actions";
import { useAdmin } from "../_i18n/provider";
import { useToast } from "./toast";
import { Badge, Button, EmptyState, Input, cx } from "./ui";

type Filter = InquiryStatus | "all";

/** wa.me wants digits only, international format, no leading 00. */
function whatsappUrl(row: InquiryRow, greeting: (first: string, yacht: string) => string) {
  const digits = row.phone_whatsapp.replace(/\D/g, "").replace(/^00/, "");
  if (digits.length < 7) return null;
  const first = row.client_name.trim().split(/\s+/)[0] ?? "";
  return `https://wa.me/${digits}?text=${encodeURIComponent(greeting(first, row.selected_yacht))}`;
}

const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export function InquiriesTable({ rows: serverRows }: { rows: InquiryRow[] }) {
  const { t, eur, dateTime } = useAdmin();
  const q = t.inquiries;
  const toast = useToast();
  const [, startTransition] = useTransition();
  const [rows, setRows] = useState(serverRows);
  const [seen, setSeen] = useState(serverRows);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  // Re-sync when the server sends fresh data (e.g. after a refresh).
  if (serverRows !== seen) {
    setSeen(serverRows);
    setRows(serverRows);
  }

  const STATUSES: { value: InquiryStatus; label: string }[] = [
    { value: "new", label: q.statusNew },
    { value: "contacted", label: q.statusContacted },
    { value: "closed", label: q.statusClosed },
  ];
  const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: q.filterAll },
    { value: "new", label: q.filterNew },
    { value: "contacted", label: q.filterContacted },
    { value: "closed", label: q.filterClosed },
  ];

  const needle = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      (filter === "all" || r.status === filter) &&
      (!needle || [r.client_name, r.email, r.selected_yacht, r.phone_whatsapp].some((v) => v.toLowerCase().includes(needle))),
  );
  const count = (f: Filter) => (f === "all" ? rows.length : rows.filter((r) => r.status === f).length);

  const label = (key: string) => q.detailLabels[key] ?? key.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  const describe = (summary: Record<string, unknown>): [string, string][] =>
    Object.entries(summary ?? {}).map(([key, value]) => {
      if (value && typeof value === "object") {
        return [label(key), Object.entries(value as Record<string, unknown>).map(([k, v]) => `${label(k)}: ${String(v)}`).join(" · ")];
      }
      return [label(key), typeof value === "number" && value > 999 ? eur(value) : String(value)];
    });

  const changeStatus = (id: string, status: InquiryStatus) => {
    const previous = rows;
    setRows((list) => list.map((r) => (r.id === id ? { ...r, status } : r)));
    startTransition(async () => {
      const res = await setInquiryStatus(id, status);
      if (!res.ok) {
        setRows(previous);
        toast.error(res.error);
      }
    });
  };

  const remove = (row: InquiryRow) => {
    if (!window.confirm(q.deleteConfirm(row.client_name || q.anonymous))) return;
    const previous = rows;
    setRows((list) => list.filter((r) => r.id !== row.id));
    startTransition(async () => {
      const res = await deleteInquiry(row.id);
      if (!res.ok) {
        setRows(previous);
        toast.error(res.error);
      } else toast.success(q.deleted);
    });
  };

  const exportCsv = () => {
    const head = [q.colClient, "E-Mail", "WhatsApp", q.colYacht, q.colTotal, q.colStatus, "Quelle / Source", "Datum / Date"];
    const lines = visible.map((r) =>
      [r.client_name, r.email, r.phone_whatsapp, r.selected_yacht, Number(r.estimated_total), r.status, r.source, r.created_at].map(csvCell).join(";"),
    );
    const blob = new Blob(["\uFEFF" + [head.map(csvCell).join(";"), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `anfragen-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const statusToggle = (row: InquiryRow) => (
    <div className="inline-flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label={q.statusHint}>
                          {STATUSES.map((s) => (
                            <button
                              key={s.value}
                              onClick={() => row.status !== s.value && changeStatus(row.id, s.value)}
                              aria-pressed={row.status === s.value}
                              className={cx(
                                "cursor-pointer rounded-md px-2.5 py-1 text-[12.5px] font-medium transition",
                                row.status === s.value
                                  ? s.value === "new"
                                    ? "bg-blue-600 text-white shadow-sm"
                                    : s.value === "contacted"
                                      ? "bg-amber-500 text-white shadow-sm"
                                      : "bg-[#3a4763] text-white shadow-sm"
                                  : "text-slate-500 hover:text-slate-800",
                              )}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
  );

  const replyActions = (row: InquiryRow) => {
    const wa = whatsappUrl(row, q.greeting);
    return (
      <div className="flex items-center justify-end gap-1.5 max-md:justify-between">
                          {wa ? (
                            <a
                              href={wa}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => row.status === "new" && changeStatus(row.id, "contacted")}
                              className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-3 py-2 max-md:min-h-11 max-md:flex-1 max-md:justify-center text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition hover:brightness-95"
                            >
                              <MessageCircle className="h-4 w-4" /> {q.reply}
                            </a>
                          ) : (
                            <Badge>{q.noPhone}</Badge>
                          )}
                          <Button variant="ghost" onClick={() => remove(row)} aria-label={q.deleteTitle} title={q.deleteTitle} className="px-2 text-slate-400 hover:text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
    );
  };

  const detailsBlock = (row: InquiryRow) => {
    const details = describe(row.configuration_summary);
    return (
      <>
        {details.length === 0 ? (
                            <p className="text-[13px] text-slate-500">{q.noDetails}</p>
                          ) : (
                            <dl className="grid gap-x-8 gap-y-2 text-[13px] sm:grid-cols-2">
                              {details.map(([k, v]) => (
                                <div key={k} className="flex gap-3">
                                  <dt className="w-32 shrink-0 text-slate-400">{k}</dt>
                                  <dd className="min-w-0 break-words text-slate-700">{v}</dd>
                                </div>
                              ))}
                            </dl>
                          )}
                          {row.email && row.phone_whatsapp && (
                            <p className="mt-3 text-[12.5px] text-slate-400">
                              {row.email} · {row.phone_whatsapp}
                            </p>
                          )}
      </>
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <h2 className="text-[15px] font-semibold text-slate-900">{q.title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={q.searchPlaceholder} aria-label={t.common.search} className="!w-56 !py-1.5 pl-8" />
          </div>
          <Button onClick={exportCsv} disabled={visible.length === 0} className="!py-1.5">
            <Download className="h-4 w-4" /> <span className="hidden sm:inline">{q.exportCsv}</span>
          </Button>
        </div>
      </div>
      <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-5 py-2.5 sm:px-6" role="tablist" aria-label={q.title}>
        {FILTERS.map((f) => (
          <button
            key={f.value}
            role="tab"
            aria-selected={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={cx(
              "shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-[13px] font-medium transition",
              filter === f.value ? "bg-gold text-midnight" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800",
            )}
          >
            {f.label} <span className={cx("ml-0.5 tabular-nums", filter === f.value ? "text-midnight/60" : "text-slate-400")}>{count(f.value)}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-5 w-5" />}
          title={rows.length === 0 ? q.emptyNone : q.emptyView}
          text={rows.length === 0 ? q.emptyNoneText : undefined}
        />
      ) : (
        <>
        <ul className="divide-y divide-slate-100 md:hidden">
          {visible.map((row) => {
            const expanded = open === row.id;
            return (
              <li key={row.id} className={cx("space-y-3 px-4 py-4", row.status === "new" && "bg-blue-50/40")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-semibold text-slate-900">{row.client_name || q.anonymous}</div>
                    <div className="truncate text-[13px] text-slate-500">{row.email || row.phone_whatsapp || q.noContact}</div>
                    <div className="mt-0.5 text-[12px] text-slate-400">
                      {dateTime(row.created_at)} · {row.source === "concierge" ? q.concierge : q.configurator}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-[15px] font-semibold text-slate-900 tabular-nums">{Number(row.estimated_total) > 0 ? eur(Number(row.estimated_total)) : t.common.dash}</div>
                    <div className="max-w-32 truncate text-[12.5px] text-slate-500">{row.selected_yacht || t.common.dash}</div>
                  </div>
                </div>
                <div className="overflow-x-auto">{statusToggle(row)}</div>
                {replyActions(row)}
                <button
                  onClick={() => setOpen(expanded ? null : row.id)}
                  aria-expanded={expanded}
                  className="flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-slate-50 text-[13px] font-medium text-slate-600"
                >
                  {q.expand} <ChevronDown className={cx("h-4 w-4 transition", expanded && "rotate-180")} />
                </button>
                {expanded && <div className="rounded-lg bg-slate-50 p-3">{detailsBlock(row)}</div>}
              </li>
            );
          })}
        </ul>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[860px] text-left text-[14px]">
            <thead>
              <tr className="border-b border-slate-100 text-[12px] font-medium tracking-wide text-slate-400 uppercase">
                <th className="px-5 py-3 font-medium sm:px-6">{q.colClient}</th>
                <th className="px-3 py-3 font-medium">{q.colYacht}</th>
                <th className="px-3 py-3 text-right font-medium">{q.colTotal}</th>
                <th className="px-3 py-3 font-medium">{q.colStatus}</th>
                <th className="px-5 py-3 text-right font-medium sm:px-6">{q.colReply}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((row) => {
                const expanded = open === row.id;
                return (
                  <Fragment key={row.id}>
                    <tr className={cx("align-middle transition hover:bg-slate-50/70", row.status === "new" && "bg-blue-50/30")}>
                      <td className="px-5 py-3.5 sm:px-6">
                        <div className="flex items-start gap-2.5">
                          <button
                            onClick={() => setOpen(expanded ? null : row.id)}
                            aria-expanded={expanded}
                            aria-label={q.expand}
                            title={q.expand}
                            className="mt-0.5 grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          >
                            <ChevronDown className={cx("h-4 w-4 transition", expanded && "rotate-180")} />
                          </button>
                          <div className="min-w-0">
                            <div className="truncate font-medium text-slate-900">{row.client_name || q.anonymous}</div>
                            <div className="truncate text-[12.5px] text-slate-500">{row.email || row.phone_whatsapp || q.noContact}</div>
                            <div className="mt-0.5 text-[12px] text-slate-400">
                              {dateTime(row.created_at)} · {row.source === "concierge" ? q.concierge : q.configurator}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-slate-700">{row.selected_yacht || t.common.dash}</td>
                      <td className="px-3 py-3.5 text-right font-medium text-slate-900 tabular-nums">{Number(row.estimated_total) > 0 ? eur(Number(row.estimated_total)) : t.common.dash}</td>
                      <td className="px-3 py-3.5">
                        {statusToggle(row)}
                      </td>
                      <td className="px-5 py-3.5 sm:px-6">
                        {replyActions(row)}
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="bg-slate-50/80">
                        <td colSpan={5} className="px-5 py-4 sm:px-6 sm:pl-[3.75rem]">
                          {detailsBlock(row)}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}
