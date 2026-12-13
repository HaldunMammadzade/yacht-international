"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { cookies } from "next/headers";
import { ADMIN_LANG_COOKIE, isAdminLang, type Dict } from "./_i18n/dict";
import { getT } from "./_i18n/server";
import { CATALOG_TAG } from "@/lib/catalog";
import { isSupabaseConfigured, YACHT_BUCKET } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { TARGETS, translateGerman, type Target } from "@/lib/translate";
import type { AddonGroup, InquiryStatus, YachtStatus } from "@/lib/types";

export type ActionResult<T = undefined> = { ok: true; data?: T; warning?: string } | { ok: false; error: string };

const fail = (error: unknown, t: Dict): { ok: false; error: string } => {
  unstable_rethrow(error); // let redirect() / notFound() pass through our try/catch blocks
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : t.errors.generic;
  return { ok: false, error: message };
};

/** Friendly messages for the Postgres errors an editor can realistically trigger. */
function dbError(error: { message: string; code?: string }, t: Dict) {
  if (error.code === "23505") return t.errors.duplicate;
  if (error.code === "23514") return t.errors.outOfRange;
  if (error.code === "42501") return t.errors.permission;
  return error.message;
}

const refreshCatalog = () => {
  updateTag(CATALOG_TAG);
  revalidatePath("/admin", "layout");
};

const num = (t: Dict, v: unknown, field: string, { min = 0, max = 1e12 } = {}) => {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw new Error(t.errors.range(field, min, max));
  return n;
};
const text = (t: Dict, v: unknown, field: string, { max = 200, required = false } = {}) => {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) throw new Error(t.errors.required(field));
  if (s.length > max) throw new Error(t.errors.tooLong(field, max));
  return s;
};
const oneOf = <T extends string>(t: Dict, v: unknown, allowed: readonly T[], field: string): T => {
  if (!allowed.includes(v as T)) throw new Error(t.errors.invalid(field));
  return v as T;
};

/**
 * The owner writes German only. Fills the other website languages from it:
 * everything is refreshed when the German text changed, otherwise only empty languages are filled
 * (so manual corrections of a translation survive).
 */
async function autoTranslate(de: string, current: Partial<Record<Target, string>>, germanChanged: boolean, terms: string[] = []) {
  const need = TARGETS.filter((l) => germanChanged || !current[l]);
  const values = { ...current };
  if (!de || need.length === 0) return { values, failed: false, translated: [] as Target[] };
  const done = await translateGerman(de, need, terms);
  let failed = false;
  for (const l of need) {
    if (done[l]) values[l] = done[l];
    else failed = true;
  }
  return { values, failed, translated: need.filter((l) => done[l]) as Target[] };
}

/** `specs.tr_meta` remembers per language whether the text is machine-made ("a") or hand-edited ("m"). */
const parseMeta = (v: unknown) => {
  const out: Partial<Record<Target, "a" | "m">> = {};
  if (typeof v === "string") for (const part of v.split(",")) {
    const [l, k] = part.split(":");
    if ((TARGETS as readonly string[]).includes(l) && (k === "a" || k === "m")) out[l as Target] = k;
  }
  return out;
};
const stringifyMeta = (m: Partial<Record<Target, "a" | "m">>) =>
  Object.entries(m).map(([l, k]) => `${l}:${k}`).join(",");

/* ------------------------------------------------------------------ auth */

export async function setAdminLang(lang: string) {
  if (!isAdminLang(lang)) return;
  (await cookies()).set(ADMIN_LANG_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/admin", "layout");
}

export async function signIn(_prev: { error?: string } | undefined, formData: FormData): Promise<{ error?: string }> {
  const { t } = await getT();
  if (!isSupabaseConfigured) return { error: t.login.notConfiguredShort };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: t.login.missing };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: t.login.badLogin };
  redirect("/admin");
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

/* ------------------------------------------------------------- inquiries */

export async function setInquiryStatus(id: string, status: InquiryStatus): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    oneOf(t, status, ["new", "contacted", "closed"] as const, t.errors.f.status);
    const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
    if (error) return fail(dbError(error, t), t);
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}

