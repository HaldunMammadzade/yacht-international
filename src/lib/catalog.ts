import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import {
  DEFAULT_CATALOG,
  DEFAULT_SETTINGS,
  euPriceFor,
  type Catalog,
  type EngineOption,
  type HullColor,
  type NavSuite,
  type Port,
  type Profile,
  type RoiPreset,
  type Trim,
  type YachtModel,
} from "./data";
import { isSupabaseConfigured } from "./supabase/env";
import { createPublicClient } from "./supabase/server";
import type { AddonRow, DestinationRow, SettingsRow, YachtRow } from "./types";

export const CATALOG_TAG = "catalog";

const num = (v: unknown, fallback = 0) => {
  const n = typeof v === "string" ? Number(v) : (v as number);
  return Number.isFinite(n) ? n : fallback;
};
const str = (v: unknown, fallback = "") => (typeof v === "string" && v ? v : fallback);

/** Light / dark tones derived from a hull colour, used for the silhouette gradient. */
function shade(hex: string, amount: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount)),
  );
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

const defaultModel = (slug: string) => DEFAULT_CATALOG.models.find((m) => m.id === slug);

export function toModel(row: YachtRow, engines: EngineOption[], euMarkup: number): YachtModel {
  const fallback = defaultModel(row.slug);
  const s = (row.specs ?? {}) as Record<string, unknown>;
  const lengthM = num(row.length_meters, fallback?.lengthM ?? 12);
  const baseHp = num(s.engine_hp, fallback?.engines[0]?.hp ?? 0);
  const category = (["sport", "coupe", "fly", "trideck"].includes(row.category) ? row.category : "fly") as Profile;
  const basePrice = num(row.base_price);

  return {
    id: row.slug,
    code: str(s.code, fallback?.code ?? row.slug.toUpperCase()),
    name: row.name,
    profile: category,
    lengthM,
    lengthFt: Math.round(lengthM * 3.28084),
    beamM: num(s.beam_m, fallback?.beamM ?? lengthM * 0.28),
    draftM: num(s.draft_m, fallback?.draftM ?? 1),
    displacementT: num(s.displacement_t, fallback?.displacementT ?? 0),
    fuelL: num(s.fuel_l, fallback?.fuelL ?? 0),
    waterL: num(s.water_l, fallback?.waterL ?? 0),
    guestsDay: num(s.guests_day, fallback?.guestsDay ?? 8),
    guestsNight: num(s.guests_night, fallback?.guestsNight ?? 4),
    cabins: num(s.cabins, fallback?.cabins ?? 2),
    berths: num(s.berths, fallback?.berths ?? 4),
    crewCabins: num(s.crew_cabins, fallback?.crewCabins ?? 0),
    ceCategory: row.ce_category === "A" ? "A" : "B",
    topSpeedKn: num(row.max_speed),
    cruiseKn: num(s.cruise_kn, fallback?.cruiseKn ?? 0),
    rangeNm: num(s.range_nm, fallback?.rangeNm ?? 0),
    basePrice,
    euPrice: euPriceFor(basePrice, euMarkup),
    // New yachts without an explicit factor scale with hull size (matches the default range).
    shippingFactor: num(s.shipping_factor, fallback?.shippingFactor ?? Math.max(1, +((lengthM / 11.6) ** 2).toFixed(2))),
    method: s.method === "flatrack" ? "flatrack" : s.method === "roro" ? "roro" : lengthM < 13 ? "flatrack" : "roro",
    image: row.images?.[0] ?? fallback?.image ?? "/fleet/mediterranean-flybridge.webp",
    imagePosition: str(s.image_position, fallback?.imagePosition ?? "50% 50%"),
    engines: engines.length
      ? engines
      : [{ tier: "std", name: row.engines.replace(/^\d+\s*[×x]\s*/i, "") || "Standard", hp: baseHp, price: 0 }],
    images: row.images ?? [],
    description: { en: row.description_en, de: row.description_de, ar: row.description_ar, fr: str(s.description_fr), it: str(s.description_it) },
  };
}

