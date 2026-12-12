import {
  HULLS,
  LOCALES,
  TRIMS,
  WHATSAPP_DISPLAY,
  formatEUR,
  formatNumber,
  formatPercent,
  type Configuration,
  type Lang,
  type Quote,
} from "@/lib/data";
import type { Dict } from "@/lib/i18n";

export interface Client {
  name: string;
  email: string;
  contact: string;
}

export interface OfferMeta {
  reference: string;
  issued: number;
}

export interface OfferRow {
  label: string;
  value: string;
  emphasis?: "subtotal" | "total" | "saving";
}

export interface OfferDocument {
  title: string;
  indicative: string;
  meta: OfferRow[];
  client: OfferRow[];
  vessel: OfferRow[];
  pricing: OfferRow[];
  delivery: OfferRow[];
  headings: { client: string; vessel: string; pricing: string; delivery: string; consultant: string };
  terms: string;
  consultant: { name: string; role: string; phone: string };
  dir: "ltr" | "rtl";
  lang: Lang;
}

export function createOfferMeta(): OfferMeta {
  const now = Date.now();
  const d = new Date(now);
  const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const serial = String(Math.floor(1000 + Math.random() * 9000));
  return { reference: `YI-${stamp}-${serial}`, issued: now };
}

export function buildOffer(config: Configuration, q: Quote, client: Client, meta: OfferMeta, t: Dict, lang: Lang): OfferDocument {
  const eur = (v: number) => formatEUR(v, lang);
  const date = (ms: number) => new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", numberingSystem: "latn" }).format(ms);
  const c = t.config;
  const hull = HULLS.find((h) => h.id === config.hull)!;
  const trim = TRIMS.find((x) => x.id === config.trim)!;
  const port = c.ports[q.port.id];
  const add = (v: number) => (v === 0 ? c.included : `+ ${eur(v)}`);

  return {
    title: t.offer.title,
    indicative: t.offer.indicative,
    dir: t.dir,
    lang,
    meta: [
      { label: t.offer.reference, value: meta.reference },
      { label: t.offer.date, value: date(meta.issued) },
      { label: t.offer.validUntil, value: date(meta.issued + 14 * 86_400_000) },
    ],
    client: [
      { label: t.offer.name, value: client.name },
      { label: t.offer.email, value: client.email },
      { label: t.offer.contact, value: client.contact },
    ],
    vessel: [
      { label: c.steps.model, value: `${q.model.code} ${q.model.name} · ${formatNumber(q.model.lengthM, lang, 1)} m / ${q.model.lengthFt} ft · CE ${q.model.ceCategory}` },
      { label: c.steps.hull, value: `${c.hulls[hull.id]} — ${c.hullFinish[hull.id]}` },
      { label: c.steps.interior, value: c.trims[trim.id] },
      { label: c.steps.engine, value: `2 × ${q.engine.name} · ${q.engine.hp} HP` },
      { label: c.steps.navigation, value: `${c.navTiers[q.nav.id]} — ${q.nav.hardware}` },
      { label: c.steps.port, value: `${port.city}, ${port.country}` },
    ],
    pricing: [
      { label: c.baseVessel, value: eur(q.base) },
      { label: c.hullLine, value: add(q.hull) },
      { label: c.interiorLine, value: add(q.trim) },
      { label: c.engineLine, value: add(q.engine.price) },
      { label: c.navLine, value: add(q.nav.price) },
      { label: c.vesselSubtotal, value: eur(q.vessel), emphasis: "subtotal" },
      { label: c.freight, value: eur(q.freight) },
      { label: c.insurance, value: eur(q.insurance) },
      { label: c.handling, value: eur(q.handling) },
      { label: `${c.duty} · ${formatPercent(q.port.dutyRate * 100, lang, 1)}`, value: eur(q.duty) },
      { label: c.landed, value: eur(q.landed), emphasis: "total" },
      { label: c.euEquivalent, value: eur(q.euEquivalent) },
      { label: c.youSave, value: eur(q.saving), emphasis: "saving" },
    ],
    delivery: [
      { label: c.shippingMethod, value: c.methods[q.model.method] },
      { label: c.route, value: `${c.routeFrom} → ${port.via} → ${port.city}` },
      { label: c.eta, value: `${c.week} ${q.port.totalWeeks} · ~${q.port.totalWeeks} ${c.weeks}` },
    ],
    headings: {
      client: t.offer.preparedFor,
      vessel: t.offer.vessel,
      pricing: t.offer.pricing,
      delivery: t.offer.delivery,
      consultant: t.offer.consultant,
    },
    terms: t.offer.terms,
    consultant: { name: "Yacht International", role: t.offer.consultantRole, phone: WHATSAPP_DISPLAY },
  };
}