export async function deleteInquiry(id: string): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("inquiries").delete().eq("id", id);
    if (error) return fail(dbError(error, t), t);
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}

/* ---------------------------------------------------------------- yachts */

export interface YachtInput {
  id?: string;
  name: string;
  slug: string;
  category: string;
  base_price: number;
  length_meters: number;
  engines: string;
  max_speed: number;
  ce_category: string;
  is_featured: boolean;
  status: YachtStatus;
  images: string[];
  specs: Record<string, number | string>;
  description_en: string;
  description_de: string;
  description_ar: string;
}

const SPEC_NUMBERS = [
  "beam_m",
  "draft_m",
  "displacement_t",
  "fuel_l",
  "water_l",
  "guests_day",
  "guests_night",
  "cabins",
  "berths",
  "crew_cabins",
  "cruise_kn",
  "range_nm",
  "shipping_factor",
  "engine_hp",
] as const;

export async function saveYacht(input: YachtInput): Promise<ActionResult<{ id: string }>> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();

    const slug = text(t, input.slug, t.errors.f.slug, { required: true, max: 60 }).toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) throw new Error(t.errors.slugFormat);

    const specs: Record<string, number | string> = {};
    for (const key of SPEC_NUMBERS) {
      const raw = input.specs?.[key];
      if (raw === "" || raw === undefined || raw === null) continue;
      specs[key] = num(t, raw, t.editor.spec[key] ?? key, { max: 1e7 });
    }
    specs.code = text(t, input.specs?.code, t.errors.f.code, { max: 20 });
    specs.method = oneOf(t, input.specs?.method || "roro", ["roro", "flatrack"] as const, t.errors.f.method);
    specs.shipyard = text(t, input.specs?.shipyard, t.errors.f.shipyard, { max: 120 });
    specs.notes = text(t, input.specs?.notes, t.errors.f.notes, { max: 2000 });
    specs.description_fr = text(t, input.specs?.description_fr, t.errors.f.descFr, { max: 4000 });
    specs.description_it = text(t, input.specs?.description_it, t.errors.f.descIt, { max: 4000 });
    specs.image_position = text(t, input.specs?.image_position, t.errors.f.focus, { max: 20 }) || "50% 50%";

    const images = (Array.isArray(input.images) ? input.images : [])
      .filter((u): u is string => typeof u === "string" && u.length > 0 && u.length < 600)
      .slice(0, 24);

    const descDe = text(t, input.description_de, t.errors.f.descDe, { max: 4000 });
    let germanChanged = !input.id;
    let stored: Record<Target, string> = { en: "", fr: "", it: "", ar: "" };
    let meta = {} as ReturnType<typeof parseMeta>;
    if (input.id) {
      const { data: cur } = await supabase.from("yachts").select("description_de, description_en, description_ar, specs").eq("id", input.id).single();
      germanChanged = (cur?.description_de ?? "") !== descDe;
      const cs = (cur?.specs ?? {}) as Record<string, unknown>;
      stored = { en: cur?.description_en ?? "", ar: cur?.description_ar ?? "", fr: String(cs.description_fr ?? ""), it: String(cs.description_it ?? "") };
      meta = parseMeta(cs.tr_meta);
    }
    const submitted: Record<Target, string> = {
      en: text(t, input.description_en, t.errors.f.descEn, { max: 4000 }),
      ar: text(t, input.description_ar, t.errors.f.descAr, { max: 4000 }),
      fr: text(t, input.specs?.description_fr, t.errors.f.descFr, { max: 4000 }),
      it: text(t, input.specs?.description_it, t.errors.f.descIt, { max: 4000 }),
    };
    // Hand edits (text differs from what is stored) are remembered as "manual".
    for (const l of TARGETS) if (submitted[l] && submitted[l] !== stored[l]) meta[l] = "m";
    const tr = await autoTranslate(descDe, submitted, germanChanged, [row_name(input.name)]);
    for (const l of tr.translated) meta[l] = "a";
    specs.description_fr = tr.values.fr ?? "";
    specs.description_it = tr.values.it ?? "";
    specs.tr_meta = stringifyMeta(meta);

    const row = {
      name: text(t, input.name, t.errors.f.name, { required: true }),
      slug,
      category: oneOf(t, input.category, ["sport", "coupe", "fly", "trideck"] as const, t.errors.f.category),
      base_price: num(t, input.base_price, t.errors.f.price),
      length_meters: num(t, input.length_meters, t.errors.f.length, { max: 200 }),
      engines: text(t, input.engines, t.errors.f.engines, { max: 200 }),
      max_speed: num(t, input.max_speed, t.errors.f.speed, { max: 200 }),
      ce_category: oneOf(t, input.ce_category, ["A", "B", "C", "D"] as const, t.errors.f.ce),
      is_featured: Boolean(input.is_featured),
      status: oneOf(t, input.status, ["active", "sold", "off_market"] as const, t.errors.f.status),
      images,
      specs,
      description_en: tr.values.en ?? "",
      description_de: descDe,
      description_ar: tr.values.ar ?? "",
    };

    const query = input.id
      ? supabase.from("yachts").update(row).eq("id", input.id).select("id").single()
      : supabase.from("yachts").insert(row).select("id").single();
    const { data, error } = await query;
    if (error) return fail(dbError(error, t), t);
    refreshCatalog();
    return { ok: true, data: { id: data.id as string }, warning: tr.failed ? t.errors.translateFailed : undefined };
  } catch (e) {
    return fail(e, t);
  }
}

