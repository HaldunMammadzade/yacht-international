import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin-auth";
import type { AddonRow, DestinationRow } from "@/lib/types";
import { PricingEditor } from "../../_components/PricingEditor";
import { getT } from "../../_i18n/server";
import { Notice, PageHeader } from "../../_components/ui";

export const metadata: Metadata = { title: "Preise & Lieferung" };

export default async function PricingPage() {
  const [{ supabase }, { t }] = await Promise.all([requireAdmin(), getT()]);
  const [destinations, addons, yachts] = await Promise.all([
    supabase.from("shipping_destinations").select("*").order("sort_order"),
    supabase.from("config_addons").select("*").order("sort_order"),
    supabase.from("yachts").select("slug, name, specs").order("base_price"),
  ]);

  const failure = destinations.error ?? addons.error ?? yachts.error;
  if (failure) {
    return (
      <>
        <PageHeader title={t.pricing.title} />
        <Notice tone="red" title={t.common.loadError}>
          {failure.message}. {t.common.runSchema}
        </Notice>
      </>
    );
  }

  return (
    <PricingEditor
      destinations={(destinations.data ?? []) as DestinationRow[]}
      addons={(addons.data ?? []) as AddonRow[]}
      yachts={(yachts.data ?? []).map((y) => ({ slug: y.slug as string, name: y.name as string }))}
    />
  );
}
