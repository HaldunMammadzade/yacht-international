"use client";

import { useRef, useState } from "react";
import { Check, Loader2, Plus, Trash2 } from "lucide-react";
import type { AddonGroup, AddonRow, DestinationRow } from "@/lib/types";
import {
  deleteAddon,
  deleteDestination,
  saveAddon,
  saveDestination,
  type ActionResult,
  type AddonInput,
  type DestinationInput,
} from "../actions";
import { useToast } from "./toast";
import { useAdmin } from "../_i18n/provider";
import { Button, Card, CardHeader, Input, PageHeader, Select, cx } from "./ui";

type Status = "idle" | "saving" | "saved" | "error";

/** Draft state that saves itself whenever a field loses focus (or a toggle flips). */
function useAutoSave<T>(initial: T, save: (value: T) => Promise<ActionResult<unknown>>) {
  const toast = useToast();
  const [draft, setDraft] = useState(initial);
  const [status, setStatus] = useState<Status>("idle");
  const saved = useRef(JSON.stringify(initial));
  const timer = useRef<number | undefined>(undefined);

  const commit = (next: T = draft) => {
    if (JSON.stringify(next) === saved.current) return;
    setStatus("saving");
    void save(next).then((res) => {
      if (res.ok) {
        if (res.warning) toast.error(res.warning);
        saved.current = JSON.stringify(next);
        setStatus("saved");
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setStatus("idle"), 1600);
      } else {
        setStatus("error");
        toast.error(res.error);
      }
    });
  };
  return { draft, setDraft, commit, status };
}

function StatusIcon({ status }: { status: Status }) {
  return (
    <span className="grid h-5 w-5 place-items-center" aria-live="polite">
      {status === "saving" && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
      {status === "saved" && <Check className="h-4 w-4 text-emerald-500" />}
      {status === "error" && <span className="text-[11px] font-semibold text-red-500">!</span>}
    </span>
  );
}

/** Cell input: plain text or numeric, commits on blur / Enter. */
function Cell({
  value,
  onChange,
  onCommit,
  numeric,
  className,
  placeholder,
  label,
  dir,
}: {
  value: string;
  onChange: (v: string) => void;
  onCommit: () => void;
  numeric?: boolean;
  className?: string;
  placeholder?: string;
  label: string;
  dir?: "rtl" | "ltr";
}) {
  return (
    <label className="block max-md:min-w-0">
      <span className="mb-1 block text-[11.5px] font-medium text-slate-500 md:hidden">{label}</span>
      <Input
        aria-label={label}
        dir={dir}
        inputMode={numeric ? "decimal" : undefined}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(numeric ? e.target.value.replace(/[^\d.-]/g, "") : e.target.value)}
        onBlur={onCommit}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className={cx("md:!py-1.5 !shadow-none", numeric && "text-right tabular-nums", className, "max-md:!w-full")}
      />
    </label>
  );
}

const Th = ({ children, right, className }: { children?: React.ReactNode; right?: boolean; className?: string }) => (
  <th className={cx("px-2 py-2.5 text-[12px] font-medium tracking-wide text-slate-400 uppercase first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6", right && "text-right", className)}>{children}</th>
);

export function PricingEditor({
  destinations,
  addons,
  yachts,
}: {
  destinations: DestinationRow[];
  addons: AddonRow[];
  yachts: { slug: string; name: string }[];
}) {
  const { t } = useAdmin();
  return (
    <>
      <PageHeader title={t.pricing.title} description={t.pricing.description} />
      <div className="space-y-8">
        <ShippingCard initial={destinations} />
        <AddonsCard initial={addons} yachts={yachts} />
      </div>
    </>
  );
}

/* ------------------------------------------------------------ shipping */