export async function setYachtStatus(id: string, status: YachtStatus): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    oneOf(t, status, ["active", "sold", "off_market"] as const, t.errors.f.status);
    const { error } = await supabase.from("yachts").update({ status }).eq("id", id);
    if (error) return fail(dbError(error, t), t);
    refreshCatalog();
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}

export async function setYachtPrice(id: string, price: number): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("yachts").update({ base_price: num(t, price, t.errors.f.price) }).eq("id", id);
    if (error) return fail(dbError(error, t), t);
    refreshCatalog();
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}

export async function deleteYacht(id: string): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const { data: yacht } = await supabase.from("yachts").select("slug, images").eq("id", id).single();
    const { error } = await supabase.from("yachts").delete().eq("id", id);
    if (error) return fail(dbError(error, t), t);

    if (yacht) {
      // Clean up the yacht's engine options and any photos we uploaded to Storage.
      await supabase.from("config_addons").delete().eq("group_type", "engine").eq("model_slug", yacht.slug);
      const marker = `/storage/v1/object/public/${YACHT_BUCKET}/`;
      const paths = ((yacht.images as string[]) ?? [])
        .filter((u) => u.includes(marker))
        .map((u) => decodeURIComponent(u.split(marker)[1]));
      if (paths.length) await supabase.storage.from(YACHT_BUCKET).remove(paths);
    }
    refreshCatalog();
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}

/** Removes a single uploaded photo from Storage (called when an editor deletes a photo). */
export async function removeStoredImage(url: string): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const marker = `/storage/v1/object/public/${YACHT_BUCKET}/`;
    if (url.includes(marker)) await supabase.storage.from(YACHT_BUCKET).remove([decodeURIComponent(url.split(marker)[1])]);
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}

/* ------------------------------------------------- shipping destinations */

export interface DestinationInput {
  id?: string;
  country_name: string;
  port_name: string;
  country_code: string;
  freight_price: number;
  handling_price: number;
  duty_rate_percent: number;
  transit_weeks: number;
  delivery_weeks: number;
  is_active: boolean;
}

