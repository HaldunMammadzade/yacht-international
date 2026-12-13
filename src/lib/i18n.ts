import type { GlobePortId, Lang, ModelId } from "./data";
import { fr } from "./i18n-fr";
import { it } from "./i18n-it";

interface ModelCopy {
  tagline: string;
  hull: string[];
  interior: string[];
}

interface Step {
  title: string;
  text: string;
}

export interface Dict {
  dir: "ltr" | "rtl";
  langName: string;
  nav: {
    fleet: string;
    configurator: string;
    compare: string;
    logistics: string;
    roi: string;
    vault: string;
    consult: string;
    menu: string;
    language: string;
  };
  hero: {
    loading: string;
    scroll: string;
    scenes: { kicker: string; title: string; subtitle: string }[];
    cta: string;
    secondary: string;
  };
  stats: { value: string; label: string }[];
  destinationsLabel: string;
  destinations: string[];
  fleet: {
    eyebrow: string;
    title: string;
    subtitle: string;
    from: string;
    length: string;
    power: string;
    guests: string;
    ceCategory: string;
    dossier: string;
    configure: string;
    twin: string;
    brokerage: { eyebrow: string; title: string; text: string; cta: string; tags: string[] };
    models: Record<ModelId, ModelCopy>;
  };
  dossier: {
    title: string;
    dimensions: string;
    performance: string;
    hull: string;
    interior: string;
    included: string;
    loa: string;
    beam: string;
    draft: string;
    displacement: string;
    fuel: string;
    water: string;
    guests: string;
    guestsValue: string;
    cabins: string;
    cabinsValue: string;
    crewCabins: string;
    topSpeed: string;
    cruise: string;
    range: string;
    engineStd: string;
    engineOptions: string;
    certification: string;
    certificationValue: string;
    includedItems: string[];
    request: string;
    configureThis: string;
    europeanPrice: string;
    knots: string;
    nm: string;
    litres: string;
    tonnes: string;
  };
  config: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: { model: string; hull: string; interior: string; engine: string; navigation: string; port: string };
    included: string;
    hulls: Record<string, string>;
    hullFinish: Record<string, string>;
    trims: Record<string, string>;
    trimNotes: Record<string, string>;
    engineTiers: Record<string, string>;
    navTiers: Record<string, string>;
    ports: Record<string, { city: string; country: string; via: string }>;
    preview: string;
    breakdown: string;
    baseVessel: string;
    hullLine: string;
    interiorLine: string;
    engineLine: string;
    navLine: string;
    vesselSubtotal: string;
    freight: string;
    insurance: string;
    handling: string;
    duty: string;
    landed: string;
    exVat: string;
    euEquivalent: string;
    youSave: string;
    timeline: string;
    weeks: string;
    week: string;
    weekShort: string;
    phases: Record<string, string>;
    methods: Record<string, string>;
    shippingMethod: string;
    route: string;
    routeFrom: string;
    eta: string;
    generate: string;
    payment: string;
    paymentSteps: string[];
  };
  offer: {
    title: string;
    subtitle: string;
    name: string;
    email: string;
    contact: string;
    contactPlaceholder: string;
    submit: string;
    required: string;
    invalidEmail: string;
    privacy: string;
    sheetTitle: string;
    indicative: string;
    reference: string;
    date: string;
    validUntil: string;
    preparedFor: string;
    vessel: string;
    pricing: string;
    delivery: string;
    terms: string;
    consultant: string;
    consultantRole: string;
    sendWhatsapp: string;
    sendTelegram: string;
    print: string;
    download: string;
    back: string;
    waIntro: string;
    waClient: string;
  };
  compare: {
    eyebrow: string;
    title: string;
    subtitle: string;
    china: string;
    europe: string;
    price: string;
    ce: string;
    ceValue: string;
    warranty: string;
    warrantyChina: string;
    warrantyEurope: string;
    leadTime: string;
    leadChina: string;
    leadEurope: string;
    spec: string;
    specValue: string;
    saved: string;
    savedNet: string;
    drag: string;
  };
  roi: {
    eyebrow: string;
    title: string;
    subtitle: string;
    presets: string;
    presetNames: Record<string, { name: string; season: string }>;
    vesselValue: string;
    weeks: string;
    weeksUnit: string;
    rate: string;
    perDay: string;
    utilisation: string;
    gross: string;
    net: string;
    yield: string;
    breakEven: string;
    years: string;
    costs: string;
    commission: string;
    fixed: string;
    crew: string;
    netShare: string;
    chart: string;
    chartValue: string;
    year: string;
    disclaimer: string;
    notViable: string;
  };
  vault: {
    eyebrow: string;
    title: string;
    subtitle: string;
    badge: string;
    offTitle: string;
    offText: string;
    perks: string[];
    listings: { title: string; meta: string; tag: string }[];
    locked: string;
    request: string;
    trackBadge: string;
    trackTitle: string;
    trackText: string;
    steps: Step[];
    live: string;
    sample: string;
    status: string;
    photos: string[];
    trialData: { label: string; value: string }[];
    certificate: string;
    passed: string;
    vesselLabel: string;
    containerLabel: string;
    etaLabel: string;
    etaValue: string;
    routePorts: string[];
    handoverItems: string[];
    modal: {
      title: string;
      text: string;
      name: string;
      email: string;
      phone: string;
      interest: string;
      interests: string[];
      budget: string;
      budgets: string[];
      submit: string;
      successTitle: string;
      successText: string;
      whatsapp: string;
      telegram: string;
      waIntro: string;
    };
  };
  concierge: {
    open: string;
    title: string;
    status: string;
    greeting: string;
    questions: { type: string; budget: string; country: string; timeline: string };
    options: {
      type: Record<string, string>;
      budget: Record<string, string>;
      country: Record<string, string>;
      timeline: Record<string, string>;
    };
    recommendation: string;
    brokerageNote: string;
    summary: string;
    send: string;
    sendTelegram: string;
    restart: string;
    typing: string;
    waIntro: string;
    waLabels: { type: string; budget: string; country: string; timeline: string; model: string };
    waOutro: string;
    contact: { title: string; hint: string; name: string; reach: string; send: string; thanks: string; missing: string; failed: string };
  };
  manifesto: { eyebrow: string; text: string; signature: string };
  globe: {
    eyebrow: string;
    title: string;
    subtitle: string;
    origin: string;
    originNote: string;
    transit: string;
    days: string;
    door: string;
    weeks: string;
    drag: string;
    ports: Record<GlobePortId, { city: string; country: string }>;
    facts: { value: string; label: string }[];
  };
  finale: { eyebrow: string; title: string; text: string; cta: string; telegram: string; secondary: string; note: string };
  footer: {
    tagline: string;
    explore: string;
    office: string;
    whatsapp: string;
    telegram: string;
    hubs: string;
    hubsValue: string;
    logistics: string;
    legal: string;
    rights: string;
  };
  common: {
    close: string;
    standard: string;
    weeks: string;
  };
}