function ShippingCard({ initial }: { initial: DestinationRow[] }) {
  const { t } = useAdmin();
  const p = t.pricing;
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [seen, setSeen] = useState(initial);
  const [adding, setAdding] = useState(false);
  if (initial !== seen) {
    setSeen(initial);
    setRows(initial);
  }

  const add = async () => {
    setAdding(true);
    const res = await saveDestination({
      country_name: p.newCountry,
      port_name: p.newPort,
      country_code: "",
      freight_price: 15000,
      handling_price: 4000,
      duty_rate_percent: 0,
      transit_weeks: 6,
      delivery_weeks: 12,
      is_active: false,
    });
    setAdding(false);
    if (!res.ok) return toast.error(res.error);
    toast.success(p.destAdded);
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title={p.shipTitle}
        description={p.shipDescription}
        actions={
          <Button onClick={add} disabled={adding}>
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} {p.addDest}
          </Button>
        }
      />
      <div className="overflow-x-auto">
        <table className="w-full text-[14px] md:min-w-[920px] max-md:block max-md:min-w-0 max-md:[&_thead]:hidden max-md:[&>tbody]:block max-md:[&>tbody]:divide-y max-md:[&_tr]:grid max-md:[&_tr]:grid-cols-2 max-md:[&_tr]:gap-3 max-md:[&_tr]:p-4 max-md:[&_td]:block max-md:[&_td]:!p-0">
          <thead>
            <tr className="border-b border-slate-100 text-left">
              <Th>{p.colCountry}</Th>
              <Th>{p.colPort}</Th>
              <Th right>{p.colFreight}</Th>
              <Th right>{p.colHandling}</Th>
              <Th right>{p.colDuty}</Th>
              <Th right>{p.colTransit}</Th>
              <Th right>{p.colDelivery}</Th>
              <Th>{p.colActive}</Th>
              <Th />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <DestinationLine key={r.id} row={r} onDeleted={() => setRows((l) => l.filter((x) => x.id !== r.id))} />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function DestinationLine({ row, onDeleted }: { row: DestinationRow; onDeleted: () => void }) {
  const { t } = useAdmin();
  const p = t.pricing;
  const toast = useToast();
  const { draft, setDraft, commit, status } = useAutoSave(
    {
      country_name: row.country_name,
      port_name: row.port_name,
      country_code: row.country_code,
      freight_price: String(Number(row.freight_price)),
      handling_price: String(Number(row.handling_price)),
      duty_rate_percent: String(Number(row.duty_rate_percent)),
      transit_weeks: String(row.transit_weeks),
      delivery_weeks: String(row.delivery_weeks),
      is_active: row.is_active,
    },
    (d) => saveDestination({ id: row.id, ...d, freight_price: +d.freight_price, handling_price: +d.handling_price, duty_rate_percent: +d.duty_rate_percent, transit_weeks: +d.transit_weeks, delivery_weeks: +d.delivery_weeks } satisfies DestinationInput),
  );
  const set = (k: keyof typeof draft) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));

  const remove = async () => {
    if (!window.confirm(p.removeConfirm(draft.port_name, draft.country_name))) return;
    const res = await deleteDestination(row.id);
    if (!res.ok) return toast.error(res.error);
    onDeleted();
    toast.success(p.removed);
  };

  return (
    <tr className={cx("align-middle", !draft.is_active && "bg-slate-50/60")}>
      <td className="py-2 pr-2 pl-5 sm:pl-6"><Cell label={p.labels.country} value={draft.country_name} onChange={set("country_name")} onCommit={() => commit()} /></td>
      <td className="px-2 py-2"><Cell label={p.labels.port} value={draft.port_name} onChange={set("port_name")} onCommit={() => commit()} /></td>
      <td className="px-2 py-2"><Cell numeric label={p.labels.freight} value={draft.freight_price} onChange={set("freight_price")} onCommit={() => commit()} className="w-28" /></td>
      <td className="px-2 py-2"><Cell numeric label={p.labels.handling} value={draft.handling_price} onChange={set("handling_price")} onCommit={() => commit()} className="w-24" /></td>
      <td className="px-2 py-2"><Cell numeric label={p.labels.duty} value={draft.duty_rate_percent} onChange={set("duty_rate_percent")} onCommit={() => commit()} className="w-20" /></td>
      <td className="px-2 py-2"><Cell numeric label={p.labels.transit} value={draft.transit_weeks} onChange={set("transit_weeks")} onCommit={() => commit()} className="w-20" /></td>
      <td className="px-2 py-2"><Cell numeric label={p.labels.delivery} value={draft.delivery_weeks} onChange={set("delivery_weeks")} onCommit={() => commit()} className="w-20" /></td>
      <td className="px-2 py-2 max-md:flex max-md:items-center max-md:gap-3 max-md:text-[13px] max-md:text-slate-600">
        <span className="md:hidden">{p.colActive}</span>
        <Switch
          checked={draft.is_active}
          label={p.activeAria(draft.port_name)}
          onChange={(v) => {
            const next = { ...draft, is_active: v };
            setDraft(next);
            commit(next);
          }}
        />
      </td>
      <td className="py-2 pr-5 pl-2 sm:pr-6 max-md:col-span-2">
        <div className="flex items-center justify-end gap-1">
          <StatusIcon status={status} />
          <Button variant="ghost" onClick={remove} aria-label={p.removeAria(draft.port_name)} className="px-2 text-slate-400 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </td>
    </tr>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx("relative h-6 w-10 shrink-0 cursor-pointer rounded-full transition", checked ? "bg-emerald-500" : "bg-slate-300")}
    >
      <span className={cx("absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-card shadow transition-transform", checked && "translate-x-4")} />
    </button>
  );
}

