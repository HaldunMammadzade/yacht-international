import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin-auth";
import type { YachtRow } from "@/lib/types";
import { YachtManager } from "../../_components/YachtManager";
import { getT } from "../../_i18n/server";
import { Notice, PageHeader } from "../../_components/ui";

export const metadata: Metadata = { title: "Yachten" };

export default async function YachtsPage() {
  const [{ supabase }, { t }] = await Promise.all([requireAdmin(), getT()]);
  const { data, error } = await supabase.from("yachts").select("*").order("base_price", { ascending: true });

  if (error) {
    return (
      <>
        <PageHeader title={t.yachts.title} />
        <Notice tone="red" title={t.common.loadError}>
          {error.message}. {t.common.runSchema}
        </Notice>
      </>
    );
  }

  return <YachtManager yachts={(data ?? []) as YachtRow[]} />;
}
