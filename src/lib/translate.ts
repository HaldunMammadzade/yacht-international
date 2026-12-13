import "server-only";

/**
 * Professional-grade German → EN / FR / IT / AR translation for the admin dashboard.
 *
 *  • Provider chain with automatic fall-through: DeepL → Google Cloud Translation → MyMemory (keyless, last resort).
 *  • Retries transient failures (429 / 5xx / timeouts) with back-off.
 *  • Protects brand names, model names and technical terms so they are never "translated"
 *    (DeepL via <keep> + ignore_tags, Google via translate="no").
 *  • Formal register for French / Italian, and a domain hint ("luxury motor yachts") for DeepL.
 */

export type Target = "en" | "fr" | "it" | "ar";
export const TARGETS: readonly Target[] = ["en", "fr", "it", "ar"];

/** Terms that must stay exactly as written in every language. */
const PROTECTED_TERMS = [
  "Yacht International",
  "MAERSK",
  "Flybridge",
  "Hardtop",
  "Bimini",
  "Joystick",
  "Seakeeper",
  "Zipwake",
  "Volvo Penta",
  "MAN",
  "Yanmar",
  "Cummins",
  "Caterpillar",
  "Garmin",
  "Raymarine",
  "Simrad",
  "Furuno",
  "Cruisair",
  "Kohler",
  "Onan",
  "Side-Power",
  "Webasto",
  "RO-RO",
  "RoRo",
  "Flat-Rack",
  "Flatrack",
  "WhatsApp",
  "Telegram",
  "CE",
  "HP",
  "kW",
  "kn",
  "kts",
  "nm",
];

const CONTEXT =
  "Marketing and technical description of a luxury motor yacht (new-build, direct from the shipyard) for an international yacht dealer. Keep a refined, professional tone. Nautical terminology.";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const timeout = () => AbortSignal.timeout(20000);

class ProviderError extends Error {
  constructor(
    message: string,
    readonly retryable = false,
  ) {
    super(message);
  }
}

async function http(url: string, init: RequestInit, name: string) {
  let last: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { ...init, signal: timeout() });
      if (res.ok) return res;
      const retryable = res.status === 429 || res.status >= 500;
      last = new ProviderError(`${name} ${res.status}`, retryable);
      if (!retryable) break;
    } catch (e) {
      last = new ProviderError(`${name} ${e instanceof Error ? e.message : "network"}`, true);
    }
    await wait(600 * 2 ** attempt);
  }
  throw last instanceof Error ? last : new ProviderError(`${name} failed`);
}

/* --------------------------------------------------------- protection */

const escapeXml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unescapeXml = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Wrap every protected term (longest first, whole words) with `open`/`close`. */
function protect(text: string, terms: string[], open: string, close: string) {
  const sorted = [...new Set(terms)].filter(Boolean).sort((a, b) => b.length - a.length);
  if (!sorted.length) return escapeXml(text);
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${sorted.map(escapeRe).join("|")})(?![\\p{L}\\p{N}])`, "gu");
  let out = "";
  let last = 0;
  for (const m of text.matchAll(re)) {
    out += escapeXml(text.slice(last, m.index)) + open + escapeXml(m[0]) + close;
    last = (m.index ?? 0) + m[0].length;
  }
  return out + escapeXml(text.slice(last));
}

/* ---------------------------------------------------------- providers */

type Provider = (text: string, target: Target, terms: string[]) => Promise<string>;

const deepl: Provider = async (text, target, terms) => {
  const key = process.env.DEEPL_API_KEY!;
  const host = key.endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com";
  const body: Record<string, unknown> = {
    text: [protect(text, terms, "<keep>", "</keep>")],
    source_lang: "DE",
    target_lang: target === "en" ? "EN-GB" : target.toUpperCase(),
    tag_handling: "xml",
    ignore_tags: ["keep"],
    preserve_formatting: true,
    context: CONTEXT,
  };
  if (target === "fr" || target === "it") body.formality = "prefer_more";
  const res = await http(
    `https://${host}/v2/translate`,
    { method: "POST", headers: { Authorization: `DeepL-Auth-Key ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(body) },
    "DeepL",
  );
  const out = ((await res.json()) as { translations?: { text: string }[] }).translations?.[0]?.text;
  if (!out) throw new ProviderError("DeepL empty");
  return unescapeXml(out.replace(/<\/?keep>/g, ""));
};

const google: Provider = async (text, target, terms) => {
  const key = process.env.GOOGLE_TRANSLATE_API_KEY!;
  const res = await http(
    `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(key)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: protect(text, terms, '<span translate="no">', "</span>").replace(/\n/g, "<br>"), source: "de", target, format: "html" }),
    },
    "Google",
  );
  const out = ((await res.json()) as { data?: { translations?: { translatedText: string }[] } }).data?.translations?.[0]?.translatedText;
  if (!out) throw new ProviderError("Google empty");
  return unescapeXml(out.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?span[^>]*>/gi, ""));
};