/* -------------------------------------------------------------- add-ons */


function AddonsCard({ initial, yachts }: { initial: AddonRow[]; yachts: { slug: string; name: string }[] }) {
  const { t } = useAdmin();
  const p = t.pricing;
  const TABS: { id: AddonGroup; label: string; noun: string }[] = [
    { id: "hull_color", label: p.tabHull, noun: p.nounHull },
    { id: "interior", label: p.tabInterior, noun: p.nounInterior },
    { id: "engine", label: p.tabEngine, noun: p.nounEngine },
    { id: "navigation", label: p.tabNav, noun: p.nounNav },
  ];
  const toast = useToast();
  const [tab, setTab] = useState<AddonGroup>("hull_color");
  const [model, setModel] = useState(yachts[0]?.slug ?? "");
  const [adding, setAdding] = useState(false);
  const [rows, setRows] = useState(initial);
  const [seen, setSeen] = useState(initial);
  if (initial !== seen) {
    setSeen(initial);
    setRows(initial);
  }

  const visible = rows.filter((r) => r.group_type === tab && (tab !== "engine" || r.model_slug === model));
  const noun = TABS.find((t) => t.id === tab)!.noun;

  const add = async () => {
    setAdding(true);
    const base: AddonInput = {
      group_type: tab,
      model_slug: tab === "engine" ? model : null,
      label_en: p.newNoun(noun),
      label_de: p.newNoun(noun),
      label_ar: "",
      price_delta: 0,
      price_mode: tab === "hull_color" || tab === "interior" ? "percent" : "fixed",
      hex_color: tab === "hull_color" ? "#94a3b8" : tab === "interior" ? "#d6c8b0" : null,
      meta: tab === "engine" ? { hp: 0 } : tab === "interior" ? { swatches: ["#d6c8b0", "#8a6a45"] } : {},
    };
    const res = await saveAddon(base);
    setAdding(false);
    if (!res.ok) return toast.error(res.error);
    toast.success(p.addedHint);
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title={p.addonsTitle}
        description={p.addonsDescription}
        actions={
          <Button onClick={add} disabled={adding || (tab === "engine" && !model)}>
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} {p.addNoun(noun)}
          </Button>
        }
      />
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-3 sm:px-6">
        <div className="flex gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cx(
                "shrink-0 cursor-pointer rounded-md px-3.5 py-1.5 text-[13px] font-medium transition",
                tab === t.id ? "bg-gold/15 text-champagne shadow-sm" : "text-slate-500 hover:text-slate-800",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "engine" && (
          <Select aria-label={p.yacht} value={model} onChange={(e) => setModel(e.target.value)} className="!w-auto min-w-52">
            {yachts.map((y) => (
              <option key={y.slug} value={y.slug}>
                {y.name}
              </option>
            ))}
          </Select>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-[14px] md:min-w-[1100px] max-md:block max-md:min-w-0 max-md:[&_thead]:hidden max-md:[&>tbody]:block max-md:[&>tbody]:divide-y max-md:[&_tr]:grid max-md:[&_tr]:grid-cols-2 max-md:[&_tr]:gap-3 max-md:[&_tr]:p-4 max-md:[&_td]:block max-md:[&_td]:!p-0">
          <thead>
            <tr className="border-b border-slate-100 text-left">
              {tab === "engine" ? (
                <>
                  <Th>{p.colEngine}</Th>
                  <Th right>{p.colHp}</Th>
                </>
              ) : (
                <>
                  {(tab === "hull_color" || tab === "interior") && <Th>{tab === "interior" ? p.colSwatches : p.colColour}</Th>}
                  <Th>{p.colName}</Th>
                  {tab === "navigation" && <Th>{p.colHardware}</Th>}
                </>
              )}
              <Th right>{p.colPrice}</Th>
              <Th />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((r) => (
              <AddonLine key={r.id} row={r} onDeleted={() => setRows((l) => l.filter((x) => x.id !== r.id))} />
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-10 text-center text-[13.5px] text-slate-400">
                  {p.empty(noun)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {tab === "engine" && visible.length > 0 && (
        <p className="border-t border-slate-100 px-5 py-3 text-[12.5px] text-slate-500 sm:px-6">
          {p.engineNote}
        </p>
      )}
    </Card>
  );
}

function AddonLine({ row, onDeleted }: { row: AddonRow; onDeleted: () => void }) {
  const { t } = useAdmin();
  const p = t.pricing;
  const toast = useToast();
  const meta = row.meta ?? {};
  const swatches = Array.isArray(meta.swatches) ? (meta.swatches as string[]) : [];
  const group = row.group_type;
  const isEngine = group === "engine";
  const colourFirst = row.hex_color ?? swatches[0] ?? "#94a3b8";

  const { draft, setDraft, commit, status } = useAutoSave(
    {
      label_en: row.label_en,
      label_de: row.label_de,
      label_ar: row.label_ar,
      label_fr: String(meta.label_fr ?? ""),
      label_it: String(meta.label_it ?? ""),
      price: String(Number(row.price_delta)),
      mode: row.price_mode,
      hex: colourFirst,
      hex2: swatches[1] ?? "#8a6a45",
      hp: String(meta.hp ?? 0),
      hardware: String(meta.hardware ?? ""),
    },
    (d) =>
      saveAddon({
        id: row.id,
        group_type: group,
        label_en: d.label_en,
        label_de: isEngine ? d.label_en : d.label_de,
        label_ar: d.label_ar,
        price_delta: Number(d.price || 0),
        price_mode: d.mode,
        hex_color: group === "hull_color" || group === "interior" ? d.hex : null,
        meta: isEngine
          ? { hp: Number(d.hp || 0) }
          : {
              label_fr: d.label_fr,
              label_it: d.label_it,
              ...(group === "navigation" ? { hardware: d.hardware } : group === "interior" ? { swatches: [d.hex, d.hex2] } : {}),
            },
      }),
  );
  const set = (k: keyof typeof draft) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));

  const remove = async () => {
    if (!window.confirm(p.deleteConfirm(isEngine ? draft.label_en : draft.label_de))) return;
    const res = await deleteAddon(row.id);
    if (!res.ok) return toast.error(res.error);
    onDeleted();
    toast.success(p.deleted);
  };

  const colour = (k: "hex" | "hex2", label: string) => (
    <input
      type="color"
      aria-label={label}
      value={draft[k]}
      onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))}
      onBlur={() => commit()}
      className="h-8 w-8 cursor-pointer rounded-full border border-slate-200 bg-transparent p-0.5"
    />
  );

  return (
    <tr className="align-middle">
      {isEngine ? (
        <>
          <td className="py-2 pr-2 pl-5 sm:pl-6"><Cell label={p.labels.engineName} value={draft.label_en} onChange={set("label_en")} onCommit={() => commit()} /></td>
          <td className="px-2 py-2"><Cell numeric label={p.labels.hp} value={draft.hp} onChange={set("hp")} onCommit={() => commit()} className="w-24" /></td>
        </>
      ) : (
        <>
          {group === "hull_color" && <td className="py-2 pr-2 pl-5 sm:pl-6">{colour("hex", p.labels.hullColour)}</td>}
          {group === "interior" && (
            <td className="py-2 pr-2 pl-5 sm:pl-6">
              <div className="flex gap-1.5">
                {colour("hex", p.labels.primary)}
                {colour("hex2", p.labels.secondary)}
              </div>
            </td>
          )}
          <td className={cx("px-2 py-2 max-md:col-span-2", group === "navigation" && "pl-5 sm:pl-6")}><Cell label={p.labels.name} value={draft.label_de} onChange={set("label_de")} onCommit={() => commit()} /></td>
          {group === "navigation" && <td className="px-2 py-2 max-md:col-span-2"><Cell label={p.labels.hardware} value={draft.hardware} onChange={set("hardware")} onCommit={() => commit()} className="min-w-56" /></td>}
        </>
      )}
      <td className="px-2 py-2 max-md:col-span-2">
        <div className="flex items-center justify-end gap-1.5 max-md:items-end">
          {(group === "hull_color" || group === "interior") && (
            <Select
              aria-label={p.priceType}
              value={draft.mode}
              onChange={(e) => {
                const next = { ...draft, mode: e.target.value as "fixed" | "percent" };
                setDraft(next);
                commit(next);
              }}
              className="!w-[4.25rem] !py-1.5 !pl-2"
            >
              <option value="percent" title={p.unitPercent}>%</option>
              <option value="fixed" title={p.unitEuro}>€</option>
            </Select>
          )}
          <Cell numeric label={p.labels.price} value={draft.price} onChange={set("price")} onCommit={() => commit()} className="w-28" />
          {!(group === "hull_color" || group === "interior") && <span className="text-[13px] text-slate-400">€</span>}
        </div>
      </td>
      <td className="py-2 pr-5 pl-2 sm:pr-6 max-md:col-span-2">
        <div className="flex items-center justify-end gap-1">
          <StatusIcon status={status} />
          <Button variant="ghost" onClick={remove} aria-label={`${t.common.delete}: ${isEngine ? draft.label_en : draft.label_de}`} className="px-2 text-slate-400 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </td>
    </tr>
  );
}
