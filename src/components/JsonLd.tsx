import type { Catalog } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

/** Structured data (schema.org) so Google understands the business and can show the yachts as rich results. */
export function JsonLd({ catalog }: { catalog: Catalog }) {
  const phone = `+${catalog.settings.whatsappNumber}`;
  const graph = [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: "Yacht International",
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      image: `${SITE_URL}/og.jpg`,
      description:
        "Luxury yacht brokerage and direct vessel acquisition: CE-certified yachts direct from the shipyard with insured MAERSK delivery worldwide.",
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: phone,
          contactType: "sales",
          availableLanguage: ["English", "German", "French", "Italian", "Arabic"],
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Yacht International",
      inLanguage: ["en", "de", "fr", "it", "ar"],
      publisher: { "@id": `${SITE_URL}/#org` },
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#fleet`,
      name: "Yacht International fleet",
      itemListElement: catalog.models.map((m, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Product",
          name: `${m.name} (${m.code})`,
          category: "Motor yacht",
          description:
            m.description?.en ||
            `${m.name}: ${m.lengthM} m CE category ${m.ceCategory} motor yacht, top speed ${m.topSpeedKn} kn, ${m.cabins} cabins.`,
          image: m.image.startsWith("http") ? m.image : `${SITE_URL}${m.image}`,
          brand: { "@type": "Brand", name: "Yacht International" },
          offers: {
            "@type": "Offer",
            url: `${SITE_URL}/#fleet`,
            priceCurrency: "EUR",
            price: Math.round(m.basePrice),
            availability: "https://schema.org/InStock",
            seller: { "@id": `${SITE_URL}/#org` },
          },
        },
      })),
    },
  ];
  return (
    <script
      type="application/ld+json"
      // `<` is escaped so admin-entered text can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") }}
    />
  );
}
