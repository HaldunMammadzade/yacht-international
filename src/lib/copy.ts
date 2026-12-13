import { labelFor, type Lang, type YachtModel } from "./data";
import type { Dict } from "./i18n";

/**
 * Marketing copy for a yacht. The built-in dictionaries carry FR/IT and the default models;
 * descriptions entered in the admin (EN/DE/AR) take precedence for those languages.
 */
export function modelCopy(t: Dict, m: YachtModel, lang: Lang) {
  const base = t.fleet.models[m.id];
  const custom = m.description?.[lang];
  return {
    tagline: custom || base?.tagline || m.description?.en || "",
    hull: base?.hull ?? [],
    interior: base?.interior ?? [],
  };
}

type Item = { id: string; labels?: Partial<Record<"en" | "de" | "ar", string>> };

/** Built-in translations win for the default options; admin-created options use their own labels. */
export const hullLabel = (t: Dict, h: Item, lang: Lang) => t.config.hulls[h.id] ?? labelFor(h.labels, lang, h.id);
export const trimLabel = (t: Dict, x: Item, lang: Lang) => t.config.trims[x.id] ?? labelFor(x.labels, lang, x.id);
export const navLabel = (t: Dict, n: Item, lang: Lang) => t.config.navTiers[n.id] ?? labelFor(n.labels, lang, n.id);
/** Only the three built-in tiers have a translated name; extra engine options show just the engine. */
export const engineTierLabel = (t: Dict, tier: string): string | undefined => t.config.engineTiers[tier];

export function portLabel(t: Dict, p: { id: string; city?: string; country?: string }) {
  const d = t.config.ports[p.id];
  return { city: d?.city ?? p.city ?? p.id, country: d?.country ?? p.country ?? "", via: d?.via ?? "MAERSK Line" };
}
