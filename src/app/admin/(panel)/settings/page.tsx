import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin-auth";
import { DEFAULT_SETTINGS } from "@/lib/data";
import type { SettingsRow } from "@/lib/types";
import { getT } from "../../_i18n/server";
import { SettingsForm } from "../../_components/SettingsForm";
import { Notice, PageHeader } from "../../_components/ui";

export const metadata: Metadata = { title: "Markt & Rendite" };

export default async function SettingsPage() {
  const [{ supabase }, { t }] = await Promise.all([requireAdmin(), getT()]);
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();

  if (error) {
    return (
      <>
        <PageHeader title={t.settings.title} />
        <Notice tone="red" title={t.common.loadError}>
          {error.message}. {t.common.runSchema}
        </Notice>
      </>
    );
  }

  const s = (data ?? null) as SettingsRow | null;
  return (
    <>
      <PageHeader title={t.settings.title} description={t.settings.description} />
      <SettingsForm
        initial={{
          eu_markup_percent: String(Number(s?.eu_markup_percent ?? DEFAULT_SETTINGS.euMarkupPercent)),
          dubai_daily_charter_rate: String(Number(s?.dubai_daily_charter_rate ?? 2900)),
          marbella_daily_charter_rate: String(Number(s?.marbella_daily_charter_rate ?? 3400)),
          croatia_daily_charter_rate: String(Number(s?.croatia_daily_charter_rate ?? 2800)),
          whatsapp_number: s?.whatsapp_number ?? DEFAULT_SETTINGS.whatsappNumber,
        }}
      />
    </>
  );
}
