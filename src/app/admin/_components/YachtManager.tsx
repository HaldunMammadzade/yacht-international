"use client";

import { useState, useTransition } from "react";
import { Languages, Loader2, Pencil, Plus, Ship, Star, Trash2 } from "lucide-react";
import type { YachtRow, YachtStatus } from "@/lib/types";
import { deleteYacht, setYachtPrice, setYachtStatus, translateMissing } from "../actions";
import { useToast } from "./toast";
import { YachtEditor } from "./YachtEditor";
import { useAdmin } from "../_i18n/provider";
import { Badge, Button, Card, EmptyState, PageHeader, cx } from "./ui";

const STATUS_STYLE: Record<YachtStatus, string> = {
  active: "bg-emerald-600 text-white shadow-sm",
  sold: "bg-[#3a4763] text-white shadow-sm",
  off_market: "bg-amber-500 text-white shadow-sm",
};

export function YachtManager({ yachts: serverYachts }: { yachts: YachtRow[] }) {
  const { t } = useAdmin();
  const y8 = t.yachts;
  const toast = useToast();
  const [, startTransition] = useTransition();
  const [yachts, setYachts] = useState(serverYachts);
  const [seen, setSeen] = useState(serverYachts);
  const [translating, setTranslating] = useState(false);
  const [editing, setEditing] = useState<YachtRow | "new" | null>(null);

  if (serverYachts !== seen) {
    setSeen(serverYachts);
    setYachts(serverYachts);
  }

  const STATUSES: { value: YachtStatus; label: string; hint: string }[] = [
    { value: "active", label: y8.statusActive, hint: y8.statusActiveHint },
    { value: "sold", label: y8.statusSold, hint: y8.statusSoldHint },
    { value: "off_market", label: y8.statusOff, hint: y8.statusOffHint },
  ];

  const changeStatus = (id: string, status: YachtStatus) => {
    const previous = yachts;
    setYachts((l) => l.map((y) => (y.id === id ? { ...y, status } : y)));
    startTransition(async () => {
      const res = await setYachtStatus(id, status);
      if (!res.ok) {
        setYachts(previous);
        toast.error(res.error);
      } else toast.success(y8.marked(STATUSES.find((s) => s.value === status)!.label));
    });
  };

  const changePrice = (id: string, price: number) => {
    const previous = yachts;
    setYachts((l) => l.map((y) => (y.id === id ? { ...y, base_price: price } : y)));
    startTransition(async () => {
      const res = await setYachtPrice(id, price);
      if (!res.ok) {
        setYachts(previous);
        toast.error(res.error);
      } else toast.success(y8.priceUpdated);
    });
  };

  const fillTranslations = async () => {
    setTranslating(true);
    const res = await translateMissing();
    setTranslating(false);
    if (!res.ok) return toast.error(res.error);
    if (res.warning) toast.error(res.warning);
    else toast.success(y8.translateMissingDone(res.data?.filled ?? 0));
  };

  const remove = (y: YachtRow) => {
    if (!window.confirm(y8.deleteConfirm(y.name))) return;
    const previous = yachts;
    setYachts((l) => l.filter((x) => x.id !== y.id));
    startTransition(async () => {
      const res = await deleteYacht(y.id);
      if (!res.ok) {
        setYachts(previous);
        toast.error(res.error);
      } else toast.success(y8.deleted(y.name));
    });
  };

  return (
    <>
      <PageHeader
        title={y8.title}
        description={y8.description}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button onClick={fillTranslations} disabled={translating}>
              {translating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
              {translating ? y8.translateMissingBusy : y8.translateMissing}
            </Button>
            <Button variant="primary" onClick={() => setEditing("new")}>
              <Plus className="h-4 w-4" /> {y8.add}
            </Button>
          </div>
        }
      />

      {yachts.length === 0 ? (
        <Card>
          <EmptyState icon={<Ship className="h-5 w-5" />} title={y8.emptyTitle} text={y8.emptyText} />
        </Card>
      ) : (
        <div className="space-y-3">
          {yachts.map((y) => (
            <Card key={y.id} className={cx("flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5", y.status !== "active" && "bg-slate-50/60")}>
              <button onClick={() => setEditing(y)} className="group relative h-24 w-full shrink-0 cursor-pointer overflow-hidden rounded-xl bg-slate-100 sm:h-20 sm:w-32" aria-label={y8.editAria(y.name)}>
                {y.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={y.images[0]} alt="" className={cx("h-full w-full object-cover transition group-hover:scale-105", y.status !== "active" && "grayscale")} />
                ) : (
                  <span className="grid h-full w-full place-items-center text-slate-300">
                    <Ship className="h-7 w-7" />
                  </span>
                )}
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-[15.5px] font-semibold text-slate-900">{y.name}</h3>
                  {y.is_featured && (
                    <Badge tone="amber">
                      <Star className="h-3 w-3 fill-current" /> {y8.featured}
                    </Badge>
                  )}
                </div>
                <div className="mt-1 text-[13px] text-slate-500">
                  {String(y.specs?.code ?? y.slug.toUpperCase())} · {Number(y.length_meters)} m · CE {y.ce_category} · {y8.photos(y.images?.length ?? 0)}
                </div>
                <div className="mt-3 inline-flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label={y8.statusOf(y.name)}>
                  {STATUSES.map((s) => (
                    <button
                      key={s.value}
                      title={s.hint}
                      onClick={() => y.status !== s.value && changeStatus(y.id, s.value)}
                      aria-pressed={y.status === s.value}
                      className={cx(
                        "cursor-pointer rounded-md px-3 py-1 text-[12.5px] font-medium transition",
                        y.status === s.value ? STATUS_STYLE[s.value] : "text-slate-500 hover:text-slate-800",
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <PriceEditor value={Number(y.base_price)} onCommit={(v) => changePrice(y.id, v)} />
                <div className="flex gap-1.5">
                  <Button onClick={() => setEditing(y)}>
                    <Pencil className="h-4 w-4" /> {t.common.edit}
                  </Button>
                  <Button variant="ghost" onClick={() => remove(y)} aria-label={y8.deleteAria(y.name)} title={t.common.delete} className="px-2.5 text-slate-400 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {editing && <YachtEditor key={editing === "new" ? "new" : editing.id} yacht={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

/** Click-to-edit price. Saves on Enter / blur. */
function PriceEditor({ value, onCommit }: { value: number; onCommit: (v: number) => void }) {
  const { t, eur } = useAdmin();
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(/[^\d.]/g, ""));
    setDraft(null);
    if (Number.isFinite(n) && n >= 0 && n !== value) onCommit(n);
  };

  return (
    <div className="text-right">
      <div className="text-[11.5px] font-medium tracking-wide text-slate-400 uppercase">{t.yachts.basePrice}</div>
      {draft === null ? (
        <button
          onClick={() => setDraft(String(value))}
          title={t.yachts.clickToEdit}
          className="cursor-text rounded-md px-1.5 py-0.5 text-[17px] font-semibold text-slate-900 tabular-nums transition hover:bg-slate-100"
        >
          {eur(value)}
        </button>
      ) : (
        <input
          autoFocus
          inputMode="numeric"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") setDraft(null);
          }}
          className="w-32 rounded-md border border-blue-500 px-2 py-0.5 text-right text-[16px] font-semibold text-slate-900 tabular-nums ring-4 ring-blue-500/10 outline-none"
        />
      )}
    </div>
  );
}
