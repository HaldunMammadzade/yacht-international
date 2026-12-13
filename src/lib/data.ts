export type Lang = "en" | "de" | "fr" | "it" | "ar";
export const LANGS: readonly Lang[] = ["en", "de", "fr", "it", "ar"];
/**
 * Ids are plain strings because the live catalog (Supabase) can contain yachts, add-ons and
 * destinations that did not exist when the default data below was written.
 */
export type ModelId = string;
export type HullId = string;
export type TrimId = string;
export type EngineTier = string;
export type NavId = string;
export type PortId = string;
export type Profile = "sport" | "coupe" | "fly" | "trideck";

/** Admin-editable labels (the website's built-in dictionaries cover FR / IT and all default items). */
export type Labels = Partial<Record<Lang, string>>;

export function labelFor(labels: Labels | undefined, lang: Lang, fallback = "") {
  if (!labels) return fallback;
  return labels[lang] || labels.en || fallback;
}

export const WHATSAPP_NUMBER = "4915115846203";
export const WHATSAPP_DISPLAY = "+49 151 15846203";
/** Same desk line as WhatsApp — opens a direct Telegram chat. */
export const TELEGRAM_NUMBER = WHATSAPP_NUMBER;
export const TELEGRAM_DISPLAY = WHATSAPP_DISPLAY;