const en: Dict = {
  dir: "ltr",
  langName: "English",
  nav: {
    fleet: "Fleet",
    configurator: "Configurator",
    compare: "China vs. Europe",
    logistics: "Logistics",
    roi: "Charter ROI",
    vault: "VIP Vault",
    consult: "Private Consultation",
    menu: "Menu",
    language: "Language",
  },
  hero: {
    loading: "Preparing cinematic sequence",
    scroll: "Scroll to explore",
    scenes: [
      {
        kicker: "Private Yacht Brokerage",
        title: "YACHT INTERNATIONAL",
        subtitle: "Bespoke Maritime Brokerage & Direct Vessel Acquisition",
      },
      {
        kicker: "I — Direct Sourcing",
        title: "DIRECT FROM SHIPYARD TO YOUR MARINA",
        subtitle: "CE-Certified Luxury Vessels with Full International Warranty",
      },
      {
        kicker: "II — Global Logistics",
        title: "GLOBAL MAERSK LOGISTICS",
        subtitle: "Insured Delivery Across Germany, Dubai, Spain & USA in ~12 Weeks",
      },
      {
        kicker: "III — The Collection",
        title: "ENGINEERED FOR DISTINCTION",
        subtitle: "Up to 35–45% below European shipyard pricing — without a single compromise.",
      },
    ],
    cta: "Configure Your Yacht",
    secondary: "Explore the Fleet",
  },
  stats: [
    { value: "35–45%", label: "Capital preserved versus comparable European shipyards" },
    { value: "CE A / B", label: "Certified to EU Recreational Craft Directive 2013/53/EU" },
    { value: "10–12", label: "Weeks insured MAERSK door-to-port delivery" },
    { value: "5 Years", label: "Structural hull warranty, honoured internationally" },
  ],
  destinationsLabel: "Delivering to",
  destinations: ["Hamburg", "Kiel", "Marbella", "Palma", "Split", "Cannes", "Dubai Marina", "Miami"],
  fleet: {
    eyebrow: "The Collection",
    title: "Curated Flagship Fleet",
    subtitle:
      "Four signature platforms built by our partner shipyards to CE Category A and B standards — specified, independently surveyed and delivered to your berth by Yacht International.",
    from: "From",
    length: "Length",
    power: "Power",
    guests: "Guests",
    ceCategory: "CE Category",
    dossier: "Technical Dossier",
    configure: "Configure",
    twin: "Twin",
    brokerage: {
      eyebrow: "Brokerage",
      title: "Curated European & Dubai Brokerage",
      text: "Survey-verified pre-owned motor yachts from Germany, the Côte d’Azur, the Adriatic and Dubai Marina — each with complete service history, clean title and transparent pricing.",
      cta: "Request Current Listings",
      tags: ["Independent survey", "Clean title & VAT status", "Escrow-secured closing"],
    },
    models: {
      yi38: {
        tagline: "A carbon-reinforced sport cruiser engineered for fast, effortless Mediterranean day-runs.",
        hull: [
          "Vacuum-infused GRP hull with carbon-fibre stringers",
          "Deep-V 21° deadrise for a dry, stable ride",
          "Hydraulic swim platform and teak-laid cockpit",
        ],
        interior: [
          "Forward owner’s cabin with island berth",
          "Italian cream leather helm and companion seating",
          "Galley with induction hob and fridge-freezer",
        ],
      },
      yi48: {
        tagline: "A hardtop coupé with panoramic glazing and joystick docking for relaxed coastal cruising.",
        hull: [
          "Resin-infused hull with Kevlar-reinforced keel",
          "Electric sliding sunroof and full-height side glazing",
          "Volvo Penta IPS with joystick and Dynamic Positioning",
        ],
        interior: [
          "Full-beam owner’s suite amidships",
          "Two guest cabins and two heads",
          "Saloon with wet bar and U-shaped dinette",
        ],
      },
      yi58: {
        tagline: "The flybridge benchmark: three cabins, crew quarters and a vast entertaining flybridge.",
        hull: [
          "Resin-infused hull with closed-cell foam core",
          "Seakeeper 9 gyro-stabiliser prepared",
          "Hydraulic tender platform for tenders up to 3.2 m",
        ],
        interior: [
          "Full-beam master suite with walk-in wardrobe",
          "VIP forward cabin, twin guest cabin and crew cabin",
          "Flybridge with wet bar, grill and sun pads",
        ],
      },
      yi68: {
        tagline: "A tri-deck statement yacht with sky lounge, beach club and full crew accommodation.",
        hull: [
          "Semi-displacement hull with foam-cored superstructure",
          "Zero-speed stabilisers with bow and stern thrusters",
          "Fold-down beach club and 4.0 m tender garage",
        ],
        interior: [
          "Owner’s suite with panoramic windows and private lounge",
          "Four en-suite guest cabins and two crew cabins",
          "Sky lounge with bar, cinema and alfresco dining",
        ],
      },
    },
  },
  dossier: {
    title: "Technical Dossier",
    dimensions: "Principal Dimensions",
    performance: "Performance & Propulsion",
    hull: "Hull & Construction",
    interior: "Interior & Comfort",
    included: "Included as Standard",
    loa: "Length overall",
    beam: "Beam",
    draft: "Draft",
    displacement: "Displacement (light)",
    fuel: "Fuel capacity",
    water: "Fresh water",
    guests: "Guests",
    guestsValue: "{day} day · {night} overnight",
    cabins: "Cabins",
    cabinsValue: "{cabins} cabins · {berths} berths",
    crewCabins: "Crew cabins",
    topSpeed: "Top speed",
    cruise: "Cruising speed",
    range: "Range at cruise",
    engineStd: "Standard propulsion",
    engineOptions: "Optional propulsion",
    certification: "Certification",
    certificationValue: "CE Category {cat} · RCD 2013/53/EU · Notified Body",
    includedItems: [
      "CE Declaration of Conformity and Builder’s Certificate",
      "5-year structural hull and 2-year bow-to-stern warranty",
      "Pre-delivery sea trial with independent survey report",
      "All-risk MAERSK marine cargo insurance",
    ],
    request: "Request Full Specification",
    configureThis: "Configure This Model",
    europeanPrice: "Comparable European build",
    knots: "kn",
    nm: "nm",
    litres: "L",
    tonnes: "t",
  },
  config: {
    eyebrow: "The Atelier",
    title: "Configure Your Yacht",
    subtitle:
      "Specify your vessel exactly as it will leave the shipyard. Every figure updates live — including insured MAERSK delivery to your chosen marina.",
    steps: {
      model: "Model",
      hull: "Hull Colour",
      interior: "Interior Trim",
      engine: "Propulsion",
      navigation: "Navigation Suite",
      port: "Destination Port",
    },
    included: "Included",
    hulls: {
      obsidian: "Midnight Obsidian",
      alabaster: "Pearl Alabaster",
      champagne: "Champagne Gold",
      adriatic: "Adriatic Navy",
    },
    hullFinish: {
      obsidian: "Deep-gloss painted hull",
      alabaster: "Signature gelcoat",
      champagne: "Metallic Awlgrip finish",
      adriatic: "Painted hull, gloss clear coat",
    },
    trims: {
      cream: "Italian Cream Leather & Teak",
      cognac: "Cognac & Walnut",
      carbon: "Carbon & Slate",
    },
    trimNotes: {
      cream: "Nappa leather · solid Burmese-grade teak",
      cognac: "Saddle-stitched leather · book-matched walnut",
      carbon: "Pre-preg carbon · honed slate · Alcantara",
    },
    engineTiers: { std: "Standard", performance: "Performance", signature: "Signature" },
    navTiers: {
      essential: "Essential Helm",
      pro: "Offshore Pro",
      bridge: "Signature Glass Bridge",
    },
    ports: {
      hamburg: { city: "Hamburg", country: "Germany", via: "Port of Hamburg" },
      dubai: { city: "Dubai Marina", country: "UAE", via: "Jebel Ali" },
      marbella: { city: "Marbella", country: "Spain", via: "Algeciras" },
      miami: { city: "Miami", country: "USA", via: "Port Everglades" },
    },
    preview: "Live Preview",
    breakdown: "Price Breakdown",
    baseVessel: "Base vessel · CE certified, ex-works",
    hullLine: "Hull finish",
    interiorLine: "Interior trim",
    engineLine: "Propulsion upgrade",
    navLine: "Navigation suite",
    vesselSubtotal: "Vessel subtotal",
    freight: "MAERSK freight, cradle & lashing",
    insurance: "All-risk marine cargo insurance",
    handling: "Port handling, customs & commissioning",
    duty: "Import duty (estimate)",
    landed: "Landed at your marina",
    exVat: "Excl. VAT and registration. Indicative, subject to build-slot confirmation.",
    euEquivalent: "Comparable European shipyard price",
    youSave: "Capital preserved",
    timeline: "Delivery Timeline",
    weeks: "weeks",
    week: "Week",
    weekShort: "W",
    phases: {
      order: "Order & build slot",
      factory: "Factory finishing & photo log",
      trial: "CE survey & sea trial",
      transit: "MAERSK ocean transit",
      handover: "Customs & marina handover",
    },
    methods: { flatrack: "MAERSK 40′ Flat Rack container", roro: "MAERSK Ro-Ro / break-bulk" },
    shippingMethod: "Shipping method",
    route: "Route",
    routeFrom: "Ningbo",
    eta: "Estimated handover",
    generate: "Generate Official Offer Summary",
    payment: "Payment schedule",
    paymentSteps: [
      "30% on order — build slot reserved",
      "40% after CE survey & sea trial",
      "30% before MAERSK release",
    ],
  },
  offer: {
    title: "Official Offer Summary",
    subtitle: "Receive a formal, itemised proposal for your configuration — prepared personally by our senior consultant.",
    name: "Full name",
    email: "Email address",
    contact: "WhatsApp / Telegram",
    contactPlaceholder: "+49 … or @username",
    submit: "Generate Offer Sheet",
    required: "Please complete all fields.",
    invalidEmail: "Please enter a valid email address.",
    privacy: "Your details are used solely to prepare your proposal and are never shared.",
    sheetTitle: "Offer Sheet",
    indicative: "Indicative Proposal",
    reference: "Reference",
    date: "Date",
    validUntil: "Valid until",
    preparedFor: "Prepared for",
    vessel: "Vessel Configuration",
    pricing: "Investment Summary",
    delivery: "Delivery",
    terms:
      "All prices in EUR, excluding VAT and local registration. Final contract subject to build-slot confirmation, the shipyard specification sheet and MAERSK booking confirmation. Payment: 30% on order, 40% after CE survey and sea trial, 30% before release.",
    consultant: "Your Consultant",
    consultantRole: "Senior Yacht Consultant · Yacht International",
    sendWhatsapp: "Send Configuration to WhatsApp",
    sendTelegram: "Send Configuration to Telegram",
    print: "Print / Save as PDF",
    download: "Download Offer",
    back: "Edit details",
    waIntro: "Hello, I would like to proceed with the following Yacht International configuration:",
    waClient: "Client",
  },
  compare: {
    eyebrow: "Transparent Value",
    title: "China Direct vs. European Shipyard",
    subtitle:
      "Identical CE certification. Identical specification. Drag the divider to reveal the difference in capital deployed.",
    china: "China Direct · CE Certified",
    europe: "European Shipyard",
    price: "Vessel price",
    ce: "CE certification",
    ceValue: "Category {cat} · Notified Body",
    warranty: "Hull warranty",
    warrantyChina: "5-yr structural · 2-yr bow-to-stern",
    warrantyEurope: "2–5-yr structural · 2-yr bow-to-stern",
    leadTime: "Delivery",
    leadChina: "10–12 weeks via MAERSK",
    leadEurope: "14–24 month order book",
    spec: "Specification",
    specValue: "Same engines, glazing, teak & electronics",
    saved: "Capital saved",
    savedNet: "Net after MAERSK delivery & duty to Hamburg",
    drag: "Drag",
  },
  roi: {
    eyebrow: "Investor Desk",
    title: "Charter ROI Calculator",
    subtitle:
      "Model your yacht as a professionally managed charter asset in Dubai or the Mediterranean — and see when it pays for itself.",
    presets: "Market presets",
    presetNames: {
      dubai: { name: "Dubai Marina", season: "Oct – May" },
      marbella: { name: "Marbella", season: "Jun – Sep" },
      split: { name: "Split · Croatia", season: "May – Oct" },
    },
    vesselValue: "Vessel value",
    weeks: "Charter season",
    weeksUnit: "weeks",
    rate: "Daily charter rate",
    perDay: "/ day",
    utilisation: "Booking utilisation",
    gross: "Gross annual charter revenue",
    net: "Net annual income",
    yield: "Net yield",
    breakEven: "Break-even",
    years: "years",
    costs: "Annual cost structure",
    commission: "Charter management & broker (25%)",
    fixed: "Berth, insurance & maintenance (9% p.a.)",
    crew: "Crew & operations (€3,000 / week)",
    netShare: "Net to owner",
    chart: "Cumulative net income vs. vessel value",
    chartValue: "Vessel value",
    year: "Y",
    disclaimer:
      "Illustrative projection based on current market averages. Excludes depreciation, financing and taxation. Not financial advice.",
    notViable: "Not profitable at these settings",
  },
  vault: {
    eyebrow: "Private Client Office",
    title: "The VIP Club & Live-Tracking Vault",
    subtitle:
      "Membership opens doors that public listings never will — and once you order, every milestone of your yacht is documented in your private vault.",
    badge: "By invitation",
    offTitle: "Off-Market & End-of-Season Vault",
    offText:
      "Discreet access to vessels that never reach public listings: end-of-season demonstrators, released build slots and private brokerage sales from Dubai, the Côte d’Azur and the Adriatic.",
    perks: [
      "Released build slots up to 18% below list",
      "End-of-season demonstrators with full warranty",
      "Private brokerage in Dubai, Cannes and Split",
    ],
    listings: [
      { title: "YI-58 Flybridge · Released slot", meta: "Hull #017 · Hamburg · 9 weeks", tag: "−€74,000" },
      { title: "Pre-owned 62 ft Flybridge · 2023", meta: "Dubai Harbour · 210 hrs", tag: "Off-market" },
      { title: "YI-38 Demonstrator · Champagne Gold", meta: "Marbella · Immediate", tag: "−€21,500" },
    ],
    locked: "Members only",
    request: "Request VIP Access",
    trackBadge: "Client portal preview",
    trackTitle: "Live-Tracking Vault",
    trackText: "Every client receives a private vault documenting their yacht from first resin to final handover.",
    steps: [
      { title: "Hull Layup & Factory Photos", text: "Weekly high-resolution photo logs from lamination, joinery and engine installation." },
      { title: "CE Certification & Sea Trial", text: "Notified-body survey, Declaration of Conformity and recorded sea-trial data." },
      { title: "MAERSK Live Tracking", text: "Real-time vessel position, ETA and insured transit documents." },
      { title: "Marina Handover", text: "Customs clearance, commissioning and crew familiarisation at your berth." },
    ],
    live: "Live",
    sample: "Sample client vault · YI-58 · Hull #017",
    status: "Status",
    photos: ["Hull lamination", "Deck-mould bonding", "Engine room · MAN i6-800"],
    trialData: [
      { label: "Top speed", value: "31.4 kn" },
      { label: "Cruise @ 2,050 rpm", value: "25.2 kn" },
      { label: "Saloon noise", value: "64 dB(A)" },
      { label: "Sea state", value: "Beaufort 4" },
    ],
    certificate: "CE Category A · Module B + C · RCD 2013/53/EU",
    passed: "Passed",
    vesselLabel: "Carrier",
    containerLabel: "Booking",
    etaLabel: "ETA Hamburg",
    etaValue: "Day 24 of 42",
    routePorts: ["Ningbo", "Singapore", "Suez", "Hamburg"],
    handoverItems: [
      "Customs & import duty cleared",
      "Antifouling, launch & commissioning",
      "Systems handover & crew familiarisation",
      "Keys, flag registration & documentation",
    ],
    modal: {
      title: "Request VIP Access",
      text: "Membership is complimentary for qualified buyers. Every request is reviewed personally.",
      name: "Full name",
      email: "Email address",
      phone: "WhatsApp / Telegram",
      interest: "Primary interest",
      interests: ["New build · China Direct", "Off-market brokerage", "Charter investment"],
      budget: "Investment range",
      budgets: ["Under €200,000", "€200,000 – €400,000", "€400,000 – €700,000", "€700,000+"],
      submit: "Submit Request",
      successTitle: "Request received",
      successText: "Thank you. We will contact you personally within 24 hours with your vault credentials.",
      whatsapp: "Continue on WhatsApp",
      telegram: "Continue on Telegram",
      waIntro: "Hello, I would like to request access to the Yacht International VIP Vault.",
    },
  },
  concierge: {
    open: "VIP Concierge",
    title: "VIP Yacht Concierge",
    status: "Online · 24/7",
    greeting:
      "Good day. I am your private Yacht International concierge. In four short steps I will prepare your brief for our senior consultant.",
    questions: {
      type: "Which type of vessel are you considering?",
      budget: "What is your investment range?",
      country: "Where should your yacht be delivered?",
      timeline: "When would you like to take delivery?",
    },
    options: {
      type: {
        sport: "Sport Cruiser · 35–40 ft",
        coupe: "Hardtop Coupé · 45–50 ft",
        fly: "Flybridge · 55–60 ft",
        trideck: "Tri-Deck · 65 ft+",
        brokerage: "Pre-owned / Brokerage",
      },
      budget: {
        b1: "Under €200,000",
        b2: "€200,000 – €400,000",
        b3: "€400,000 – €700,000",
        b4: "€700,000+",
      },
      country: {
        de: "Germany",
        es: "Spain",
        hr: "Croatia",
        fr: "France",
        ae: "UAE · Dubai",
        us: "USA · Miami",
        other: "Other",
      },
      timeline: {
        now: "Within 3 months",
        mid: "3 – 6 months",
        late: "6 – 12 months",
        explore: "Exploring options",
      },
    },
    recommendation: "Based on your brief, I recommend the {model} — from {price}, delivered in approximately {weeks} weeks.",
    brokerageNote: "We will curate matching off-market and brokerage vessels for you within 24 hours.",
    summary: "Your brief",
    send: "Send brief on WhatsApp",
    sendTelegram: "Send brief on Telegram",
    restart: "Start over",
    typing: "Concierge is typing",
    waIntro: "Hello, I would like a private consultation via Yacht International.",
    waLabels: {
      type: "Vessel type",
      budget: "Budget",
      country: "Delivery",
      timeline: "Timeline",
      model: "Suggested model",
    },
    waOutro: "Please contact me with availability and an offer.",
    contact: {
      title: "Leave your details",
      hint: "Optional – our senior consultant will contact you personally.",
      name: "Your name",
      reach: "WhatsApp number or e-mail",
      send: "Send my details",
      thanks: "Thank you – we will be in touch shortly.",
      missing: "Please enter a WhatsApp number or e-mail.",
      failed: "Could not send right now. Please use WhatsApp or Telegram below.",
    },
  },
  manifesto: {
    eyebrow: "Our Conviction",
    text: "A yacht should be chosen for the way she is built — not for the name on the shipyard gate. So we source directly from CE-certified yards, survey every hull independently, and deliver her insured to your marina. The same craftsmanship. A different equation.",
    signature: "Senior Yacht Consultant · Yacht International",
  },
  globe: {
    eyebrow: "Global Logistics",
    title: "One Shipyard. Six Marinas. Every Mile Insured.",
    subtitle:
      "Each vessel leaves Ningbo on a MAERSK sailing — cradled, lashed and all-risk insured — and is tracked live until she reaches your berth.",
    origin: "Ningbo",
    originNote: "Partner shipyards · China",
    transit: "Ocean transit",
    days: "days",
    door: "Order to handover",
    weeks: "weeks",
    drag: "Drag to rotate",
    ports: {
      hamburg: { city: "Hamburg", country: "Germany" },
      marbella: { city: "Marbella", country: "Spain" },
      split: { city: "Split", country: "Croatia" },
      cannes: { city: "Cannes", country: "France" },
      dubai: { city: "Dubai Marina", country: "UAE" },
      miami: { city: "Miami", country: "USA" },
    },
    facts: [
      { value: "6", label: "Delivery hubs on three continents" },
      { value: "100%", label: "All-risk marine cargo cover" },
      { value: "24/7", label: "Live vessel tracking in your vault" },
    ],
  },
  finale: {
    eyebrow: "Private Consultation",
    title: "Your Berth Is Waiting.",
    text: "Tell us where you sail. Within 24 hours you receive a personal proposal — model, specification, landed price and delivery date.",
    cta: "WhatsApp",
    telegram: "Telegram",
    secondary: "Configure Your Yacht",
    note: "Reply within 24 hours · EN · DE · FR · IT · AR",
  },
  footer: {
    tagline: "Bespoke maritime brokerage & direct vessel acquisition.",
    explore: "Explore",
    office: "Private Office",
    whatsapp: "WhatsApp",
    telegram: "Telegram",
    hubs: "Delivery hubs",
    hubsValue: "Hamburg · Marbella · Split · Cannes · Dubai Marina · Miami",
    logistics: "Ocean logistics via MAERSK · All-risk insured",
    legal:
      "All prices are indicative, in EUR and exclude VAT, registration and local taxes. Specifications may change without notice. CE category per EU Recreational Craft Directive 2013/53/EU.",
    rights: "All rights reserved.",
  },
  common: {
    close: "Close",
    standard: "Standard",
    weeks: "weeks",
  },
};

