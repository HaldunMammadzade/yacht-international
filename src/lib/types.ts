/** Row shapes of the Supabase tables defined in supabase/schema.sql. */

export type YachtStatus = "active" | "sold" | "off_market";
export type InquiryStatus = "new" | "contacted" | "closed";
export type AddonGroup = "hull_color" | "interior" | "engine" | "navigation";

export interface YachtRow {
  id: string;
  name: string;
  slug: string;
  category: string;
  base_price: number | string;
  length_meters: number | string;
  engines: string;
  max_speed: number | string;
  ce_category: string;
  is_featured: boolean;
  status: YachtStatus;
  images: string[];
  specs: Record<string, unknown>;
  description_en: string;
  description_de: string;
  description_ar: string;
  created_at: string;
}

export interface DestinationRow {
  id: string;
  slug: string | null;
  country_name: string;
  country_code: string;
  port_name: string;
  freight_price: number | string;
  handling_price: number | string;
  duty_rate_percent: number | string;
  transit_weeks: number;
  delivery_weeks: number;
  is_active: boolean;
  sort_order: number;
}

export interface AddonRow {
  id: string;
  group_type: AddonGroup;
  key: string;
  model_slug: string | null;
  label_en: string;
  label_de: string;
  label_ar: string;
  price_delta: number | string;
  price_mode: "fixed" | "percent";
  hex_color: string | null;
  sort_order: number;
  meta: Record<string, unknown>;
}

export interface SettingsRow {
  id: number;
  eu_markup_percent: number | string;
  dubai_daily_charter_rate: number | string;
  marbella_daily_charter_rate: number | string;
  croatia_daily_charter_rate: number | string;
  whatsapp_number: string;
}

export interface InquiryRow {
  id: string;
  client_name: string;
  email: string;
  phone_whatsapp: string;
  selected_yacht: string;
  configuration_summary: Record<string, unknown>;
  estimated_total: number | string;
  status: InquiryStatus;
  created_at: string;
  source: "configurator" | "concierge";
}