export async function saveDestination(input: DestinationInput): Promise<ActionResult<{ id: string }>> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const row = {
      country_name: text(t, input.country_name, t.errors.f.country, { required: true, max: 80 }),
      port_name: text(t, input.port_name, t.errors.f.port, { required: true, max: 80 }),
      country_code: text(t, input.country_code, t.errors.f.countryCode, { max: 3 }).toUpperCase(),
      freight_price: num(t, input.freight_price, t.errors.f.freight),
      handling_price: num(t, input.handling_price, t.errors.f.handling),
      duty_rate_percent: num(t, input.duty_rate_percent, t.errors.f.duty, { max: 100 }),
      transit_weeks: Math.round(num(t, input.transit_weeks, t.errors.f.transit, { max: 104 })),
      delivery_weeks: Math.round(num(t, input.delivery_weeks, t.errors.f.delivery, { min: 1, max: 104 })),
      is_active: Boolean(input.is_active),
    };
    if (input.id) {
      const { error } = await supabase.from("shipping_destinations").update(row).eq("id", input.id);
      if (error) return fail(dbError(error, t), t);
      refreshCatalog();
      return { ok: true, data: { id: input.id } };
    }
    const slug = `${row.port_name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "port";
    const { data: last } = await supabase.from("shipping_destinations").select("sort_order").order("sort_order", { ascending: false }).limit(1);
    const { data, error } = await supabase
      .from("shipping_destinations")
      .insert({ ...row, slug: `${slug}-${Date.now().toString(36)}`, sort_order: (last?.[0]?.sort_order ?? 0) + 1 })
      .select("id")
      .single();
    if (error) return fail(dbError(error, t), t);
    refreshCatalog();
    return { ok: true, data: { id: data.id as string } };
  } catch (e) {
    return fail(e, t);
  }
}

export async function deleteDestination(id: string): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("shipping_destinations").delete().eq("id", id);
    if (error) return fail(dbError(error, t), t);
    refreshCatalog();
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}

/* ---------------------------------------------------------------- add-ons */

export interface AddonInput {
  id?: string;
  group_type: AddonGroup;
  key?: string;
  model_slug?: string | null;
  label_en: string;
  label_de: string;
  label_ar: string;
  price_delta: number;
  price_mode: "fixed" | "percent";
  hex_color?: string | null;
  meta?: Record<string, unknown>;
}

const row_name = (n: unknown) => (typeof n === "string" ? n.trim() : "");

const GROUPS = ["hull_color", "interior", "engine", "navigation"] as const;

export async function saveAddon(input: AddonInput): Promise<ActionResult<{ id: string }>> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const group = oneOf(t, input.group_type, GROUPS, t.errors.f.group);
    const hex = input.hex_color ? text(t, input.hex_color, t.errors.f.name, { max: 7 }) : null;
    if (hex && !/^#[0-9a-f]{6}$/i.test(hex)) throw new Error("");

    const isEngine = group === "engine";
    const labelDe = isEngine ? "" : text(t, input.label_de, t.errors.f.labelDe, { max: 160 }) || text(t, input.label_en, t.errors.f.name, { required: true, max: 160 });
    let labelEn = isEngine ? text(t, input.label_en, t.errors.f.name, { required: true, max: 160 }) : text(t, input.label_en, t.errors.f.name, { max: 160 });
    let labelAr = text(t, input.label_ar, t.errors.f.labelAr, { max: 160 });
    let warning: string | undefined;
    const meta: Record<string, unknown> = {};
    const incoming = input.meta ?? {};
    if (group === "engine" && incoming.hp !== undefined) meta.hp = num(t, incoming.hp, t.errors.f.hp, { max: 20000 });
    if (group !== "engine") {
      meta.label_fr = text(t, incoming.label_fr, t.errors.f.labelFr, { max: 160 });
      meta.label_it = text(t, incoming.label_it, t.errors.f.labelIt, { max: 160 });
    }
    if (group === "navigation") meta.hardware = text(t, incoming.hardware, t.errors.f.hardware, { max: 400 });
    if (group === "interior" && Array.isArray(incoming.swatches)) meta.swatches = (incoming.swatches as unknown[]).slice(0, 2).map(String);
    if (group === "hull_color") {
      if (typeof incoming.light === "string") meta.light = incoming.light;
      if (typeof incoming.dark === "string") meta.dark = incoming.dark;
    }

    if (!isEngine) {
      let germanChanged = !input.id;
      if (input.id) {
        const { data: cur } = await supabase.from("config_addons").select("label_de").eq("id", input.id).single();
        germanChanged = (cur?.label_de ?? "") !== labelDe;
      }
      const tr = await autoTranslate(
        labelDe,
        { en: labelEn, ar: labelAr, fr: String(meta.label_fr ?? ""), it: String(meta.label_it ?? "") },
        germanChanged,
      );
      labelEn = tr.values.en || labelDe;
      labelAr = tr.values.ar || labelDe;
      meta.label_fr = tr.values.fr ?? "";
      meta.label_it = tr.values.it ?? "";
      if (tr.failed) warning = t.errors.translateFailed;
    } else {
      labelAr = labelEn;
    }

    const row = {
      group_type: group,
      label_en: labelEn,
      label_de: isEngine ? labelEn : labelDe,
      label_ar: labelAr || labelEn,
      price_delta: num(t, input.price_delta, t.errors.f.price, { min: -1e9, max: 1e9 }),
      price_mode: group === "hull_color" || group === "interior" ? oneOf(t, input.price_mode, ["fixed", "percent"] as const, t.errors.f.priceType) : "fixed",
      hex_color: hex,
      meta,
    };

    if (input.id) {
      // Keep meta keys we do not edit here (e.g. hull light/dark tones) intact.
      const { data: current } = await supabase.from("config_addons").select("meta").eq("id", input.id).single();
      const { error } = await supabase
        .from("config_addons")
        .update({ ...row, meta: { ...((current?.meta as Record<string, unknown>) ?? {}), ...meta } })
        .eq("id", input.id);
      if (error) return fail(dbError(error, t), t);
      refreshCatalog();
      return { ok: true, data: { id: input.id }, warning };
    }

    const modelSlug = group === "engine" ? text(t, input.model_slug, t.errors.f.yacht, { required: true, max: 60 }) : null;
    const { data: last } = await supabase
      .from("config_addons")
      .select("sort_order")
      .eq("group_type", group)
      .order("sort_order", { ascending: false })
      .limit(1);
    const base = labelEn.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "option";
    const { data, error } = await supabase
      .from("config_addons")
      .insert({
        ...row,
        key: `${base}-${Date.now().toString(36)}`,
        model_slug: modelSlug,
        sort_order: (last?.[0]?.sort_order ?? 0) + 1,
      })
      .select("id")
      .single();
    if (error) return fail(dbError(error, t), t);
    refreshCatalog();
    return { ok: true, data: { id: data.id as string }, warning };
  } catch (e) {
    return fail(e, t);
  }
}

export async function deleteAddon(id: string): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("config_addons").delete().eq("id", id);
    if (error) return fail(dbError(error, t), t);
    refreshCatalog();
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}

/* --------------------------------------------------------------- settings */

export interface SettingsInput {
  eu_markup_percent: number;
  dubai_daily_charter_rate: number;
  marbella_daily_charter_rate: number;
  croatia_daily_charter_rate: number;
  whatsapp_number: string;
}

export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const whatsapp = text(t, input.whatsapp_number, t.errors.f.whatsappNumber, { required: true, max: 24 }).replace(/\D/g, "");
    if (whatsapp.length < 7) throw new Error(t.errors.whatsapp);
    const { error } = await supabase.from("site_settings").upsert({
      id: 1,
      eu_markup_percent: num(t, input.eu_markup_percent, t.errors.f.markup, { max: 500 }),
      dubai_daily_charter_rate: num(t, input.dubai_daily_charter_rate, t.errors.f.dubai, { max: 1e6 }),
      marbella_daily_charter_rate: num(t, input.marbella_daily_charter_rate, t.errors.f.marbella, { max: 1e6 }),
      croatia_daily_charter_rate: num(t, input.croatia_daily_charter_rate, t.errors.f.croatia, { max: 1e6 }),
      whatsapp_number: whatsapp,
    });
    if (error) return fail(dbError(error, t), t);
    refreshCatalog();
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}


/* ---------------------------------------------------------- translation tools */

/** Live translation for the editor ("Jetzt übersetzen") — nothing is saved. */
export async function translatePreview(
  german: string,
  langs: Target[],
  name?: string,
): Promise<ActionResult<Partial<Record<Target, string>>>> {
  const { t } = await getT();
  try {
    await requireAdmin();
    const de = text(t, german, t.errors.f.descDe, { max: 4000, required: true });
    const wanted = langs.filter((l) => (TARGETS as readonly string[]).includes(l));
    const done = await translateGerman(de, wanted, name ? [name] : []);
    if (wanted.some((l) => !done[l])) return { ok: true, data: done, warning: t.errors.translateFailed };
    return { ok: true, data: done };
  } catch (e) {
    return fail(e, t);
  }
}

/** Fills every empty translation of existing yachts and add-ons (never overwrites existing text). */
export async function translateMissing(): Promise<ActionResult<{ filled: number }>> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    let filled = 0;
    let failed = false;

    const { data: yachts, error } = await supabase.from("yachts").select("id, name, description_de, description_en, description_ar, specs");
    if (error) return fail(dbError(error, t), t);
    for (const y of yachts ?? []) {
      const sp = { ...((y.specs ?? {}) as Record<string, unknown>) };
      const tr = await autoTranslate(
        y.description_de ?? "",
        { en: y.description_en ?? "", ar: y.description_ar ?? "", fr: String(sp.description_fr ?? ""), it: String(sp.description_it ?? "") },
        false,
        [y.name],
      );
      failed ||= tr.failed;
      if (!tr.translated.length) continue;
      const meta = parseMeta(sp.tr_meta);
      for (const l of tr.translated) meta[l] = "a";
      sp.description_fr = tr.values.fr ?? "";
      sp.description_it = tr.values.it ?? "";
      sp.tr_meta = stringifyMeta(meta);
      const { error: e2 } = await supabase
        .from("yachts")
        .update({ description_en: tr.values.en ?? "", description_ar: tr.values.ar ?? "", specs: sp })
        .eq("id", y.id);
      if (e2) return fail(dbError(e2, t), t);
      filled += tr.translated.length;
    }

    const { data: addons } = await supabase.from("config_addons").select("id, label_en, label_de, label_ar, meta").neq("group_type", "engine");
    for (const a of addons ?? []) {
      const m = { ...((a.meta ?? {}) as Record<string, unknown>) };
      const de = a.label_de || a.label_en;
      const tr = await autoTranslate(de, { en: a.label_en ?? "", ar: a.label_ar ?? "", fr: String(m.label_fr ?? ""), it: String(m.label_it ?? "") }, false);
      failed ||= tr.failed;
      const only = tr.translated.filter((l) => l === "fr" || l === "it");
      if (!only.length) continue;
      m.label_fr = tr.values.fr ?? "";
      m.label_it = tr.values.it ?? "";
      const { error: e3 } = await supabase.from("config_addons").update({ meta: m }).eq("id", a.id);
      if (e3) return fail(dbError(e3, t), t);
      filled += only.length;
    }

    refreshCatalog();
    return { ok: true, data: { filled }, warning: failed ? t.errors.translateFailed : undefined };
  } catch (e) {
    return fail(e, t);
  }
}


/* ----------------------------------------------------------- push devices */

export interface PushSubscriptionInput {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export async function savePushSubscription(sub: PushSubscriptionInput): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase, user } = await requireAdmin();
    if (!sub?.endpoint?.startsWith("https://") || !sub.keys?.p256dh || !sub.keys?.auth) throw new Error(t.errors.generic);
    const { error } = await supabase.from("push_subscriptions").upsert(
      { endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, user_email: user.email ?? "" },
      { onConflict: "endpoint" },
    );
    if (error) return fail(dbError(error, t), t);
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}

export async function removePushSubscription(endpoint: string): Promise<ActionResult> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
    if (error) return fail(dbError(error, t), t);
    return { ok: true };
  } catch (e) {
    return fail(e, t);
  }
}


/** Latest inquiries, polled by the open dashboard as a delivery guarantee next to Realtime. */
export async function inquiryPulse(): Promise<
  ActionResult<{ id: string; client_name: string; selected_yacht: string; estimated_total: number; created_at: string }[]>
> {
  const { t } = await getT();
  try {
    const { supabase } = await requireAdmin();
    const { data, error } = await supabase
      .from("inquiries")
      .select("id, client_name, selected_yacht, estimated_total, created_at")
      .order("created_at", { ascending: false })
      .limit(10);
    if (error) return fail(dbError(error, t), t);
    return { ok: true, data: (data ?? []).map((r) => ({ ...r, estimated_total: Number(r.estimated_total) })) };
  } catch (e) {
    return fail(e, t);
  }
}