const de: Dict = {
  dir: "ltr",
  langName: "Deutsch",
  nav: {
    fleet: "Flotte",
    configurator: "Konfigurator",
    compare: "China vs. Europa",
    logistics: "Logistik",
    roi: "Charter-Rendite",
    vault: "VIP-Vault",
    consult: "Private Beratung",
    menu: "Menü",
    language: "Sprache",
  },
  hero: {
    loading: "Filmsequenz wird geladen",
    scroll: "Scrollen und entdecken",
    scenes: [
      {
        kicker: "Private Yachtvermittlung",
        title: "YACHT INTERNATIONAL",
        subtitle: "Maßgeschneiderte Yachtvermittlung & direkter Schiffserwerb",
      },
      {
        kicker: "I — Direktbezug",
        title: "DIREKT VON DER WERFT IN IHRE MARINA",
        subtitle: "CE-zertifizierte Luxusyachten mit voller internationaler Garantie",
      },
      {
        kicker: "II — Globale Logistik",
        title: "GLOBALE MAERSK-LOGISTIK",
        subtitle: "Versicherte Lieferung nach Deutschland, Dubai, Spanien & in die USA in ca. 12 Wochen",
      },
      {
        kicker: "III — Die Kollektion",
        title: "KONSTRUIERT FÜR DAS BESONDERE",
        subtitle: "Bis zu 35–45 % unter europäischem Werftpreis — ohne jeden Kompromiss.",
      },
    ],
    cta: "Ihre Yacht konfigurieren",
    secondary: "Flotte entdecken",
  },
  stats: [
    { value: "35–45 %", label: "Kapitalersparnis gegenüber vergleichbaren europäischen Werften" },
    { value: "CE A / B", label: "Zertifiziert nach EU-Sportbootrichtlinie 2013/53/EU" },
    { value: "10–12", label: "Wochen versicherte MAERSK-Lieferung bis zum Hafen" },
    { value: "5 Jahre", label: "Strukturgarantie auf den Rumpf, international gültig" },
  ],
  destinationsLabel: "Lieferung nach",
  destinations: ["Hamburg", "Kiel", "Marbella", "Palma", "Split", "Cannes", "Dubai Marina", "Miami"],
  fleet: {
    eyebrow: "Die Kollektion",
    title: "Kuratierte Flaggschiff-Flotte",
    subtitle:
      "Vier Signature-Plattformen, gebaut von unseren Partnerwerften nach CE-Kategorie A und B — von Yacht International spezifiziert, unabhängig begutachtet und an Ihren Liegeplatz geliefert.",
    from: "Ab",
    length: "Länge",
    power: "Leistung",
    guests: "Gäste",
    ceCategory: "CE-Kategorie",
    dossier: "Technisches Dossier",
    configure: "Konfigurieren",
    twin: "2 ×",
    brokerage: {
      eyebrow: "Brokerage",
      title: "Kuratiertes Brokerage in Europa & Dubai",
      text: "Gutachtergeprüfte Gebrauchtyachten aus Deutschland, von der Côte d’Azur, der Adria und aus Dubai Marina — mit lückenloser Servicehistorie, lastenfreiem Eigentum und transparenter Preisgestaltung.",
      cta: "Aktuelle Angebote anfragen",
      tags: ["Unabhängiges Gutachten", "Eigentum & MwSt.-Status geprüft", "Treuhand-Abwicklung"],
    },
    models: {
      yi38: {
        tagline: "Ein carbonverstärkter Sportkreuzer für schnelle, mühelose Tagesfahrten im Mittelmeer.",
        hull: [
          "Vakuuminfundierter GFK-Rumpf mit Carbon-Stringern",
          "Tiefes V mit 21° Aufkimmung für trockenes, stabiles Fahren",
          "Hydraulische Badeplattform und Teak-Cockpit",
        ],
        interior: [
          "Eignerkabine im Vorschiff mit Inselbett",
          "Steuerstand und Sitze in italienischem cremefarbenem Leder",
          "Pantry mit Induktionskochfeld und Kühl-Gefrierkombination",
        ],
      },
      yi48: {
        tagline: "Ein Hardtop-Coupé mit Panoramaverglasung und Joystick-Anlegen für entspanntes Küstenfahren.",
        hull: [
          "Harzinfundierter Rumpf mit Kevlar-verstärktem Kiel",
          "Elektrisches Schiebedach und raumhohe Seitenverglasung",
          "Volvo Penta IPS mit Joystick und Dynamic Positioning",
        ],
        interior: [
          "Eignersuite über die volle Breite mittschiffs",
          "Zwei Gästekabinen und zwei Bäder",
          "Salon mit Bar und U-förmiger Sitzgruppe",
        ],
      },
      yi58: {
        tagline: "Der Flybridge-Maßstab: drei Kabinen, Crewquartier und eine großzügige Flybridge für Gäste.",
        hull: [
          "Harzinfundierter Rumpf mit geschlossenzelligem Schaumkern",
          "Vorbereitet für Seakeeper 9 Gyro-Stabilisator",
          "Hydraulische Tenderplattform für Beiboote bis 3,2 m",
        ],
        interior: [
          "Eignersuite über die volle Breite mit begehbarem Kleiderschrank",
          "VIP-Kabine im Vorschiff, Twin-Gästekabine und Crewkabine",
          "Flybridge mit Bar, Grill und Sonnenliegen",
        ],
      },
      yi68: {
        tagline: "Eine Tri-Deck-Yacht mit Sky Lounge, Beach Club und vollwertiger Crewunterbringung.",
        hull: [
          "Halbverdränger-Rumpf mit schaumgekerntem Aufbau",
          "Zero-Speed-Stabilisatoren mit Bug- und Heckstrahlruder",
          "Ausklappbarer Beach Club und 4,0-m-Tendergarage",
        ],
        interior: [
          "Eignersuite mit Panoramafenstern und privater Lounge",
          "Vier Gästekabinen mit eigenem Bad und zwei Crewkabinen",
          "Sky Lounge mit Bar, Kino und Dining im Freien",
        ],
      },
    },
  },
  dossier: {
    title: "Technisches Dossier",
    dimensions: "Hauptabmessungen",
    performance: "Leistung & Antrieb",
    hull: "Rumpf & Bauweise",
    interior: "Interieur & Komfort",
    included: "Serienmäßig enthalten",
    loa: "Länge über alles",
    beam: "Breite",
    draft: "Tiefgang",
    displacement: "Verdrängung (leer)",
    fuel: "Kraftstofftank",
    water: "Frischwasser",
    guests: "Gäste",
    guestsValue: "{day} tagsüber · {night} über Nacht",
    cabins: "Kabinen",
    cabinsValue: "{cabins} Kabinen · {berths} Kojen",
    crewCabins: "Crewkabinen",
    topSpeed: "Höchstgeschwindigkeit",
    cruise: "Reisegeschwindigkeit",
    range: "Reichweite (Reisefahrt)",
    engineStd: "Serienantrieb",
    engineOptions: "Optionale Antriebe",
    certification: "Zertifizierung",
    certificationValue: "CE-Kategorie {cat} · RCD 2013/53/EU · Benannte Stelle",
    includedItems: [
      "CE-Konformitätserklärung und Bauzertifikat",
      "5 Jahre Strukturgarantie auf den Rumpf, 2 Jahre Vollgarantie",
      "Probefahrt vor Auslieferung mit unabhängigem Gutachten",
      "Allgefahren-Transportversicherung über MAERSK",
    ],
    request: "Vollständige Spezifikation anfragen",
    configureThis: "Dieses Modell konfigurieren",
    europeanPrice: "Vergleichbarer europäischer Bau",
    knots: "kn",
    nm: "sm",
    litres: "L",
    tonnes: "t",
  },
  config: {
    eyebrow: "Das Atelier",
    title: "Ihre Yacht konfigurieren",
    subtitle:
      "Spezifizieren Sie Ihre Yacht genau so, wie sie die Werft verlassen wird. Jede Zahl wird live aktualisiert — inklusive versicherter MAERSK-Lieferung in Ihre Wunschmarina.",
    steps: {
      model: "Modell",
      hull: "Rumpffarbe",
      interior: "Interieur",
      engine: "Antrieb",
      navigation: "Navigationspaket",
      port: "Zielhafen",
    },
    included: "Inklusive",
    hulls: {
      obsidian: "Midnight Obsidian",
      alabaster: "Pearl Alabaster",
      champagne: "Champagne Gold",
      adriatic: "Adriatic Navy",
    },
    hullFinish: {
      obsidian: "Hochglanz-lackierter Rumpf",
      alabaster: "Signature-Gelcoat",
      champagne: "Metallic-Lackierung (Awlgrip)",
      adriatic: "Lackierter Rumpf mit Klarlack",
    },
    trims: {
      cream: "Italienisches Cremeleder & Teak",
      cognac: "Cognac & Nussbaum",
      carbon: "Carbon & Schiefer",
    },
    trimNotes: {
      cream: "Nappaleder · massives Teak in Burma-Qualität",
      cognac: "Sattlergenähtes Leder · gespiegeltes Nussbaumfurnier",
      carbon: "Prepreg-Carbon · geschliffener Schiefer · Alcantara",
    },
    engineTiers: { std: "Serie", performance: "Performance", signature: "Signature" },
    navTiers: {
      essential: "Essential Helm",
      pro: "Offshore Pro",
      bridge: "Signature Glass Bridge",
    },
    ports: {
      hamburg: { city: "Hamburg", country: "Deutschland", via: "Hamburger Hafen" },
      dubai: { city: "Dubai Marina", country: "VAE", via: "Jebel Ali" },
      marbella: { city: "Marbella", country: "Spanien", via: "Algeciras" },
      miami: { city: "Miami", country: "USA", via: "Port Everglades" },
    },
    preview: "Live-Vorschau",
    breakdown: "Preisaufstellung",
    baseVessel: "Basisyacht · CE-zertifiziert, ab Werft",
    hullLine: "Rumpflackierung",
    interiorLine: "Interieur",
    engineLine: "Antriebs-Upgrade",
    navLine: "Navigationspaket",
    vesselSubtotal: "Zwischensumme Yacht",
    freight: "MAERSK-Fracht, Transportgestell & Laschung",
    insurance: "Allgefahren-Transportversicherung",
    handling: "Hafenumschlag, Verzollung & Inbetriebnahme",
    duty: "Einfuhrzoll (Schätzung)",
    landed: "Gesamtpreis in Ihrer Marina",
    exVat: "Zzgl. MwSt. und Registrierung. Unverbindlich, vorbehaltlich Bauplatzbestätigung.",
    euEquivalent: "Vergleichbarer Preis europäischer Werften",
    youSave: "Ihre Kapitalersparnis",
    timeline: "Lieferzeitplan",
    weeks: "Wochen",
    week: "Woche",
    weekShort: "W",
    phases: {
      order: "Bestellung & Bauplatz",
      factory: "Werftausbau & Fotoprotokoll",
      trial: "CE-Abnahme & Probefahrt",
      transit: "MAERSK-Seetransport",
      handover: "Verzollung & Übergabe in der Marina",
    },
    methods: { flatrack: "MAERSK 40′-Flat-Rack-Container", roro: "MAERSK Ro-Ro / Stückgut" },
    shippingMethod: "Versandart",
    route: "Route",
    routeFrom: "Ningbo",
    eta: "Voraussichtliche Übergabe",
    generate: "Offizielles Angebot erstellen",
    payment: "Zahlungsplan",
    paymentSteps: [
      "30 % bei Bestellung — Bauplatz reserviert",
      "40 % nach CE-Abnahme & Probefahrt",
      "30 % vor MAERSK-Freigabe",
    ],
  },
  offer: {
    title: "Offizielle Angebotsübersicht",
    subtitle: "Erhalten Sie ein formelles, detailliertes Angebot für Ihre Konfiguration — persönlich erstellt von unserem Senior-Berater.",
    name: "Vollständiger Name",
    email: "E-Mail-Adresse",
    contact: "WhatsApp / Telegram",
    contactPlaceholder: "+49 … oder @benutzername",
    submit: "Angebot erstellen",
    required: "Bitte füllen Sie alle Felder aus.",
    invalidEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    privacy: "Ihre Daten werden ausschließlich zur Angebotserstellung verwendet und niemals weitergegeben.",
    sheetTitle: "Angebotsblatt",
    indicative: "Unverbindliches Angebot",
    reference: "Referenz",
    date: "Datum",
    validUntil: "Gültig bis",
    preparedFor: "Erstellt für",
    vessel: "Konfiguration",
    pricing: "Investitionsübersicht",
    delivery: "Lieferung",
    terms:
      "Alle Preise in EUR, zzgl. MwSt. und lokaler Registrierung. Der endgültige Vertrag steht unter dem Vorbehalt der Bauplatzbestätigung, der Werftspezifikation und der MAERSK-Buchungsbestätigung. Zahlung: 30 % bei Bestellung, 40 % nach CE-Abnahme und Probefahrt, 30 % vor Freigabe.",
    consultant: "Ihr Berater",
    consultantRole: "Senior Yacht Consultant · Yacht International",
    sendWhatsapp: "Konfiguration per WhatsApp senden",
    sendTelegram: "Konfiguration per Telegram senden",
    print: "Drucken / Als PDF speichern",
    download: "Angebot herunterladen",
    back: "Angaben bearbeiten",
    waIntro: "Hallo, ich möchte mit folgender Yacht-International-Konfiguration fortfahren:",
    waClient: "Kunde",
  },
  compare: {
    eyebrow: "Transparenter Mehrwert",
    title: "China Direkt vs. Europäische Werft",
    subtitle:
      "Identische CE-Zertifizierung. Identische Spezifikation. Ziehen Sie den Regler, um den Unterschied im eingesetzten Kapital zu sehen.",
    china: "China Direkt · CE-zertifiziert",
    europe: "Europäische Werft",
    price: "Yachtpreis",
    ce: "CE-Zertifizierung",
    ceValue: "Kategorie {cat} · Benannte Stelle",
    warranty: "Rumpfgarantie",
    warrantyChina: "5 J. Struktur · 2 J. Vollgarantie",
    warrantyEurope: "2–5 J. Struktur · 2 J. Vollgarantie",
    leadTime: "Lieferung",
    leadChina: "10–12 Wochen per MAERSK",
    leadEurope: "14–24 Monate Auftragsbestand",
    spec: "Spezifikation",
    specValue: "Gleiche Motoren, Verglasung, Teak & Elektronik",
    saved: "Ersparnis",
    savedNet: "Netto nach MAERSK-Lieferung & Zoll bis Hamburg",
    drag: "Ziehen",
  },
  roi: {
    eyebrow: "Investoren-Desk",
    title: "Charter-Rendite-Rechner",
    subtitle:
      "Kalkulieren Sie Ihre Yacht als professionell gemanagtes Charter-Investment in Dubai oder im Mittelmeer — und sehen Sie, wann sie sich amortisiert.",
    presets: "Marktvorgaben",
    presetNames: {
      dubai: { name: "Dubai Marina", season: "Okt – Mai" },
      marbella: { name: "Marbella", season: "Jun – Sep" },
      split: { name: "Split · Kroatien", season: "Mai – Okt" },
    },
    vesselValue: "Yachtwert",
    weeks: "Chartersaison",
    weeksUnit: "Wochen",
    rate: "Tagescharterrate",
    perDay: "/ Tag",
    utilisation: "Buchungsauslastung",
    gross: "Jährlicher Brutto-Charterumsatz",
    net: "Jährliches Nettoeinkommen",
    yield: "Nettorendite",
    breakEven: "Amortisation",
    years: "Jahre",
    costs: "Jährliche Kostenstruktur",
    commission: "Chartermanagement & Makler (25 %)",
    fixed: "Liegeplatz, Versicherung & Wartung (9 % p. a.)",
    crew: "Crew & Betrieb (3.000 € / Woche)",
    netShare: "Netto an Eigner",
    chart: "Kumuliertes Nettoeinkommen vs. Yachtwert",
    chartValue: "Yachtwert",
    year: "J",
    disclaimer:
      "Beispielhafte Prognose auf Basis aktueller Marktdurchschnitte. Ohne Abschreibung, Finanzierung und Steuern. Keine Anlageberatung.",
    notViable: "Bei diesen Werten nicht profitabel",
  },
  vault: {
    eyebrow: "Private Client Office",
    title: "Der VIP-Club & Live-Tracking-Vault",
    subtitle:
      "Die Mitgliedschaft öffnet Türen, die öffentliche Inserate nie öffnen — und nach Ihrer Bestellung wird jeder Meilenstein Ihrer Yacht in Ihrem privaten Vault dokumentiert.",
    badge: "Nur auf Einladung",
    offTitle: "Off-Market- & Saisonende-Vault",
    offText:
      "Diskreter Zugang zu Yachten, die nie öffentlich inseriert werden: Vorführboote zum Saisonende, freigewordene Bauplätze und private Brokerage-Verkäufe aus Dubai, von der Côte d’Azur und der Adria.",
    perks: [
      "Freigewordene Bauplätze bis zu 18 % unter Listenpreis",
      "Vorführboote zum Saisonende mit voller Garantie",
      "Privates Brokerage in Dubai, Cannes und Split",
    ],
    listings: [
      { title: "YI-58 Flybridge · Freier Bauplatz", meta: "Rumpf #017 · Hamburg · 9 Wochen", tag: "−74.000 €" },
      { title: "Gebrauchte 62-ft-Flybridge · 2023", meta: "Dubai Harbour · 210 Std.", tag: "Off-Market" },
      { title: "YI-38 Vorführboot · Champagne Gold", meta: "Marbella · Sofort", tag: "−21.500 €" },
    ],
    locked: "Nur für Mitglieder",
    request: "VIP-Zugang anfragen",
    trackBadge: "Vorschau Kundenportal",
    trackTitle: "Live-Tracking-Vault",
    trackText: "Jeder Kunde erhält einen privaten Vault, der seine Yacht vom ersten Harz bis zur Übergabe dokumentiert.",
    steps: [
      { title: "Rumpfbau & Werftfotos", text: "Wöchentliche hochauflösende Fotoprotokolle von Laminierung, Innenausbau und Motoreinbau." },
      { title: "CE-Zertifizierung & Probefahrt", text: "Abnahme durch die benannte Stelle, Konformitätserklärung und aufgezeichnete Probefahrtdaten." },
      { title: "MAERSK Live-Tracking", text: "Schiffsposition, ETA und versicherte Transportdokumente in Echtzeit." },
      { title: "Übergabe in der Marina", text: "Verzollung, Inbetriebnahme und Einweisung der Crew an Ihrem Liegeplatz." },
    ],
    live: "Live",
    sample: "Beispiel-Vault · YI-58 · Rumpf #017",
    status: "Status",
    photos: ["Rumpflaminierung", "Verklebung Decksform", "Maschinenraum · MAN i6-800"],
    trialData: [
      { label: "Höchstgeschw.", value: "31,4 kn" },
      { label: "Reise @ 2.050 U/min", value: "25,2 kn" },
      { label: "Geräusch Salon", value: "64 dB(A)" },
      { label: "Seegang", value: "Beaufort 4" },
    ],
    certificate: "CE-Kategorie A · Modul B + C · RCD 2013/53/EU",
    passed: "Bestanden",
    vesselLabel: "Reederei",
    containerLabel: "Buchung",
    etaLabel: "ETA Hamburg",
    etaValue: "Tag 24 von 42",
    routePorts: ["Ningbo", "Singapur", "Suez", "Hamburg"],
    handoverItems: [
      "Verzollung & Einfuhrabgaben erledigt",
      "Antifouling, Einwasserung & Inbetriebnahme",
      "Systemübergabe & Crew-Einweisung",
      "Schlüssel, Flaggenregistrierung & Dokumente",
    ],
    modal: {
      title: "VIP-Zugang anfragen",
      text: "Die Mitgliedschaft ist für qualifizierte Käufer kostenfrei. Jede Anfrage wird persönlich geprüft.",
      name: "Vollständiger Name",
      email: "E-Mail-Adresse",
      phone: "WhatsApp / Telegram",
      interest: "Hauptinteresse",
      interests: ["Neubau · China Direkt", "Off-Market-Brokerage", "Charter-Investment"],
      budget: "Investitionsrahmen",
      budgets: ["Unter 200.000 €", "200.000 – 400.000 €", "400.000 – 700.000 €", "Über 700.000 €"],
      submit: "Anfrage senden",
      successTitle: "Anfrage erhalten",
      successText: "Vielen Dank. Wir melden uns innerhalb von 24 Stunden persönlich mit Ihren Vault-Zugangsdaten.",
      whatsapp: "Weiter auf WhatsApp",
      telegram: "Weiter auf Telegram",
      waIntro: "Hallo, ich möchte Zugang zum VIP-Vault von Yacht International anfragen.",
    },
  },
  concierge: {
    open: "VIP-Concierge",
    title: "VIP-Yacht-Concierge",
    status: "Online · 24/7",
    greeting:
      "Guten Tag. Ich bin Ihr persönlicher Concierge von Yacht International. In vier kurzen Schritten bereite ich Ihr Briefing für unseren Senior-Berater vor.",
    questions: {
      type: "Welchen Yachttyp ziehen Sie in Betracht?",
      budget: "In welchem Investitionsrahmen bewegen Sie sich?",
      country: "Wohin soll Ihre Yacht geliefert werden?",
      timeline: "Wann möchten Sie Ihre Yacht übernehmen?",
    },
    options: {
      type: {
        sport: "Sportkreuzer · 35–40 ft",
        coupe: "Hardtop-Coupé · 45–50 ft",
        fly: "Flybridge · 55–60 ft",
        trideck: "Tri-Deck · ab 65 ft",
        brokerage: "Gebraucht / Brokerage",
      },
      budget: {
        b1: "Unter 200.000 €",
        b2: "200.000 – 400.000 €",
        b3: "400.000 – 700.000 €",
        b4: "Über 700.000 €",
      },
      country: {
        de: "Deutschland",
        es: "Spanien",
        hr: "Kroatien",
        fr: "Frankreich",
        ae: "VAE · Dubai",
        us: "USA · Miami",
        other: "Andere",
      },
      timeline: {
        now: "Innerhalb von 3 Monaten",
        mid: "3 – 6 Monate",
        late: "6 – 12 Monate",
        explore: "Ich informiere mich",
      },
    },
    recommendation: "Auf Basis Ihres Briefings empfehle ich die {model} — ab {price}, Lieferung in etwa {weeks} Wochen.",
    brokerageNote: "Wir stellen Ihnen innerhalb von 24 Stunden passende Off-Market- und Brokerage-Yachten zusammen.",
    summary: "Ihr Briefing",
    send: "Briefing per WhatsApp senden",
    sendTelegram: "Briefing per Telegram senden",
    restart: "Neu beginnen",
    typing: "Concierge schreibt",
    waIntro: "Hallo, ich wünsche eine private Beratung über Yacht International.",
    waLabels: {
      type: "Yachttyp",
      budget: "Budget",
      country: "Lieferung",
      timeline: "Zeitrahmen",
      model: "Empfohlenes Modell",
    },
    waOutro: "Bitte kontaktieren Sie mich mit Verfügbarkeit und einem Angebot.",
    contact: {
      title: "Kontaktdaten hinterlassen",
      hint: "Optional – unser Senior-Berater meldet sich persönlich bei Ihnen.",
      name: "Ihr Name",
      reach: "WhatsApp-Nummer oder E-Mail",
      send: "Daten senden",
      thanks: "Vielen Dank – wir melden uns in Kürze.",
      missing: "Bitte WhatsApp-Nummer oder E-Mail angeben.",
      failed: "Senden ist gerade nicht möglich. Bitte nutzen Sie WhatsApp oder Telegram unten.",
    },
  },
  manifesto: {
    eyebrow: "Unsere Überzeugung",
    text: "Eine Yacht sollte nach ihrer Bauqualität gewählt werden — nicht nach dem Namen am Werfttor. Deshalb beziehen wir direkt von CE-zertifizierten Werften, lassen jeden Rumpf unabhängig begutachten und liefern versichert bis in Ihre Marina. Dieselbe Handwerkskunst. Eine andere Rechnung.",
    signature: "Senior Yacht Consultant · Yacht International",
  },
  globe: {
    eyebrow: "Globale Logistik",
    title: "Eine Werft. Sechs Marinas. Jede Seemeile versichert.",
    subtitle:
      "Jede Yacht verlässt Ningbo auf einer MAERSK-Abfahrt — im Transportgestell gesichert, verlascht und allgefahren-versichert — und wird live verfolgt, bis sie Ihren Liegeplatz erreicht.",
    origin: "Ningbo",
    originNote: "Partnerwerften · China",
    transit: "Seetransport",
    days: "Tage",
    door: "Bestellung bis Übergabe",
    weeks: "Wochen",
    drag: "Ziehen zum Drehen",
    ports: {
      hamburg: { city: "Hamburg", country: "Deutschland" },
      marbella: { city: "Marbella", country: "Spanien" },
      split: { city: "Split", country: "Kroatien" },
      cannes: { city: "Cannes", country: "Frankreich" },
      dubai: { city: "Dubai Marina", country: "VAE" },
      miami: { city: "Miami", country: "USA" },
    },
    facts: [
      { value: "6", label: "Lieferhäfen auf drei Kontinenten" },
      { value: "100 %", label: "Allgefahren-Transportversicherung" },
      { value: "24/7", label: "Live-Tracking der Yacht in Ihrem Vault" },
    ],
  },
  finale: {
    eyebrow: "Private Beratung",
    title: "Ihr Liegeplatz wartet.",
    text: "Sagen Sie uns, wo Sie fahren. Innerhalb von 24 Stunden erhalten Sie ein persönliches Angebot — Modell, Spezifikation, Gesamtpreis und Liefertermin.",
    cta: "WhatsApp",
    telegram: "Telegram",
    secondary: "Ihre Yacht konfigurieren",
    note: "Antwort innerhalb von 24 Stunden · EN · DE · FR · IT · AR",
  },
  footer: {
    tagline: "Maßgeschneiderte Yachtvermittlung & direkter Schiffserwerb.",
    explore: "Entdecken",
    office: "Private Office",
    whatsapp: "WhatsApp",
    telegram: "Telegram",
    hubs: "Lieferhäfen",
    hubsValue: "Hamburg · Marbella · Split · Cannes · Dubai Marina · Miami",
    logistics: "Seelogistik über MAERSK · Allgefahren-versichert",
    legal:
      "Alle Preise sind unverbindlich, in EUR und verstehen sich zzgl. MwSt., Registrierung und lokaler Abgaben. Technische Änderungen vorbehalten. CE-Kategorie gemäß EU-Sportbootrichtlinie 2013/53/EU.",
    rights: "Alle Rechte vorbehalten.",
  },
  common: {
    close: "Schließen",
    standard: "Serie",
    weeks: "Wochen",
  },
};