export function whatsappLink(message: string, number: string = WHATSAPP_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Contact helpers bound to the desk number configured in the admin dashboard. */
export function contactFor(rawNumber: string) {
  const number = rawNumber.replace(/\D/g, "") || WHATSAPP_NUMBER;
  const display = number === WHATSAPP_NUMBER ? WHATSAPP_DISPLAY : `+${number}`;
  return {
    number,
    display,
    whatsapp: (message: string) => whatsappLink(message, number),
    telegram: (message?: string) => {
      const chat = `https://t.me/+${number}`;
      return message ? `${chat}?text=${encodeURIComponent(message)}` : chat;
    },
  };
}
export type Contact = ReturnType<typeof contactFor>;

export function telegramLink(message?: string) {
  const chat = `https://t.me/+${TELEGRAM_NUMBER}`;
  if (!message) return chat;
  return `${chat}?text=${encodeURIComponent(message)}`;
}

/** Scroll-scrubbed hero sequence: 15 fps full-resolution sets plus a tiny preview set (every 3rd frame). */
export const HERO_FRAMES = {
  count: 307,
  previewStep: 3,
  previewCount: 102,
  previewDir: "/frames/p",
  desktop: { dir: "/frames/d", width: 1920, window: 7 },
  mobile: { dir: "/frames/m", width: 1280, window: 6 },
} as const;

/** Horizontal position of the yacht in the footage (0–1) at given sequence progress, measured from the source clip. */
const FOCUS_KEYS: [number, number][] = [
  [0, 0.5],
  [0.085, 0.44],
  [0.17, 0.37],
  [0.26, 0.35],
  [0.34, 0.36],
  [0.43, 0.33],
  [0.51, 0.28],
  [0.6, 0.25],
  [0.68, 0.3],
  [0.77, 0.285],
  [0.85, 0.225],
  [0.9, 0.23],
  [0.95, 0.38],
  [1, 0.46],
];

export function heroFocusAt(progress: number) {
  const p = Math.min(1, Math.max(0, progress));
  for (let i = 1; i < FOCUS_KEYS.length; i++) {
    const [p1, f1] = FOCUS_KEYS[i];
    if (p <= p1) {
      const [p0, f0] = FOCUS_KEYS[i - 1];
      const k = (p - p0) / (p1 - p0);
      const eased = k * k * (3 - 2 * k);
      return f0 + (f1 - f0) * eased;
    }
  }
  return FOCUS_KEYS[FOCUS_KEYS.length - 1][1];
}

/** High-resolution stills cut from the drone footage (1–8). */
export const still = (n: number) => `/stills/0${n}.webp`;

export interface EngineOption {
  tier: EngineTier;
  name: string;
  hp: number;
  price: number;
}

export interface YachtModel {
  id: ModelId;
  code: string;
  name: string;
  profile: Profile;
  lengthM: number;
  lengthFt: number;
  beamM: number;
  draftM: number;
  displacementT: number;
  fuelL: number;
  waterL: number;
  guestsDay: number;
  guestsNight: number;
  cabins: number;
  berths: number;
  crewCabins: number;
  ceCategory: "A" | "B";
  topSpeedKn: number;
  cruiseKn: number;
  rangeNm: number;
  basePrice: number;
  euPrice: number;
  shippingFactor: number;
  method: "flatrack" | "roro";
  image: string;
  imagePosition: string;
  engines: EngineOption[];
  /** Live catalog only: gallery + localized marketing copy edited in the admin. */
  images?: string[];
  description?: Labels;
}

export const MODELS: YachtModel[] = [
  {
    id: "yi38",
    code: "YI-38",
    name: "Carbon Sport Cruiser",
    profile: "sport",
    lengthM: 11.6,
    lengthFt: 38,
    beamM: 3.75,
    draftM: 0.95,
    displacementT: 9.8,
    fuelL: 900,
    waterL: 300,
    guestsDay: 12,
    guestsNight: 4,
    cabins: 2,
    berths: 4,
    crewCabins: 0,
    ceCategory: "B",
    topSpeedKn: 38,
    cruiseKn: 30,
    rangeNm: 260,
    basePrice: 148_000,
    euPrice: 238_000,
    shippingFactor: 1,
    method: "flatrack",
    image: "/fleet/carbon-sport-cruiser.webp",
    imagePosition: "50% 45%",
    engines: [
      { tier: "std", name: "Volvo Penta V8-300", hp: 300, price: 0 },
      { tier: "performance", name: "Volvo Penta V8-350", hp: 350, price: 11_800 },
      { tier: "signature", name: "Mercury Diesel 4.2L V8-370", hp: 370, price: 26_500 },
    ],
  },
  {
    id: "yi48",
    code: "YI-48",
    name: "Horizon Coupe",
    profile: "coupe",
    lengthM: 14.6,
    lengthFt: 48,
    beamM: 4.3,
    draftM: 1.15,
    displacementT: 17.5,
    fuelL: 1_600,
    waterL: 500,
    guestsDay: 14,
    guestsNight: 6,
    cabins: 3,
    berths: 6,
    crewCabins: 0,
    ceCategory: "B",
    topSpeedKn: 32,
    cruiseKn: 26,
    rangeNm: 300,
    basePrice: 265_000,
    euPrice: 435_000,
    shippingFactor: 1.6,
    method: "roro",
    image: "/fleet/horizon-coupe.jpg",
    imagePosition: "48% 42%",
    engines: [
      { tier: "std", name: "Volvo Penta D8 Inboard", hp: 600, price: 0 },
      { tier: "performance", name: "Volvo Penta IPS 800 · Joystick", hp: 600, price: 34_000 },
      { tier: "signature", name: "Volvo Penta IPS 950 · Joystick", hp: 725, price: 58_000 },
    ],
  },
  {
    id: "yi58",
    code: "YI-58",
    name: "Mediterranean Flybridge",
    profile: "fly",
    lengthM: 17.7,
    lengthFt: 58,
    beamM: 4.95,
    draftM: 1.35,
    displacementT: 31,
    fuelL: 3_000,
    waterL: 800,
    guestsDay: 16,
    guestsNight: 7,
    cabins: 3,
    berths: 7,
    crewCabins: 1,
    ceCategory: "A",
    topSpeedKn: 31,
    cruiseKn: 25,
    rangeNm: 330,
    basePrice: 430_000,
    euPrice: 690_000,
    shippingFactor: 2.35,
    method: "roro",
    image: "/fleet/mediterranean-flybridge.webp",
    imagePosition: "50% 48%",
    engines: [
      { tier: "std", name: "MAN i6-800", hp: 800, price: 0 },
      { tier: "performance", name: "MAN V8-1000", hp: 1_000, price: 62_000 },
      { tier: "signature", name: "Volvo Penta IPS 1350 · DPS", hp: 1_000, price: 79_000 },
    ],
  },
  {
    id: "yi68",
    code: "YI-68",
    name: "Sovereign Tri-Deck",
    profile: "trideck",
    lengthM: 20.8,
    lengthFt: 68,
    beamM: 5.6,
    draftM: 1.6,
    displacementT: 48,
    fuelL: 4_800,
    waterL: 1_100,
    guestsDay: 20,
    guestsNight: 10,
    cabins: 5,
    berths: 10,
    crewCabins: 2,
    ceCategory: "A",
    topSpeedKn: 29,
    cruiseKn: 24,
    rangeNm: 380,
    basePrice: 690_000,
    euPrice: 1_150_000,
    shippingFactor: 3.4,
    method: "roro",
    image: "/fleet/sovereign-tri-deck.jpg",
    imagePosition: "42% 48%",
    engines: [
      { tier: "std", name: "MAN V8-1000", hp: 1_000, price: 0 },
      { tier: "performance", name: "MAN V12-1400", hp: 1_400, price: 128_000 },
      { tier: "signature", name: "MAN V12-1650", hp: 1_650, price: 165_000 },
    ],
  },
];

export interface HullColor {
  id: HullId;
  hex: string;
  light: string;
  dark: string;
  /** Fraction of the base price (0.024 = 2.4 %). Ignored when `fixed` is set. */
  rate: number;
  fixed?: number;
  labels?: Labels;
}

export const HULLS: HullColor[] = [
  { id: "obsidian", hex: "#0d111c", light: "#2a3142", dark: "#05070c", rate: 0.024 },
  { id: "alabaster", hex: "#eef0f3", light: "#ffffff", dark: "#b9bec8", rate: 0 },
  { id: "champagne", hex: "#c9a75a", light: "#f3e5ab", dark: "#8a6d1d", rate: 0.036 },
  { id: "adriatic", hex: "#14284a", light: "#2f4f80", dark: "#0a1428", rate: 0.02 },
];

export interface Trim {
  id: TrimId;
  swatches: [string, string];
  rate: number;
  fixed?: number;
  labels?: Labels;
}

export const TRIMS: Trim[] = [
  { id: "cream", swatches: ["#efe4cf", "#b07a45"], rate: 0 },
  { id: "cognac", swatches: ["#8a4b24", "#4a2c1a"], rate: 0.022 },
  { id: "carbon", swatches: ["#1c1f26", "#5b6270"], rate: 0.03 },
];

export interface NavSuite {
  id: NavId;
  hardware: string;
  price: number;
  labels?: Labels;
}

export const NAV_SUITES: NavSuite[] = [
  { id: "essential", hardware: "Garmin GPSMAP 8616 · Dual Glass Helm · Autopilot", price: 0 },
  {
    id: "pro",
    hardware: "Raymarine Axiom 2 XL Pro · Quantum 2 Doppler Radar · AIS · Starlink Maritime",
    price: 18_500,
  },
  {
    id: "bridge",
    hardware: "Garmin Black Box Glass Bridge · FLIR M364C Thermal · Open-Array Radar · Starlink Maritime",
    price: 39_000,
  },
];

export interface Port {
  id: PortId;
  freightBase: number;
  handlingBase: number;
  dutyRate: number;
  transitWeeks: number;
  totalWeeks: number;
  flag: string;
  /** Live catalog only: names entered in the admin (used when the dictionaries have no entry). */
  city?: string;
  country?: string;
}

export const PORTS: Port[] = [
  { id: "hamburg", freightBase: 16_900, handlingBase: 4_200, dutyRate: 0.017, transitWeeks: 6, totalWeeks: 12, flag: "DE" },
  { id: "dubai", freightBase: 11_400, handlingBase: 3_600, dutyRate: 0.05, transitWeeks: 3, totalWeeks: 10, flag: "AE" },
  { id: "marbella", freightBase: 15_800, handlingBase: 4_400, dutyRate: 0.017, transitWeeks: 5, totalWeeks: 11, flag: "ES" },
  { id: "miami", freightBase: 19_600, handlingBase: 5_200, dutyRate: 0.015, transitWeeks: 6, totalWeeks: 12, flag: "US" },
];

export type GlobePortId = "hamburg" | "marbella" | "split" | "cannes" | "dubai" | "miami";

export const SHIPYARD_ORIGIN = { lat: 29.87, lon: 121.55 };

export const GLOBE_ROUTES: { id: GlobePortId; lat: number; lon: number; days: number; weeks: number }[] = [
  { id: "hamburg", lat: 53.55, lon: 9.99, days: 40, weeks: 12 },
  { id: "dubai", lat: 25.08, lon: 55.14, days: 19, weeks: 10 },
  { id: "marbella", lat: 36.51, lon: -4.88, days: 32, weeks: 11 },
  { id: "split", lat: 43.51, lon: 16.44, days: 34, weeks: 11 },
  { id: "cannes", lat: 43.55, lon: 7.02, days: 33, weeks: 11 },
  { id: "miami", lat: 25.76, lon: -80.19, days: 41, weeks: 12 },
];

export const INSURANCE_RATE = 0.0065;

export interface Configuration {
  model: ModelId;
  hull: HullId;
  trim: TrimId;
  engine: EngineTier;
  nav: NavId;
  port: PortId;
}

export const DEFAULT_CONFIG: Configuration = {
  model: "yi58",
  hull: "alabaster",
  trim: "cream",
  engine: "std",
  nav: "essential",
  port: "hamburg",
};

export type RoiPresetId = "dubai" | "marbella" | "split";

export interface RoiPreset {
  id: RoiPresetId;
  rate: number;
  weeks: number;
  utilisation: number;
}

export const ROI_PRESETS: RoiPreset[] = [
  { id: "dubai", rate: 2_900, weeks: 30, utilisation: 0.45 },
  { id: "marbella", rate: 3_400, weeks: 16, utilisation: 0.5 },
  { id: "split", rate: 2_800, weeks: 18, utilisation: 0.55 },
];

/** Business-owner controlled values (admin → Market & ROI settings). */
export interface SiteSettings {
  /** How much more the same yacht costs when bought in Europe, in percent (62 = 62 % dearer). */
  euMarkupPercent: number;
  whatsappNumber: string;
}

export const DEFAULT_SETTINGS: SiteSettings = { euMarkupPercent: 62, whatsappNumber: WHATSAPP_NUMBER };

export const euPriceFor = (basePrice: number, markupPercent: number) =>
  Math.round((basePrice * (1 + markupPercent / 100)) / 1000) * 1000;

/** Everything the public calculators need. Built from Supabase when configured, otherwise from the defaults above. */
export interface Catalog {
  models: YachtModel[];
  hulls: HullColor[];
  trims: Trim[];
  navSuites: NavSuite[];
  ports: Port[];
  roiPresets: RoiPreset[];
  settings: SiteSettings;
  /** True when the data came from the database. */
  live: boolean;
}

export const DEFAULT_CATALOG: Catalog = {
  models: MODELS.map((m) => ({ ...m, euPrice: euPriceFor(m.basePrice, DEFAULT_SETTINGS.euMarkupPercent) })),
  hulls: HULLS,
  trims: TRIMS,
  navSuites: NAV_SUITES,
  ports: PORTS,
  roiPresets: ROI_PRESETS,
  settings: DEFAULT_SETTINGS,
  live: false,
};

export const getModel = (id: ModelId, catalog: Catalog = DEFAULT_CATALOG) =>
  catalog.models.find((m) => m.id === id) ?? catalog.models.find((m) => m.id === DEFAULT_CONFIG.model) ?? catalog.models[0];

/** Replaces any id that no longer exists in the catalog (e.g. a yacht that was just marked as sold). */
export function resolveConfig(config: Configuration, catalog: Catalog): Configuration {
  const model = getModel(config.model, catalog);
  return {
    model: model.id,
    hull: (catalog.hulls.find((h) => h.id === config.hull) ?? catalog.hulls[0]).id,
    trim: (catalog.trims.find((t) => t.id === config.trim) ?? catalog.trims[0]).id,
    engine: (model.engines.find((e) => e.tier === config.engine) ?? model.engines[0]).tier,
    nav: (catalog.navSuites.find((n) => n.id === config.nav) ?? catalog.navSuites[0]).id,
    port: (catalog.ports.find((p) => p.id === config.port) ?? catalog.ports[0]).id,
  };
}

const round500 = (n: number) => Math.round(n / 500) * 500;

const optionCost = (basePrice: number, item: { rate: number; fixed?: number } | undefined) =>
  item ? (item.fixed ?? round500(basePrice * item.rate)) : 0;

export function hullPrice(model: YachtModel, hull: HullId, catalog: Catalog = DEFAULT_CATALOG) {
  return optionCost(model.basePrice, catalog.hulls.find((h) => h.id === hull));
}

export function trimPrice(model: YachtModel, trim: TrimId, catalog: Catalog = DEFAULT_CATALOG) {
  return optionCost(model.basePrice, catalog.trims.find((t) => t.id === trim));
}

export function quote(config: Configuration, catalog: Catalog = DEFAULT_CATALOG) {
  const model = getModel(config.model, catalog);
  const port = catalog.ports.find((p) => p.id === config.port) ?? catalog.ports[0];
  const engine = model.engines.find((e) => e.tier === config.engine) ?? model.engines[0];
  const nav = catalog.navSuites.find((n) => n.id === config.nav) ?? catalog.navSuites[0];
  const hullItem = catalog.hulls.find((h) => h.id === config.hull) ?? catalog.hulls[0];
  const trimItem = catalog.trims.find((t) => t.id === config.trim) ?? catalog.trims[0];

  const base = model.basePrice;
  const hull = optionCost(base, hullItem);
  const trim = optionCost(base, trimItem);
  const vessel = base + hull + trim + engine.price + nav.price;

  const freight = round500(port.freightBase * model.shippingFactor);
  const handling = round500(port.handlingBase * model.shippingFactor);
  const insurance = round500(vessel * INSURANCE_RATE);
  const duty = round500(vessel * port.dutyRate);
  const logistics = freight + handling + insurance + duty;
  const landed = vessel + logistics;

  const euEquivalent = Math.round((vessel * (1 + catalog.settings.euMarkupPercent / 100)) / 1000) * 1000;
  const saving = euEquivalent - landed;

  return {
    model,
    port,
    engine,
    nav,
    hullItem,
    trimItem,
    base,
    hull,
    trim,
    vessel,
    freight,
    handling,
    insurance,
    duty,
    logistics,
    landed,
    euEquivalent,
    saving,
  };
}

export type Quote = ReturnType<typeof quote>;

export function deliveryPhases(port: Port) {
  const T = port.totalWeeks;
  const W = port.transitWeeks;
  return [
    { key: "order", start: 0, end: 0 },
    { key: "factory", start: 1, end: T - W - 2 },
    { key: "trial", start: T - W - 1, end: T - W - 1 },
    { key: "transit", start: T - W, end: T - 1 },
    { key: "handover", start: T, end: T },
  ] as const;
}

export const ROI_COMMISSION = 0.25;
export const ROI_FIXED_RATE = 0.09;
export const ROI_CREW_PER_WEEK = 3_000;

export function charterRoi(value: number, weeks: number, rate: number, utilisation: number) {
  const gross = weeks * 7 * rate * utilisation;
  const commission = gross * ROI_COMMISSION;
  const fixed = value * ROI_FIXED_RATE;
  const crew = weeks * ROI_CREW_PER_WEEK;
  const net = gross - commission - fixed - crew;
  const yieldPct = value > 0 ? (net / value) * 100 : 0;
  const breakEven = net > 0 ? value / net : null;
  return { gross, commission, fixed, crew, net, yieldPct, breakEven };
}

export const LOCALES: Record<Lang, string> = {
  en: "en-GB",
  de: "de-DE",
  fr: "fr-FR",
  it: "it-IT",
  ar: "ar-AE",
};

export function formatEUR(value: number, lang: Lang) {
  return new Intl.NumberFormat(LOCALES[lang], {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    numberingSystem: "latn",
  }).format(Math.round(value));
}

export function formatNumber(value: number, lang: Lang, digits = 0) {
  return new Intl.NumberFormat(LOCALES[lang], {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    numberingSystem: "latn",
  }).format(value);
}

export function formatPercent(value: number, lang: Lang, digits = 0) {
  return new Intl.NumberFormat(LOCALES[lang], {
    style: "percent",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    numberingSystem: "latn",
  }).format(value / 100);
}

export function tpl(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}
