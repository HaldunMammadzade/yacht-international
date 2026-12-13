"use client";

import { useState, useTransition } from "react";
import { Loader2, MessageCircle, Percent, Sun } from "lucide-react";
import { saveSettings } from "../actions";
import { useToast } from "./toast";
import { useAdmin } from "../_i18n/provider";
import { Button, Card, CardHeader, Field, Input } from "./ui";

interface Values {
  eu_markup_percent: string;
  dubai_daily_charter_rate: string;
  marbella_daily_charter_rate: string;
  croatia_daily_charter_rate: string;
  whatsapp_number: string;
}

const clean = (v: string) => v.replace(/[^\d.]/g, "");

export function SettingsForm({ initial }: { initial: Values }) {
  const { t, eur } = useAdmin();
  const s8 = t.settings;
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [v, setV] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);
  const set = (k: keyof Values, numeric = true) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV((p) => ({ ...p, [k]: numeric ? clean(e.target.value) : e.target.value }));

  const markup = Number(v.eu_markup_percent) || 0;
  const savingPct = (markup / (100 + markup)) * 100;
  const example = 400_000;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSettings({
        eu_markup_percent: Number(v.eu_markup_percent || 0),
        dubai_daily_charter_rate: Number(v.dubai_daily_charter_rate || 0),
        marbella_daily_charter_rate: Number(v.marbella_daily_charter_rate || 0),
        croatia_daily_charter_rate: Number(v.croatia_daily_charter_rate || 0),
        whatsapp_number: v.whatsapp_number,
      });
      if (!res.ok) return toast.error(res.error);
      setSaved(v);
      toast.success(s8.saved);
    });
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card>
        <CardHeader title={s8.savingsTitle} description={s8.savingsDescription} />
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_1fr]">
          <Field label={s8.markup} hint={s8.markupHint}>
            <div className="relative">
              <Input inputMode="decimal" value={v.eu_markup_percent} onChange={set("eu_markup_percent")} className="pr-9" />
              <Percent className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </Field>
          <div className="rounded-xl bg-slate-50 p-4 text-[13.5px] leading-relaxed text-slate-600">
            <div className="text-[12px] font-medium tracking-wide text-slate-400 uppercase">{s8.preview}</div>
            <p className="mt-2">{s8.previewLine1(eur(example), eur(example * (1 + markup / 100)))}</p>
            <p className="mt-1 font-medium text-emerald-700">{s8.previewLine2(`${savingPct.toFixed(1)} %`)}</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title={s8.charterTitle} description={s8.charterDescription} />
        <div className="grid gap-5 p-5 sm:grid-cols-3 sm:p-6">
          <Rate label={s8.dubai} unit={s8.perDay} value={v.dubai_daily_charter_rate} onChange={set("dubai_daily_charter_rate")} />
          <Rate label={s8.marbella} unit={s8.perDay} value={v.marbella_daily_charter_rate} onChange={set("marbella_daily_charter_rate")} />
          <Rate label={s8.croatia} unit={s8.perDay} value={v.croatia_daily_charter_rate} onChange={set("croatia_daily_charter_rate")} />
        </div>
      </Card>

      <Card>
        <CardHeader title={s8.contactTitle} description={s8.contactDescription} />
        <div className="p-5 sm:p-6">
          <Field label={s8.whatsapp} hint={s8.whatsappHint}>
            <div className="relative max-w-sm">
              <MessageCircle className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input inputMode="tel" value={v.whatsapp_number} onChange={set("whatsapp_number", false)} className="pl-9" />
            </div>
          </Field>
        </div>
      </Card>

      <div className="sticky bottom-20 flex lg:bottom-4 items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-card/90 px-5 py-3 shadow-lg backdrop-blur">
        <span className="mr-auto text-[13px] text-slate-500">{dirty ? s8.unsaved : s8.allSaved}</span>
        <Button type="button" variant="secondary" disabled={!dirty || pending} onClick={() => setV(saved)}>
          {t.common.discard}
        </Button>
        <Button type="submit" variant="primary" disabled={!dirty || pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} {s8.saveBtn}
        </Button>
      </div>
    </form>
  );
}

function Rate({ label, unit, value, onChange }: { label: string; unit: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <Field label={label}>
      <div className="relative">
        <Sun className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input inputMode="numeric" value={value} onChange={onChange} className="pr-16 pl-9 tabular-nums" />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[12.5px] text-slate-400">{unit}</span>
      </div>
    </Field>
  );
}