export function offerWhatsappMessage(doc: OfferDocument, intro: string, clientLabel: string) {
  const ref = doc.meta[0];
  const lines = [
    intro,
    "",
    `${ref.label}: ${ref.value}`,
    `${clientLabel}: ${doc.client.map((r) => r.value).join(" · ")}`,
    "",
    ...doc.vessel.map((r) => `• ${r.label}: ${r.value}`),
    "",
    ...doc.pricing.filter((r) => r.emphasis).map((r) => `${r.label}: ${r.value}`),
    ...doc.delivery.map((r) => `${r.label}: ${r.value}`),
  ];
  return lines.join("\n");
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

export function offerHtml(doc: OfferDocument) {
  const rows = (items: OfferRow[]) =>
    items
      .map(
        (r) =>
          `<tr class="${r.emphasis ?? ""}"><td>${esc(r.label)}</td><td class="v">${esc(r.value)}</td></tr>`,
      )
      .join("");
  const section = (title: string, items: OfferRow[]) =>
    `<h2>${esc(title)}</h2><table>${rows(items)}</table>`;

  return `<!doctype html>
<html lang="${doc.lang}" dir="${doc.dir}">
<head>
<meta charset="utf-8" />
<title>${esc(doc.title)} · ${esc(doc.meta[0].value)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Plus+Jakarta+Sans:wght@400;600&family=Tajawal:wght@400;700&display=swap" rel="stylesheet" />
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #e9e5da; font-family: "Plus Jakarta Sans", "Tajawal", system-ui, sans-serif; color: #0b1220; }
  .sheet { max-width: 820px; margin: 32px auto; background: #fbf8f1; padding: 56px 60px; box-shadow: 0 30px 80px -30px rgba(0,0,0,.35); border-top: 4px solid #d4af37; }
  header { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; border-bottom: 1px solid #d4af37; padding-bottom: 24px; }
  .brand { font-family: Cinzel, serif; letter-spacing: .28em; font-size: 22px; color: #0b1220; }
  .brand small { display: block; font-size: 10px; letter-spacing: .5em; color: #8a6d1d; margin-top: 6px; }
  .doc-title { font-family: Cinzel, "Tajawal", serif; font-size: 18px; letter-spacing: .12em; text-align: end; }
  .doc-title small { display: block; font-family: inherit; font-size: 10px; letter-spacing: .3em; color: #8a6d1d; text-transform: uppercase; margin-top: 6px; }
  .meta { display: flex; gap: 32px; margin: 20px 0 8px; font-size: 12px; color: #4a5468; }
  .meta b { display: block; color: #0b1220; font-size: 13px; margin-top: 2px; }
  h2 { font-family: Cinzel, "Tajawal", serif; font-size: 12px; letter-spacing: .3em; color: #8a6d1d; text-transform: uppercase; margin: 32px 0 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  td { padding: 9px 0; border-bottom: 1px solid #ebe4d2; vertical-align: top; }
  td.v { text-align: end; font-weight: 600; padding-inline-start: 24px; }
  tr.subtotal td { border-top: 1px solid #c9b77a; font-weight: 700; }
  tr.total td { font-family: Cinzel, "Tajawal", serif; font-size: 16px; border-top: 2px solid #d4af37; border-bottom: 2px solid #d4af37; padding: 14px 0; }
  tr.saving td { color: #8a6d1d; font-weight: 700; }
  .terms { margin-top: 32px; font-size: 11px; line-height: 1.7; color: #5b6478; }
  footer { margin-top: 36px; display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #ebe4d2; padding-top: 20px; font-size: 12px; }
  .sig { font-family: Cinzel, serif; font-size: 20px; letter-spacing: .1em; }
  @media print { body { background: #fff; } .sheet { margin: 0; box-shadow: none; padding: 0; } }
</style>
</head>
<body>
<div class="sheet">
  <header>
    <div class="brand" dir="ltr">YACHT INTERNATIONAL<small>BESPOKE MARITIME BROKERAGE</small></div>
    <div class="doc-title">${esc(doc.title)}<small>${esc(doc.indicative)}</small></div>
  </header>
  <div class="meta">${doc.meta.map((m) => `<div>${esc(m.label)}<b>${esc(m.value)}</b></div>`).join("")}</div>
  ${section(doc.headings.client, doc.client)}
  ${section(doc.headings.vessel, doc.vessel)}
  ${section(doc.headings.pricing, doc.pricing)}
  ${section(doc.headings.delivery, doc.delivery)}
  <p class="terms">${esc(doc.terms)}</p>
  <footer>
    <div>${esc(doc.headings.consultant)}<div class="sig">${esc(doc.consultant.name)}</div>${esc(doc.consultant.role)}</div>
    <div dir="ltr">WhatsApp / Telegram ${esc(doc.consultant.phone)}</div>
  </footer>
</div>
</body>
</html>`;
}

export function downloadOffer(doc: OfferDocument) {
  const blob = new Blob([offerHtml(doc)], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Yacht-International-Offer-${doc.meta[0].value}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
