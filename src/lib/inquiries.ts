"use server";

import { after } from "next/server";
import { notifyAdmins } from "./push";
import { isSupabaseConfigured } from "./supabase/env";
import { createPublicClient } from "./supabase/server";

export interface InquiryInput {
  /** Client-generated id so the visitor can add contact details to the same lead afterwards. */
  id?: string;
  source: "configurator" | "concierge";
  name?: string;
  email?: string;
  phone?: string;
  yacht?: string;
  total?: number;
  summary?: Record<string, unknown>;
}

export type InquiryResult = { ok: true } | { ok: false; reason: "not_configured" | "invalid" | "failed" };

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * Stores a lead from the public site in `inquiries`. Row Level Security only lets the public insert
 * new rows (never read them), so the anon key is safe here. Silently skipped when Supabase is not set up.
 */
export async function submitInquiry(input: InquiryInput): Promise<InquiryResult> {
  if (!isSupabaseConfigured) return { ok: false, reason: "not_configured" };
  if (input?.source !== "configurator" && input?.source !== "concierge") return { ok: false, reason: "invalid" };

  const total = Number(input.total);
  const summary = JSON.stringify(input.summary ?? {});
  if (summary.length > 20_000) return { ok: false, reason: "invalid" };

  try {
    const { error } = await createPublicClient()
      .from("inquiries")
      .insert({
        ...(typeof input.id === "string" && /^[0-9a-f-]{36}$/i.test(input.id) ? { id: input.id } : {}),
        source: input.source,
        client_name: clip(input.name, 200),
        email: clip(input.email, 320),
        phone_whatsapp: clip(input.phone, 64),
        selected_yacht: clip(input.yacht, 200),
        estimated_total: Number.isFinite(total) && total > 0 ? Math.round(total) : 0,
        configuration_summary: JSON.parse(summary),
        status: "new",
      });
    if (error) return { ok: false, reason: "failed" };
    after(() =>
      notifyAdmins({
        title: "Neue Anfrage · Yacht International",
        body: [
          input.source === "concierge" ? "Concierge" : "Konfigurator",
          clip(input.name, 80) || "Neuer Interessent",
          clip(input.yacht, 80),
          total > 0 ? `${Math.round(total).toLocaleString("de-DE")} €` : "",
        ]
          .filter(Boolean)
          .join(" · "),
        url: "/admin",
        tag: "inquiry",
      }),
    );
    return { ok: true };
  } catch {
    return { ok: false, reason: "failed" };
  }
}

/**
 * Adds name / contact details to a lead the visitor created a moment ago.
 * Goes through a restricted database function (see schema.sql) — the public cannot update rows directly.
 */
export async function attachInquiryContact(input: { id: string; name?: string; contact: string }): Promise<InquiryResult> {
  if (!isSupabaseConfigured) return { ok: false, reason: "not_configured" };
  const contact = clip(input.contact, 320);
  if (!/^[0-9a-f-]{36}$/i.test(input.id ?? "") || !contact) return { ok: false, reason: "invalid" };
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  try {
    const { error } = await createPublicClient().rpc("attach_inquiry_contact", {
      p_id: input.id,
      p_name: clip(input.name, 200),
      p_email: isEmail ? contact : "",
      p_phone: isEmail ? "" : clip(contact, 64),
    });
    if (error) return { ok: false, reason: "failed" };
    after(() =>
      notifyAdmins({
        title: "Kontaktdaten erhalten · Yacht International",
        body: [clip(input.name, 80), contact].filter(Boolean).join(" · "),
        url: "/admin",
        tag: "inquiry-contact",
      }),
    );
    return { ok: true };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