/** Pack sentences into chunks the free MyMemory endpoint accepts (≤ ~450 chars). */
function chunks(text: string, max = 450) {
  const parts = text.split(/(?<=[.!?\n])\s*/).filter(Boolean);
  const out: string[] = [];
  let cur = "";
  for (const p of parts) {
    if (cur && (cur + " " + p).length > max) {
      out.push(cur);
      cur = p;
    } else cur = cur ? `${cur} ${p}` : p;
  }
  if (cur) out.push(cur);
  return out.flatMap((c) => (c.length > max ? (c.match(new RegExp(`.{1,${max}}`, "g")) ?? [c]) : [c]));
}

const myMemory: Provider = async (text, target) => {
  const email = process.env.MYMEMORY_EMAIL ? `&de=${encodeURIComponent(process.env.MYMEMORY_EMAIL)}` : "";
  const pieces: string[] = [];
  for (const piece of chunks(text)) {
    const res = await http(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(piece)}&langpair=de|${target}${email}`, {}, "MyMemory");
    const json = (await res.json()) as { responseStatus?: number | string; responseData?: { translatedText?: string } };
    const out = json.responseData?.translatedText;
    if (!out || Number(json.responseStatus) !== 200 || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) throw new ProviderError("MyMemory refused");
    pieces.push(unescapeXml(out));
  }
  return pieces.join(" ");
};

function chain(): { name: string; run: Provider }[] {
  const list: { name: string; run: Provider }[] = [];
  if (process.env.DEEPL_API_KEY) list.push({ name: "deepl", run: deepl });
  if (process.env.GOOGLE_TRANSLATE_API_KEY) list.push({ name: "google", run: google });
  list.push({ name: "mymemory", run: myMemory });
  return list;
}

/** Which engine will be used first (shown to the owner so quality expectations are clear). */
export const translationEngine = () => chain()[0].name as "deepl" | "google" | "mymemory";

async function translateOne(text: string, target: Target, terms: string[]) {
  let error: unknown;
  for (const p of chain()) {
    try {
      const out = (await p.run(text, target, terms)).trim();
      if (out) return out;
    } catch (e) {
      error = e;
    }
  }
  throw error instanceof Error ? error : new Error("translation failed");
}

/**
 * Translates German text into the requested languages. Languages that fail are left out of the result.
 * `extraTerms` are additional names to keep verbatim (e.g. the yacht's own model name).
 */
export async function translateGerman(
  text: string,
  targets: readonly Target[],
  extraTerms: readonly string[] = [],
): Promise<Partial<Record<Target, string>>> {
  const clean = text.trim();
  if (!clean || targets.length === 0) return {};
  const terms = [...PROTECTED_TERMS, ...extraTerms.filter((t) => t.trim().length > 1)];
  const settled = await Promise.allSettled(targets.map((t) => translateOne(clean, t, terms)));
  const out: Partial<Record<Target, string>> = {};
  settled.forEach((r, i) => {
    if (r.status === "fulfilled") out[targets[i]] = r.value;
  });
  return out;
}
