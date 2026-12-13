"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_CATALOG, contactFor, type Catalog } from "@/lib/data";

const CatalogContext = createContext<Catalog>(DEFAULT_CATALOG);

/** Supplies the live (or default) fleet, add-ons, shipping and ROI data to the public calculators. */
export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  return useContext(CatalogContext);
}

/** WhatsApp / Telegram helpers bound to the desk number configured by the business owner. */
export function useContact() {
  const { settings } = useCatalog();
  return useMemo(() => contactFor(settings.whatsappNumber), [settings.whatsappNumber]);
}