export function buildCatalog(
  yachts: YachtRow[],
  addons: AddonRow[],
  destinations: DestinationRow[],
  settings: SettingsRow | null,
): Catalog {
  const sorted = [...addons].sort((a, b) => a.sort_order - b.sort_order);
  const labels = (a: AddonRow) => {
    const m = (a.meta ?? {}) as Record<string, unknown>;
    return { en: a.label_en, de: a.label_de || a.label_en, ar: a.label_ar || a.label_en, fr: str(m.label_fr), it: str(m.label_it) };
  };
  const markup = settings ? num(settings.eu_markup_percent, DEFAULT_SETTINGS.euMarkupPercent) : DEFAULT_SETTINGS.euMarkupPercent;

  const hulls: HullColor[] = sorted
    .filter((a) => a.group_type === "hull_color")
    .map((a) => {
      const meta = a.meta as Record<string, unknown>;
      const hex = a.hex_color ?? "#eef0f3";
      const delta = num(a.price_delta);
      return {
        id: a.key,
        hex,
        light: str(meta.light, shade(hex, 0.25)),
        dark: str(meta.dark, shade(hex, -0.45)),
        rate: a.price_mode === "percent" ? delta / 100 : 0,
        fixed: a.price_mode === "fixed" ? delta : undefined,
        labels: labels(a),
      };
    });

  const trims: Trim[] = sorted
    .filter((a) => a.group_type === "interior")
    .map((a) => {
      const meta = a.meta as Record<string, unknown>;
      const swatches = Array.isArray(meta.swatches) ? (meta.swatches as string[]) : [];
      const hex = a.hex_color ?? swatches[0] ?? "#efe4cf";
      const delta = num(a.price_delta);
      return {
        id: a.key,
        swatches: [swatches[0] ?? hex, swatches[1] ?? shade(hex, -0.4)] as [string, string],
        rate: a.price_mode === "percent" ? delta / 100 : 0,
        fixed: a.price_mode === "fixed" ? delta : undefined,
        labels: labels(a),
      };
    });

  const navSuites: NavSuite[] = sorted
    .filter((a) => a.group_type === "navigation")
    .map((a) => ({
      id: a.key,
      hardware: str((a.meta as Record<string, unknown>).hardware, a.label_en),
      price: num(a.price_delta),
      labels: labels(a),
    }));

  const enginesFor = (slug: string): EngineOption[] =>
    sorted
      .filter((a) => a.group_type === "engine" && a.model_slug === slug)
      .map((a) => ({
        tier: a.key,
        name: a.label_en,
        hp: num((a.meta as Record<string, unknown>).hp),
        price: num(a.price_delta),
      }));

  const models = yachts
    .filter((y) => y.status === "active")
    .sort((a, b) => num(a.base_price) - num(b.base_price))
    .map((y) => toModel(y, enginesFor(y.slug), markup));

  const ports: Port[] = [...destinations]
    .filter((d) => d.is_active)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((d) => ({
      id: d.slug ?? d.id,
      freightBase: num(d.freight_price),
      handlingBase: num(d.handling_price),
      dutyRate: num(d.duty_rate_percent) / 100,
      transitWeeks: Math.min(num(d.transit_weeks, 6), Math.max(0, num(d.delivery_weeks, 12) - 3)),
      totalWeeks: num(d.delivery_weeks, 12),
      flag: d.country_code,
      city: d.port_name,
      country: d.country_name,
    }));

  const roiPresets: RoiPreset[] = DEFAULT_CATALOG.roiPresets.map((p) => {
    const live = settings
      ? num(
          p.id === "dubai"
            ? settings.dubai_daily_charter_rate
            : p.id === "marbella"
              ? settings.marbella_daily_charter_rate
              : settings.croatia_daily_charter_rate,
          p.rate,
        )
      : p.rate;
    return { ...p, rate: live };
  });

  // Never leave the public calculators empty: fall back to the built-in defaults per section.
  return {
    models: models.length ? models : DEFAULT_CATALOG.models,
    hulls: hulls.length ? hulls : DEFAULT_CATALOG.hulls,
    trims: trims.length ? trims : DEFAULT_CATALOG.trims,
    navSuites: navSuites.length ? navSuites : DEFAULT_CATALOG.navSuites,
    ports: ports.length ? ports : DEFAULT_CATALOG.ports,
    roiPresets,
    settings: {
      euMarkupPercent: markup,
      whatsappNumber: settings?.whatsapp_number?.replace(/\D/g, "") || DEFAULT_SETTINGS.whatsappNumber,
    },
    live: true,
  };
}

/**
 * Public catalog for the website. Cached and tagged so that saving in the admin refreshes it instantly.
 * Falls back to the built-in defaults when Supabase is not configured or unreachable.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");

  if (!isSupabaseConfigured) return DEFAULT_CATALOG;

  try {
    const db = createPublicClient();
    const [yachts, addons, destinations, settings] = await Promise.all([
      db.from("yachts").select("*").eq("status", "active"),
      db.from("config_addons").select("*"),
      db.from("shipping_destinations").select("*").eq("is_active", true),
      db.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    ]);
    if (yachts.error || addons.error || destinations.error || settings.error) return DEFAULT_CATALOG;
    return buildCatalog(
      (yachts.data ?? []) as YachtRow[],
      (addons.data ?? []) as AddonRow[],
      (destinations.data ?? []) as DestinationRow[],
      (settings.data ?? null) as SettingsRow | null,
    );
  } catch {
    return DEFAULT_CATALOG;
  }
}
