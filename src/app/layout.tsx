import type { Metadata, Viewport } from "next";
import { Amiri, Cinzel, Plus_Jakarta_Sans, Tajawal } from "next/font/google";
import "lenis/dist/lenis.css";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Latin fonts skip the metric fallback so Arabic glyphs fall through to Amiri / Tajawal.
const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  adjustFontFallback: false,
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  adjustFontFallback: false,
  display: "swap",
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic"],
  weight: ["300", "400", "500", "700"],
  display: "swap",
});

const siteUrl = SITE_URL;
const siteTitle = "Yacht International — Buy CE-Certified Luxury Yachts Direct from the Shipyard";
const siteDescription =
  "CE-certified luxury yachts direct from the shipyard at up to 35–45% below European pricing, plus curated European & Dubai brokerage. Insured MAERSK delivery to Germany, Spain, Croatia, France, Dubai and Miami in 10–12 weeks.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s · Yacht International",
  },
  description: siteDescription,
  applicationName: "Yacht International",
  authors: [{ name: "Yacht International" }],
  creator: "Yacht International",
  publisher: "Yacht International",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  category: "Boats & Yachts",
  keywords: [
    "buy yacht",
    "yacht kaufen",
    "Yacht aus China kaufen",
    "yacht direkt ab Werft",
    "yacht à vendre",
    "yacht in vendita",
    "يخوت للبيع",
    "yacht brokerage",
    "luxury yacht",
    "CE certified yacht",
    "flybridge yacht",
    "Dubai Marina yacht",
    "yacht import Germany",
    "MAERSK yacht shipping",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: "en_GB",
    alternateLocale: ["de_DE", "fr_FR", "it_IT", "ar_AE"],
    url: "/",
    siteName: "Yacht International",
    title: "Yacht International",
    description:
      "Direct from shipyard to your marina. CE-certified luxury vessels with full international warranty.",
    // JPEG — WhatsApp / Telegram / LinkedIn read this more reliably than WebP.
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Yacht International — bespoke maritime brokerage",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yacht International",
    description:
      "Direct from shipyard to your marina. CE-certified luxury vessels with full international warranty.",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Yacht International — bespoke maritime brokerage",
      },
    ],
  },
  appleWebApp: {
    title: "Yacht International",
    statusBarStyle: "black-translucent",
    capable: true,
  },
  other: {
    "msapplication-TileColor": "#040812",
  },
};

export const viewport: Viewport = {
  themeColor: "#040812",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${cinzel.variable} ${jakarta.variable} ${amiri.variable} ${tajawal.variable} antialiased`}
    >
      <body className="min-h-full bg-midnight font-sans text-alabaster">
        {children}
      </body>
    </html>
  );
}
