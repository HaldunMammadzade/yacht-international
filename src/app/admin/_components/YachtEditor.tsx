"use client";

import { useRef, useState, useTransition, type DragEvent } from "react";
import { ChevronDown, ImagePlus, Languages, Loader2, Star, Trash2, UploadCloud, X } from "lucide-react";
import type { YachtRow, YachtStatus } from "@/lib/types";
import { YACHT_BUCKET } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";
import { MAX_INPUT_BYTES, optimizeImage } from "@/lib/image-optimize";
import { removeStoredImage, saveYacht, translatePreview, type YachtInput } from "../actions";
import { useToast } from "./toast";
import { useAdmin } from "../_i18n/provider";
import { Button, Field, Input, Select, Textarea, cx } from "./ui";

const LANG_TABS = [
  { id: "de", label: "Deutsch" },
  { id: "en", label: "English" },
  { id: "fr", label: "Français" },
  { id: "it", label: "Italiano" },
  { id: "ar", label: "العربية" },
] as const;

const SPEC_FIELDS: { key: string; unit?: string }[] = [
  { key: "beam_m", unit: "m" },
  { key: "draft_m", unit: "m" },
  { key: "displacement_t", unit: "t" },
  { key: "fuel_l", unit: "L" },
  { key: "water_l", unit: "L" },
  { key: "guests_day" },
  { key: "guests_night" },
  { key: "cabins" },
  { key: "berths" },
  { key: "crew_cabins" },
  { key: "cruise_kn", unit: "kn" },
  { key: "range_nm", unit: "nm" },
  { key: "engine_hp", unit: "PS" },
  { key: "shipping_factor" },
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

interface Draft {
  name: string;
  slug: string;
  category: string;
  status: YachtStatus;
  ce_category: string;
  is_featured: boolean;
  base_price: string;
  length_meters: string;
  max_speed: string;
  engines: string;
  images: string[];
  specs: Record<string, string>;
  description_en: string;
  description_de: string;
  description_ar: string;
}

function toDraft(y: YachtRow | null): Draft {
  const specs: Record<string, string> = {};
  for (const [k, v] of Object.entries(y?.specs ?? {})) specs[k] = v === null || v === undefined ? "" : String(v);
  return {
    name: y?.name ?? "",
    slug: y?.slug ?? "",
    category: y?.category ?? "fly",
    status: y?.status ?? "active",
    ce_category: y?.ce_category ?? "B",
    is_featured: y?.is_featured ?? false,
    base_price: y ? String(Number(y.base_price)) : "",
    length_meters: y ? String(Number(y.length_meters)) : "",
    max_speed: y ? String(Number(y.max_speed)) : "",
    engines: y?.engines ?? "",
    images: y?.images ?? [],
    specs: { method: "roro", image_position: "50% 50%", ...specs },
    description_en: y?.description_en ?? "",
    description_de: y?.description_de ?? "",
    description_ar: y?.description_ar ?? "",
  };
}

export function YachtEditor({ yacht, onClose }: { yacht: YachtRow | null; onClose: () => void }) {
  const { t } = useAdmin();
  const e8 = t.editor;
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState<Draft>(() => toDraft(yacht));
  const [slugTouched, setSlugTouched] = useState(Boolean(yacht));
  const [showTr, setShowTr] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const uploaded = useRef<string[]>([]); // uploaded during this session (cleaned up if the editor is cancelled)
  const removed = useRef<string[]>([]); // removed from the gallery (deleted from Storage once saved)
  const fileInput = useRef<HTMLInputElement>(null);

  const patch = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));
  const setSpec = (key: string, value: string) => setDraft((d) => ({ ...d, specs: { ...d.specs, [key]: value } }));

  /* ------------------------------------------------------------ photos */
  const upload = async (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (images.length < files.length) toast.error(e8.onlyImages);
    const valid = images.filter((f) => {
      if (f.size > MAX_INPUT_BYTES) {
        toast.error(e8.tooLarge(f.name));
        return false;
      }
      return true;
    });
    if (!valid.length) return;

    const supabase = createClient();
    const folder = draft.slug || slugify(draft.name) || "new";
    setUploading((n) => n + valid.length);

    await Promise.all(
      valid.map(async (original) => {
        let file: File;
        try {
          file = await optimizeImage(original); // resize for the website, keep quality
        } catch {
          toast.error(e8.unreadable(original.name));
          setUploading((n) => n - 1);
          return;
        }
        const safe = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-60);
        const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safe}`;
        const { error } = await supabase.storage.from(YACHT_BUCKET).upload(path, file, { cacheControl: "31536000", upsert: false });
        if (error) {
          toast.error(e8.uploadFailed(file.name, error.message));
        } else {
          const { data } = supabase.storage.from(YACHT_BUCKET).getPublicUrl(path);
          uploaded.current.push(data.publicUrl);
          setDraft((d) => ({ ...d, images: [...d.images, data.publicUrl] }));
        }
        setUploading((n) => n - 1);
      }),
    );
  };

  const onDropFiles = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) void upload(Array.from(e.dataTransfer.files));
  };

  const removeImage = (url: string) => {
    removed.current.push(url);
    patch({ images: draft.images.filter((u) => u !== url) });
  };

  const makeCover = (index: number) => {
    const images = [...draft.images];
    const [cover] = images.splice(index, 1);
    patch({ images: [cover, ...images] });
  };

  const reorder = (to: number) => {
    if (dragIndex === null || dragIndex === to) return;
    const images = [...draft.images];
    const [moved] = images.splice(dragIndex, 1);
    images.splice(to, 0, moved);
    patch({ images });
    setDragIndex(to);
  };

  /* -------------------------------------------------------------- save */
  const close = () => {
    // Throw away photos that were uploaded but never saved with this yacht.
    const kept = new Set(yacht?.images ?? []);
    uploaded.current.filter((u) => !kept.has(u)).forEach((u) => void removeStoredImage(u));
    onClose();
  };

  const submit = () => {
    if (uploading) return toast.error(e8.waitUpload);
    const input: YachtInput = {
      id: yacht?.id,
      name: draft.name,
      slug: draft.slug || slugify(draft.name),
      category: draft.category,
      base_price: Number(draft.base_price || 0),
      length_meters: Number(draft.length_meters || 0),
      engines: draft.engines,
      max_speed: Number(draft.max_speed || 0),
      ce_category: draft.ce_category,
      is_featured: draft.is_featured,
      status: draft.status,
      images: draft.images,
      specs: draft.specs,
      description_en: draft.description_en,
      description_de: draft.description_de,
      description_ar: draft.description_ar,
    };
    startTransition(async () => {
      const res = await saveYacht(input);
      if (!res.ok) return toast.error(res.error);
      removed.current.filter((u) => !draft.images.includes(u)).forEach((u) => void removeStoredImage(u));
      uploaded.current = [];
      if (res.warning) toast.error(res.warning);
      else toast.success(yacht ? e8.savedLive : e8.added);
      onClose();
    });
  };

  const [translating, setTranslating] = useState<string | null>(null);
  const meta = Object.fromEntries(
    String(draft.specs.tr_meta ?? "")
      .split(",")
      .map((p) => p.split(":")),
  ) as Record<string, string>;
  const [trInitial] = useState(() => ({
    en: draft.description_en,
    ar: draft.description_ar,
    fr: draft.specs.description_fr ?? "",
    it: draft.specs.description_it ?? "",
  }));
  const trValue = (l: "en" | "fr" | "it" | "ar") => (l === "fr" || l === "it" ? (draft.specs[`description_${l}`] ?? "") : draft[`description_${l}` as "description_en" | "description_ar"]);
  const setTr = (l: "en" | "fr" | "it" | "ar", v: string) =>
    l === "fr" || l === "it" ? patch({ specs: { ...draft.specs, [`description_${l}`]: v } }) : patch({ [`description_${l}`]: v } as Partial<Draft>);
  const translateNow = async (langs: ("en" | "fr" | "it" | "ar")[]) => {
    if (!draft.description_de.trim()) return toast.error(e8.trNeedGerman);
    setTranslating(langs.length === 1 ? langs[0] : "all");
    const res = await translatePreview(draft.description_de, langs, draft.name);
    setTranslating(null);
    if (!res.ok) return toast.error(res.error);
    const out = res.data ?? {};
    setDraft((d) => {
      const specs = { ...d.specs };
      const next: Draft = { ...d, specs };
      for (const l of langs) {
        const v = out[l];
        if (!v) continue;
        if (l === "fr" || l === "it") specs[`description_${l}`] = v;
        else next[`description_${l}` as "description_en" | "description_ar"] = v;
      }
      return next;
    });
    if (res.warning) toast.error(res.warning);
    else toast.success(e8.trDoneHint);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={yacht ? yacht.name : e8.addTitle}>
      <div className="absolute inset-0 animate-[fade-in_0.2s_ease] bg-black/60 backdrop-blur-[2px]" onClick={close} />
      <div className="relative flex h-full w-full max-w-[680px] flex-col bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 sm:px-6 sm:py-4">
          <div>
            <h2 className="text-[17px] font-semibold text-slate-900">{yacht ? yacht.name : e8.addTitle}</h2>
            <p className="text-[13px] text-slate-500">{yacht ? e8.editSubtitle : e8.addSubtitle}</p>
          </div>
          <Button variant="ghost" onClick={close} aria-label={t.common.close} className="px-2">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex-1 space-y-9 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          {/* Basics */}
          <Section title={e8.secBasics}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={e8.name}>
                <Input
                  value={draft.name}
                  placeholder={e8.namePh}
                  onChange={(e) => patch({ name: e.target.value, ...(slugTouched ? {} : { slug: slugify(e.target.value) }) })}
                />
              </Field>
              <Field label={e8.slug} hint={yacht ? e8.slugHintFixed : e8.slugHintNew}>
                <Input
                  value={draft.slug}
                  disabled={Boolean(yacht)}
                  onChange={(e) => {
                    setSlugTouched(true);
                    patch({ slug: slugify(e.target.value) });
                  }}
                />
              </Field>
              <Field label={e8.code} hint={e8.codeHint}>
                <Input value={draft.specs.code ?? ""} onChange={(e) => setSpec("code", e.target.value)} placeholder="YI-58" />
              </Field>
              <Field label={e8.category}>
                <Select value={draft.category} onChange={(e) => patch({ category: e.target.value })}>
                  <option value="sport">{e8.catSport}</option>
                  <option value="coupe">{e8.catCoupe}</option>
                  <option value="fly">{e8.catFly}</option>
                  <option value="trideck">{e8.catTrideck}</option>
                </Select>
              </Field>
              <Field label={e8.status}>
                <Select value={draft.status} onChange={(e) => patch({ status: e.target.value as YachtStatus })}>
                  <option value="active">{e8.statusActive}</option>
                  <option value="sold">{e8.statusSold}</option>
                  <option value="off_market">{e8.statusOff}</option>
                </Select>
              </Field>
              <Field label={e8.ce} hint={e8.ceHint}>
                <Select value={draft.ce_category} onChange={(e) => patch({ ce_category: e.target.value })}>
                  {["A", "B", "C", "D"].map((c) => (
                    <option key={c} value={c}>
                      {e8.ceOption(c)}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[14px] text-slate-700">
              <input type="checkbox" checked={draft.is_featured} onChange={(e) => patch({ is_featured: e.target.checked })} className="h-4 w-4 rounded border-slate-300 accent-[#d4af37]" />
              <Star className="h-4 w-4 text-amber-500" /> {e8.featured}
            </label>
          </Section>

          {/* Price & performance */}
          <Section title={e8.secPrice}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={e8.price} hint={e8.priceHint}>
                <Input inputMode="numeric" value={draft.base_price} onChange={(e) => patch({ base_price: e.target.value.replace(/[^\d.]/g, "") })} placeholder="430000" />
              </Field>
              <Field label={e8.length}>
                <Input inputMode="decimal" value={draft.length_meters} onChange={(e) => patch({ length_meters: e.target.value.replace(/[^\d.]/g, "") })} placeholder="17.7" />
              </Field>
              <Field label={e8.speed}>
                <Input inputMode="decimal" value={draft.max_speed} onChange={(e) => patch({ max_speed: e.target.value.replace(/[^\d.]/g, "") })} placeholder="31" />
              </Field>
            </div>
            <Field label={e8.engines} className="mt-4" hint={e8.enginesHint}>
              <Input value={draft.engines} onChange={(e) => patch({ engines: e.target.value })} placeholder="2 × MAN i6-800" />
            </Field>
          </Section>

          {/* Photos */}
          <Section title={e8.secPhotos} description={e8.photosHint}>
            <div
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes("Files")) {
                  e.preventDefault();
                  setDragOver(true);
                }
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDropFiles}
              className={cx(
                "rounded-2xl border-2 border-dashed p-6 text-center transition",
                dragOver ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-slate-50/60",
              )}
            >
              <UploadCloud className={cx("mx-auto h-8 w-8", dragOver ? "text-blue-500" : "text-slate-400")} />
              <p className="mt-2 text-[14px] font-medium text-slate-700">{e8.dropHere}</p>
              <p className="text-[12.5px] text-slate-500">{e8.dropFormats}</p>
              <Button className="mt-3" onClick={() => fileInput.current?.click()}>
                <ImagePlus className="h-4 w-4" /> {e8.chooseFiles}
              </Button>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={(e) => {
                  if (e.target.files) void upload(Array.from(e.target.files));
                  e.target.value = "";
                }}
              />
            </div>

            {(draft.images.length > 0 || uploading > 0) && (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {draft.images.map((url, i) => (
                  <li
                    key={url}
                    draggable
                    onDragStart={() => setDragIndex(i)}
                    onDragOver={(e) => {
                      if (dragIndex !== null) {
                        e.preventDefault();
                        reorder(i);
                      }
                    }}
                    onDragEnd={() => setDragIndex(null)}
                    className={cx("group relative aspect-[4/3] cursor-grab overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200 active:cursor-grabbing", dragIndex === i && "opacity-40")}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" draggable={false} className="h-full w-full object-cover" />
                    {i === 0 && <span className="absolute top-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white">{e8.cover}</span>}
                    <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                      {i !== 0 ? (
                        <button onClick={() => makeCover(i)} className="cursor-pointer rounded-md bg-card/95 px-2 py-1 text-[11.5px] font-medium text-slate-800 hover:bg-card">
                          {e8.makeCover}
                        </button>
                      ) : (
                        <span />
                      )}
                      <button onClick={() => removeImage(url)} aria-label={e8.removePhoto} className="grid h-7 w-7 cursor-pointer place-items-center rounded-md bg-card/95 text-red-600 hover:bg-card">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
                {Array.from({ length: uploading }, (_, i) => (
                  <li key={`up-${i}`} className="grid aspect-[4/3] place-items-center rounded-xl bg-slate-100 ring-1 ring-slate-200">
                    <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* Descriptions */}
          <Section title={e8.secDescription} description={e8.descriptionHint}>
            <Textarea
              value={draft.description_de}
              onChange={(e) => patch({ description_de: e.target.value })}
              placeholder={e8.descPhDe}
              className="min-h-40"
              maxLength={4000}
            />
            <button
              type="button"
              onClick={() => setShowTr((v) => !v)}
              className="mt-3 flex min-h-11 w-full cursor-pointer items-center justify-between rounded-lg bg-slate-50 px-3.5 text-[13.5px] font-medium text-slate-700"
              aria-expanded={showTr}
            >
              {showTr ? e8.autoHide : e8.autoShow}
              <ChevronDown className={cx("h-4 w-4 transition", showTr && "rotate-180")} />
            </button>
            {showTr && (
              <div className="mt-3 space-y-4">
                <p className="text-[12.5px] leading-relaxed text-slate-500">{e8.autoNote}</p>
                <Button type="button" onClick={() => translateNow(["en", "fr", "it", "ar"])} disabled={translating !== null} className="w-full sm:w-auto">
                  {translating === "all" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />} {e8.trNow}
                </Button>
                {LANG_TABS.filter((l) => l.id !== "de").map((l) => {
                  const id = l.id as "en" | "fr" | "it" | "ar";
                  const value = trValue(id);
                  const changed = value !== trInitial[id];
                  const kind = !value ? "missing" : changed || meta[id] === "m" ? "manual" : "auto";
                  return (
                    <Field
                      key={id}
                      label={l.label}
                      right={
                        <span className="flex items-center gap-2">
                          <span
                            className={cx(
                              "rounded-full px-2 py-0.5 text-[11.5px] font-medium ring-1 ring-inset",
                              kind === "auto" && "bg-emerald-50 text-emerald-700 ring-emerald-200",
                              kind === "manual" && "bg-blue-50 text-blue-700 ring-blue-200",
                              kind === "missing" && "bg-amber-50 text-amber-700 ring-amber-200",
                            )}
                          >
                            {kind === "auto" ? e8.trAuto : kind === "manual" ? e8.trManual : e8.trMissing}
                          </span>
                          <button
                            type="button"
                            onClick={() => translateNow([id])}
                            disabled={translating !== null}
                            className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-md px-1.5 text-[12.5px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
                          >
                            {translating === id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5" />} {e8.trOne}
                          </button>
                        </span>
                      }
                    >
                      <Textarea dir={id === "ar" ? "rtl" : "ltr"} value={value} onChange={(e) => setTr(id, e.target.value)} className="min-h-28" maxLength={4000} />
                    </Field>
                  );
                })}
              </div>
            )}
          </Section>

          {/* Specs */}
          <Section title={e8.secSpecs} description={e8.specsHint}>
            <div className="grid gap-4 sm:grid-cols-3">
              {SPEC_FIELDS.map((f) => (
                <Field key={f.key} label={f.unit ? `${e8.spec[f.key]} (${f.unit})` : e8.spec[f.key]}>
                  <Input
                    inputMode="decimal"
                    value={draft.specs[f.key] ?? ""}
                    onChange={(e) => setSpec(f.key, e.target.value.replace(/[^\d.]/g, ""))}
                  />
                </Field>
              ))}
              <Field label={e8.shippingMethod}>
                <Select value={draft.specs.method ?? "roro"} onChange={(e) => setSpec("method", e.target.value)}>
                  <option value="roro">{e8.roro}</option>
                  <option value="flatrack">{e8.flatrack}</option>
                </Select>
              </Field>
              <Field label={e8.photoFocus} hint={e8.photoFocusHint}>
                <Input value={draft.specs.image_position ?? ""} onChange={(e) => setSpec("image_position", e.target.value)} />
              </Field>
            </div>
          </Section>

          <Section title={e8.secInternal} description={e8.internalHint}>
            <div className="grid gap-4">
              <Field label={e8.shipyard}>
                <Input value={draft.specs.shipyard ?? ""} onChange={(e) => setSpec("shipyard", e.target.value)} placeholder={e8.shipyardPh} />
              </Field>
              <Field label={e8.notes}>
                <Textarea value={draft.specs.notes ?? ""} onChange={(e) => setSpec("notes", e.target.value)} placeholder={e8.notesPh} maxLength={2000} className="min-h-24" />
              </Field>
            </div>
          </Section>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-card px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
          <Button variant="secondary" onClick={close} className="max-sm:flex-1">
            {e8.cancel}
          </Button>
          <Button variant="primary" onClick={submit} disabled={pending || !draft.name.trim()} className="max-sm:flex-[2]">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {yacht ? e8.saveChanges : e8.addYacht}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-[14px] font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-0.5 mb-3 text-[13px] text-slate-500">{description}</p>}
      <div className={description ? "" : "mt-3"}>{children}</div>
    </section>
  );
}