const ar: Dict = {
  dir: "rtl",
  langName: "العربية",
  nav: {
    fleet: "الأسطول",
    configurator: "التخصيص",
    compare: "الصين مقابل أوروبا",
    logistics: "اللوجستيات",
    roi: "عائد التأجير",
    vault: "خزنة كبار العملاء",
    consult: "استشارة خاصة",
    menu: "القائمة",
    language: "اللغة",
  },
  hero: {
    loading: "جارٍ تحضير المشهد السينمائي",
    scroll: "مرّر للاستكشاف",
    scenes: [
      {
        kicker: "وساطة يخوت خاصة",
        title: "YACHT INTERNATIONAL",
        subtitle: "وساطة بحرية مصمّمة حسب الطلب واقتناء مباشر لليخوت",
      },
      {
        kicker: "١ — توريد مباشر",
        title: "من حوض بناء السفن إلى مرساك مباشرة",
        subtitle: "يخوت فاخرة حاصلة على شهادة CE مع ضمان دولي شامل",
      },
      {
        kicker: "٢ — لوجستيات عالمية",
        title: "لوجستيات MAERSK العالمية",
        subtitle: "شحن مؤمَّن إلى ألمانيا ودبي وإسبانيا والولايات المتحدة خلال ١٢ أسبوعاً تقريباً",
      },
      {
        kicker: "٣ — المجموعة",
        title: "هندسة تليق بالتميّز",
        subtitle: "بأسعار تقل حتى ٣٥–٤٥٪ عن أحواض بناء السفن الأوروبية — دون أي تنازل.",
      },
    ],
    cta: "خصّص يختك",
    secondary: "استكشف الأسطول",
  },
  stats: [
    { value: "35–45%", label: "توفير في رأس المال مقارنة بأحواض بناء السفن الأوروبية" },
    { value: "CE A / B", label: "معتمدة وفق توجيه الاتحاد الأوروبي للمراكب الترفيهية 2013/53/EU" },
    { value: "10–12", label: "أسبوعاً للتسليم المؤمَّن عبر MAERSK حتى الميناء" },
    { value: "5 سنوات", label: "ضمان هيكلي للبدن معترف به دولياً" },
  ],
  destinationsLabel: "نسلّم إلى",
  destinations: ["هامبورغ", "كيل", "ماربيا", "بالما", "سبليت", "كان", "دبي مارينا", "ميامي"],
  fleet: {
    eyebrow: "المجموعة",
    title: "أسطول رائد منتقى بعناية",
    subtitle:
      "أربع منصات مميّزة تبنيها أحواض شركائنا وفق معايير CE من الفئتين A وB — تُحدَّد مواصفاتها وتُفحص بشكل مستقل وتُسلَّم إلى مرساك عبر يخت إنترناشونال.",
    from: "ابتداءً من",
    length: "الطول",
    power: "القوة",
    guests: "الضيوف",
    ceCategory: "فئة CE",
    dossier: "الملف التقني",
    configure: "خصّص",
    twin: "2 ×",
    brokerage: {
      eyebrow: "الوساطة",
      title: "وساطة مختارة في أوروبا ودبي",
      text: "يخوت مستعملة مفحوصة من ألمانيا والريفييرا الفرنسية والأدرياتيكي ودبي مارينا — بسجل صيانة كامل وملكية خالية من الالتزامات وتسعير شفاف.",
      cta: "اطلب العروض الحالية",
      tags: ["فحص مستقل", "ملكية ووضع ضريبي موثّق", "إغلاق عبر حساب ضمان"],
    },
    models: {
      yi38: {
        tagline: "قارب رياضي معزّز بألياف الكربون، صُمّم لرحلات نهارية سريعة وسلسة في المتوسط.",
        hull: [
          "بدن من الألياف الزجاجية بتقنية الحقن الفراغي مع دعامات كربونية",
          "تصميم V عميق بزاوية 21° لإبحار جاف ومستقر",
          "منصة سباحة هيدروليكية وقُمرة مكسوّة بخشب الساج",
        ],
        interior: [
          "جناح المالك الأمامي بسرير مركزي",
          "مقاعد ومنصة قيادة بجلد إيطالي كريمي",
          "مطبخ بموقد حثّي وثلاجة مع مجمّد",
        ],
      },
      yi48: {
        tagline: "كوبيه بسقف صلب وزجاج بانورامي ورسوّ بعصا تحكم لرحلات ساحلية هادئة.",
        hull: [
          "بدن بتقنية حقن الراتنج مع عارضة معزّزة بالكيفلار",
          "سقف منزلق كهربائي وزجاج جانبي كامل الارتفاع",
          "نظام Volvo Penta IPS مع عصا تحكم وتثبيت ديناميكي للموقع",
        ],
        interior: [
          "جناح المالك بعرض اليخت الكامل في المنتصف",
          "مقصورتان للضيوف وحمّامان",
          "صالون مع بار وجلسة طعام على شكل U",
        ],
      },
      yi58: {
        tagline: "المعيار في فئة الفلاي بريدج: ثلاث مقصورات وغرفة طاقم وسطح علوي فسيح للاستقبال.",
        hull: [
          "بدن بتقنية حقن الراتنج مع قلب رغوي مغلق الخلايا",
          "مُجهّز لمثبّت الجيروسكوب Seakeeper 9",
          "منصة هيدروليكية لقوارب الخدمة حتى 3.2 م",
        ],
        interior: [
          "جناح رئيسي بعرض اليخت مع خزانة ملابس واسعة",
          "مقصورة VIP أمامية ومقصورة ضيوف مزدوجة ومقصورة طاقم",
          "فلاي بريدج مع بار وشواية ومساحات للتشمّس",
        ],
      },
      yi68: {
        tagline: "يخت ثلاثي الطوابق مع صالة علوية ونادٍ شاطئي وأماكن إقامة كاملة للطاقم.",
        hull: [
          "بدن شبه إزاحي مع بنية علوية بقلب رغوي",
          "مثبّتات تعمل عند السكون مع دافعات أمامية وخلفية",
          "نادٍ شاطئي قابل للطي ومرآب لقارب خدمة بطول 4.0 م",
        ],
        interior: [
          "جناح المالك بنوافذ بانورامية وصالة خاصة",
          "أربع مقصورات ضيوف بحمّامات خاصة ومقصورتان للطاقم",
          "صالة علوية مع بار وسينما وتناول طعام في الهواء الطلق",
        ],
      },
    },
  },
  dossier: {
    title: "الملف التقني",
    dimensions: "الأبعاد الرئيسية",
    performance: "الأداء والدفع",
    hull: "البدن والبناء",
    interior: "التصميم الداخلي والراحة",
    included: "مشمول كمعيار",
    loa: "الطول الكلي",
    beam: "العرض",
    draft: "الغاطس",
    displacement: "الإزاحة (فارغ)",
    fuel: "سعة الوقود",
    water: "المياه العذبة",
    guests: "الضيوف",
    guestsValue: "{day} نهاراً · {night} للمبيت",
    cabins: "المقصورات",
    cabinsValue: "{cabins} مقصورات · {berths} أسرّة",
    crewCabins: "مقصورات الطاقم",
    topSpeed: "السرعة القصوى",
    cruise: "سرعة الإبحار",
    range: "المدى بسرعة الإبحار",
    engineStd: "نظام الدفع القياسي",
    engineOptions: "خيارات الدفع",
    certification: "الاعتماد",
    certificationValue: "فئة CE {cat} · RCD 2013/53/EU · جهة معتمدة",
    includedItems: [
      "إعلان المطابقة CE وشهادة الباني",
      "ضمان هيكلي للبدن 5 سنوات وضمان شامل لمدة سنتين",
      "تجربة بحرية قبل التسليم مع تقرير فحص مستقل",
      "تأمين شامل على الشحنة البحرية عبر MAERSK",
    ],
    request: "اطلب المواصفات الكاملة",
    configureThis: "خصّص هذا الطراز",
    europeanPrice: "سعر البناء الأوروبي المماثل",
    knots: "عقدة",
    nm: "ميل بحري",
    litres: "لتر",
    tonnes: "طن",
  },
  config: {
    eyebrow: "الأتيليه",
    title: "خصّص يختك",
    subtitle:
      "حدّد مواصفات يختك تماماً كما سيغادر حوض البناء. تتحدّث جميع الأرقام مباشرة — بما في ذلك الشحن المؤمَّن عبر MAERSK إلى المرسى الذي تختاره.",
    steps: {
      model: "الطراز",
      hull: "لون البدن",
      interior: "التشطيب الداخلي",
      engine: "نظام الدفع",
      navigation: "حزمة الملاحة",
      port: "ميناء الوصول",
    },
    included: "مشمول",
    hulls: {
      obsidian: "أوبسيديان منتصف الليل",
      alabaster: "أبيض لؤلؤي",
      champagne: "ذهبي شامبانيا",
      adriatic: "كحلي أدرياتيكي",
    },
    hullFinish: {
      obsidian: "طلاء عالي اللمعان",
      alabaster: "جل كوت مميّز",
      champagne: "طلاء معدني Awlgrip",
      adriatic: "طلاء بطبقة لامعة شفافة",
    },
    trims: {
      cream: "جلد إيطالي كريمي وخشب الساج",
      cognac: "كونياك وخشب الجوز",
      carbon: "كربون وحجر الأردواز",
    },
    trimNotes: {
      cream: "جلد نابا · خشب ساج صلب فاخر",
      cognac: "جلد بخياطة يدوية · قشرة جوز متناظرة",
      carbon: "كربون مسبق التشريب · أردواز مصقول · ألكانتارا",
    },
    engineTiers: { std: "قياسي", performance: "أداء", signature: "سيغنتشر" },
    navTiers: {
      essential: "قيادة أساسية",
      pro: "أوفشور برو",
      bridge: "جسر زجاجي متكامل",
    },
    ports: {
      hamburg: { city: "هامبورغ", country: "ألمانيا", via: "ميناء هامبورغ" },
      dubai: { city: "دبي مارينا", country: "الإمارات", via: "جبل علي" },
      marbella: { city: "ماربيا", country: "إسبانيا", via: "الجزيرة الخضراء" },
      miami: { city: "ميامي", country: "الولايات المتحدة", via: "بورت إيفرغليدز" },
    },
    preview: "معاينة مباشرة",
    breakdown: "تفصيل السعر",
    baseVessel: "اليخت الأساسي · معتمد CE، تسليم الحوض",
    hullLine: "تشطيب البدن",
    interiorLine: "التشطيب الداخلي",
    engineLine: "ترقية نظام الدفع",
    navLine: "حزمة الملاحة",
    vesselSubtotal: "المجموع الفرعي لليخت",
    freight: "شحن MAERSK والمهد والتثبيت",
    insurance: "تأمين شامل على الشحنة البحرية",
    handling: "مناولة الميناء والتخليص الجمركي والتشغيل",
    duty: "رسوم الاستيراد (تقديرية)",
    landed: "الإجمالي في مرساك",
    exVat: "لا يشمل ضريبة القيمة المضافة والتسجيل. الأسعار استرشادية وتخضع لتأكيد موعد البناء.",
    euEquivalent: "سعر حوض بناء أوروبي مماثل",
    youSave: "رأس المال الموفَّر",
    timeline: "الجدول الزمني للتسليم",
    weeks: "أسابيع",
    week: "الأسبوع",
    weekShort: "أ",
    phases: {
      order: "الطلب وحجز موعد البناء",
      factory: "التشطيب في المصنع وسجل الصور",
      trial: "فحص CE والتجربة البحرية",
      transit: "الشحن البحري عبر MAERSK",
      handover: "التخليص والتسليم في المرسى",
    },
    methods: { flatrack: "حاوية MAERSK مسطّحة 40 قدماً", roro: "MAERSK رورو / شحن عام" },
    shippingMethod: "طريقة الشحن",
    route: "المسار",
    routeFrom: "نينغبو",
    eta: "موعد التسليم المتوقع",
    generate: "إنشاء ملخص العرض الرسمي",
    payment: "جدول الدفع",
    paymentSteps: [
      "30% عند الطلب — حجز موعد البناء",
      "40% بعد فحص CE والتجربة البحرية",
      "30% قبل الإفراج من MAERSK",
    ],
  },
  offer: {
    title: "ملخص العرض الرسمي",
    subtitle: "احصل على عرض رسمي مفصّل لتخصيصك — يُعدّه كبير مستشارينا شخصياً.",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    contact: "واتساب / تيليغرام",
    contactPlaceholder: "+971 … أو @اسم_المستخدم",
    submit: "إنشاء ورقة العرض",
    required: "يرجى تعبئة جميع الحقول.",
    invalidEmail: "يرجى إدخال بريد إلكتروني صحيح.",
    privacy: "تُستخدم بياناتك فقط لإعداد عرضك ولا تتم مشاركتها مطلقاً.",
    sheetTitle: "ورقة العرض",
    indicative: "عرض استرشادي",
    reference: "المرجع",
    date: "التاريخ",
    validUntil: "صالح حتى",
    preparedFor: "أُعدّ لـ",
    vessel: "تخصيص اليخت",
    pricing: "ملخص الاستثمار",
    delivery: "التسليم",
    terms:
      "جميع الأسعار باليورو ولا تشمل ضريبة القيمة المضافة والتسجيل المحلي. يخضع العقد النهائي لتأكيد موعد البناء وورقة مواصفات الحوض وتأكيد حجز MAERSK. الدفع: 30% عند الطلب، 40% بعد فحص CE والتجربة البحرية، 30% قبل الإفراج.",
    consultant: "مستشارك",
    consultantRole: "كبير مستشاري اليخوت · يخت إنترناشونال",
    sendWhatsapp: "أرسل التخصيص عبر واتساب",
    sendTelegram: "أرسل التخصيص عبر تيليغرام",
    print: "طباعة / حفظ PDF",
    download: "تنزيل العرض",
    back: "تعديل البيانات",
    waIntro: "مرحباً، أرغب في المتابعة بالتخصيص التالي من يخت إنترناشونال:",
    waClient: "العميل",
  },
  compare: {
    eyebrow: "قيمة شفافة",
    title: "الصين مباشرة مقابل الحوض الأوروبي",
    subtitle: "شهادة CE مطابقة. مواصفات مطابقة. اسحب الفاصل لتكتشف الفرق في رأس المال المستثمر.",
    china: "الصين مباشرة · معتمد CE",
    europe: "حوض بناء أوروبي",
    price: "سعر اليخت",
    ce: "شهادة CE",
    ceValue: "الفئة {cat} · جهة معتمدة",
    warranty: "ضمان البدن",
    warrantyChina: "5 سنوات هيكلي · سنتان شامل",
    warrantyEurope: "2–5 سنوات هيكلي · سنتان شامل",
    leadTime: "التسليم",
    leadChina: "10–12 أسبوعاً عبر MAERSK",
    leadEurope: "قائمة انتظار 14–24 شهراً",
    spec: "المواصفات",
    specValue: "نفس المحركات والزجاج والساج والإلكترونيات",
    saved: "رأس المال الموفَّر",
    savedNet: "صافي بعد شحن MAERSK والرسوم حتى هامبورغ",
    drag: "اسحب",
  },
  roi: {
    eyebrow: "مكتب المستثمرين",
    title: "حاسبة عائد التأجير",
    subtitle: "احسب يختك كأصل تأجير مُدار باحترافية في دبي أو البحر المتوسط — واعرف متى يسترد قيمته.",
    presets: "إعدادات الأسواق",
    presetNames: {
      dubai: { name: "دبي مارينا", season: "أكتوبر – مايو" },
      marbella: { name: "ماربيا", season: "يونيو – سبتمبر" },
      split: { name: "سبليت · كرواتيا", season: "مايو – أكتوبر" },
    },
    vesselValue: "قيمة اليخت",
    weeks: "موسم التأجير",
    weeksUnit: "أسبوعاً",
    rate: "سعر التأجير اليومي",
    perDay: "/ يوم",
    utilisation: "نسبة الإشغال",
    gross: "إجمالي إيرادات التأجير السنوية",
    net: "صافي الدخل السنوي",
    yield: "صافي العائد",
    breakEven: "استرداد التكلفة",
    years: "سنوات",
    costs: "هيكل التكاليف السنوية",
    commission: "إدارة التأجير والوساطة (25%)",
    fixed: "المرسى والتأمين والصيانة (9% سنوياً)",
    crew: "الطاقم والتشغيل (3,000 € / أسبوع)",
    netShare: "الصافي للمالك",
    chart: "صافي الدخل التراكمي مقابل قيمة اليخت",
    chartValue: "قيمة اليخت",
    year: "س",
    disclaimer: "توقّع توضيحي مبني على متوسطات السوق الحالية. لا يشمل الاستهلاك والتمويل والضرائب. ليس نصيحة مالية.",
    notViable: "غير مربح بهذه الإعدادات",
  },
  vault: {
    eyebrow: "مكتب العملاء الخاص",
    title: "نادي كبار العملاء وخزنة التتبع المباشر",
    subtitle: "العضوية تفتح أبواباً لا تفتحها الإعلانات العامة — وبعد طلبك، تُوثَّق كل مرحلة من مراحل يختك في خزنتك الخاصة.",
    badge: "بالدعوة فقط",
    offTitle: "خزنة العروض الحصرية ونهاية الموسم",
    offText:
      "وصول سرّي إلى يخوت لا تُعرض علناً أبداً: قوارب عرض نهاية الموسم، ومواعيد بناء متاحة، وصفقات وساطة خاصة من دبي والريفييرا الفرنسية والأدرياتيكي.",
    perks: [
      "مواعيد بناء متاحة بخصم يصل إلى 18% من السعر",
      "قوارب عرض نهاية الموسم بضمان كامل",
      "وساطة خاصة في دبي وكان وسبليت",
    ],
    listings: [
      { title: "YI-58 فلاي بريدج · موعد بناء متاح", meta: "بدن #017 · هامبورغ · 9 أسابيع", tag: "−74,000 €" },
      { title: "فلاي بريدج 62 قدماً مستعمل · 2023", meta: "دبي هاربر · 210 ساعة", tag: "حصري" },
      { title: "YI-38 قارب عرض · ذهبي شامبانيا", meta: "ماربيا · فوري", tag: "−21,500 €" },
    ],
    locked: "للأعضاء فقط",
    request: "اطلب عضوية كبار العملاء",
    trackBadge: "معاينة بوابة العملاء",
    trackTitle: "خزنة التتبع المباشر",
    trackText: "يحصل كل عميل على خزنة خاصة توثّق يخته من أول طبقة راتنج حتى التسليم النهائي.",
    steps: [
      { title: "بناء البدن وصور المصنع", text: "سجلات صور أسبوعية عالية الدقة للتصفيح والنجارة وتركيب المحركات." },
      { title: "شهادة CE والتجربة البحرية", text: "فحص الجهة المعتمدة وإعلان المطابقة وبيانات التجربة البحرية المسجّلة." },
      { title: "تتبع MAERSK المباشر", text: "موقع السفينة وموعد الوصول ووثائق الشحن المؤمَّن لحظة بلحظة." },
      { title: "التسليم في المرسى", text: "التخليص الجمركي والتشغيل وتعريف الطاقم في مرساك." },
    ],
    live: "مباشر",
    sample: "خزنة عميل نموذجية · YI-58 · بدن #017",
    status: "الحالة",
    photos: ["تصفيح البدن", "تثبيت قالب السطح", "غرفة المحركات · MAN i6-800"],
    trialData: [
      { label: "السرعة القصوى", value: "31.4 عقدة" },
      { label: "إبحار عند 2,050 دورة", value: "25.2 عقدة" },
      { label: "الضجيج في الصالون", value: "64 dB(A)" },
      { label: "حالة البحر", value: "بوفورت 4" },
    ],
    certificate: "فئة CE A · الوحدة B + C · RCD 2013/53/EU",
    passed: "ناجح",
    vesselLabel: "الناقل",
    containerLabel: "الحجز",
    etaLabel: "الوصول إلى هامبورغ",
    etaValue: "اليوم 24 من 42",
    routePorts: ["نينغبو", "سنغافورة", "السويس", "هامبورغ"],
    handoverItems: [
      "إتمام التخليص الجمركي ورسوم الاستيراد",
      "الطلاء المضاد للحشف والإنزال والتشغيل",
      "تسليم الأنظمة وتعريف الطاقم",
      "المفاتيح وتسجيل العَلَم والوثائق",
    ],
    modal: {
      title: "اطلب عضوية كبار العملاء",
      text: "العضوية مجانية للمشترين المؤهلين. يُراجع كل طلب شخصياً.",
      name: "الاسم الكامل",
      email: "البريد الإلكتروني",
      phone: "واتساب / تيليغرام",
      interest: "الاهتمام الرئيسي",
      interests: ["بناء جديد · الصين مباشرة", "وساطة حصرية", "استثمار في التأجير"],
      budget: "نطاق الاستثمار",
      budgets: ["أقل من 200,000 €", "200,000 – 400,000 €", "400,000 – 700,000 €", "أكثر من 700,000 €"],
      submit: "أرسل الطلب",
      successTitle: "تم استلام طلبك",
      successText: "شكراً لك. سنتواصل معك شخصياً خلال 24 ساعة مع بيانات الدخول إلى خزنتك.",
      whatsapp: "تابع عبر واتساب",
      telegram: "تابع عبر تيليغرام",
      waIntro: "مرحباً، أرغب في طلب الوصول إلى خزنة كبار العملاء لدى يخت إنترناشونال.",
    },
  },
  concierge: {
    open: "الكونسيرج",
    title: "كونسيرج اليخوت لكبار العملاء",
    status: "متصل · على مدار الساعة",
    greeting: "أهلاً بك. أنا الكونسيرج الخاص بك في يخت إنترناشونال. في أربع خطوات قصيرة سأُعدّ ملخص طلبك لكبير مستشارينا.",
    questions: {
      type: "ما نوع اليخت الذي تفكر فيه؟",
      budget: "ما هو نطاق استثمارك؟",
      country: "إلى أين تريد تسليم يختك؟",
      timeline: "متى ترغب في استلام يختك؟",
    },
    options: {
      type: {
        sport: "قارب رياضي · 35–40 قدماً",
        coupe: "كوبيه بسقف صلب · 45–50 قدماً",
        fly: "فلاي بريدج · 55–60 قدماً",
        trideck: "ثلاثي الطوابق · 65 قدماً فأكثر",
        brokerage: "مستعمل / وساطة",
      },
      budget: {
        b1: "أقل من 200,000 €",
        b2: "200,000 – 400,000 €",
        b3: "400,000 – 700,000 €",
        b4: "أكثر من 700,000 €",
      },
      country: {
        de: "ألمانيا",
        es: "إسبانيا",
        hr: "كرواتيا",
        fr: "فرنسا",
        ae: "الإمارات · دبي",
        us: "الولايات المتحدة · ميامي",
        other: "أخرى",
      },
      timeline: {
        now: "خلال 3 أشهر",
        mid: "3 – 6 أشهر",
        late: "6 – 12 شهراً",
        explore: "أستكشف الخيارات",
      },
    },
    recommendation: "بناءً على طلبك، أوصي بـ {model} — ابتداءً من {price}، والتسليم خلال {weeks} أسبوعاً تقريباً.",
    brokerageNote: "سنختار لك يخوتاً حصرية ومستعملة مطابقة خلال 24 ساعة.",
    summary: "ملخص طلبك",
    send: "أرسل الملخص عبر واتساب",
    sendTelegram: "أرسل الملخص عبر تيليغرام",
    restart: "ابدأ من جديد",
    typing: "الكونسيرج يكتب",
    waIntro: "مرحباً، أرغب في استشارة خاصة عبر يخت إنترناشونال.",
    waLabels: {
      type: "نوع اليخت",
      budget: "الميزانية",
      country: "التسليم",
      timeline: "الموعد",
      model: "الطراز المقترح",
    },
    waOutro: "يرجى التواصل معي بخصوص التوفر والعرض.",
    contact: {
      title: "اترك بيانات التواصل",
      hint: "اختياري – سيتواصل معك مستشارنا الأول شخصيًا.",
      name: "اسمك",
      reach: "رقم واتساب أو البريد الإلكتروني",
      send: "إرسال بياناتي",
      thanks: "شكرًا لك – سنتواصل معك قريبًا.",
      missing: "يرجى إدخال رقم واتساب أو بريد إلكتروني.",
      failed: "تعذّر الإرسال الآن. يرجى استخدام واتساب أو تيليجرام أدناه.",
    },
  },
  manifesto: {
    eyebrow: "قناعتنا",
    text: "اليخت يُختار لجودة بنائه — لا للاسم المكتوب على بوابة الحوض. لذلك نتعامل مباشرة مع أحواض معتمدة بشهادة CE، ونفحص كل بدن فحصاً مستقلاً، ونسلّمه مؤمَّناً إلى مرساك. الحِرفية ذاتها. بمعادلة مختلفة.",
    signature: "كبير مستشاري اليخوت · يخت إنترناشونال",
  },
  globe: {
    eyebrow: "لوجستيات عالمية",
    title: "حوض واحد. ستة مراسٍ. كل ميل مؤمَّن.",
    subtitle:
      "يغادر كل يخت نينغبو على متن رحلة MAERSK — مثبّتاً في مهده ومؤمَّناً تأميناً شاملاً — ويُتتبَّع مباشرةً حتى يصل إلى مرساك.",
    origin: "نينغبو",
    originNote: "أحواض شركائنا · الصين",
    transit: "الشحن البحري",
    days: "يوماً",
    door: "من الطلب إلى التسليم",
    weeks: "أسبوعاً",
    drag: "اسحب للتدوير",
    ports: {
      hamburg: { city: "هامبورغ", country: "ألمانيا" },
      marbella: { city: "ماربيا", country: "إسبانيا" },
      split: { city: "سبليت", country: "كرواتيا" },
      cannes: { city: "كان", country: "فرنسا" },
      dubai: { city: "دبي مارينا", country: "الإمارات" },
      miami: { city: "ميامي", country: "الولايات المتحدة" },
    },
    facts: [
      { value: "6", label: "مراكز تسليم في ثلاث قارات" },
      { value: "100%", label: "تأمين شامل على الشحنة البحرية" },
      { value: "24/7", label: "تتبع مباشر للسفينة في خزنتك" },
    ],
  },
  finale: {
    eyebrow: "استشارة خاصة",
    title: "مرساك بانتظارك.",
    text: "أخبرنا أين تُبحر. خلال 24 ساعة تتلقى عرضاً شخصياً — الطراز والمواصفات والسعر الإجمالي وموعد التسليم.",
    cta: "واتساب",
    telegram: "تيليغرام",
    secondary: "خصّص يختك",
    note: "الرد خلال 24 ساعة · EN · DE · FR · IT · AR",
  },
  footer: {
    tagline: "وساطة بحرية مصمّمة حسب الطلب واقتناء مباشر لليخوت.",
    explore: "استكشف",
    office: "المكتب الخاص",
    whatsapp: "واتساب",
    telegram: "تيليغرام",
    hubs: "مراكز التسليم",
    hubsValue: "هامبورغ · ماربيا · سبليت · كان · دبي مارينا · ميامي",
    logistics: "لوجستيات بحرية عبر MAERSK · تأمين شامل",
    legal:
      "جميع الأسعار استرشادية باليورو ولا تشمل ضريبة القيمة المضافة والتسجيل والرسوم المحلية. المواصفات قابلة للتغيير دون إشعار. فئة CE وفق توجيه الاتحاد الأوروبي 2013/53/EU.",
    rights: "جميع الحقوق محفوظة.",
  },
  common: {
    close: "إغلاق",
    standard: "قياسي",
    weeks: "أسابيع",
  },
};

export const DICTS: Record<Lang, Dict> = { en, de, fr, it, ar };
