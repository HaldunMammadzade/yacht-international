"use server";

import { isSupabaseConfigured } from "./supabase/env";
import { createPublicClient } from "./supabase/server";

export interface InquiryInput {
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
        source: input.source,
        client_name: clip(input.name, 200),
        email: clip(input.email, 320),
        phone_whatsapp: clip(input.phone, 64),
        selected_yacht: clip(input.yacht, 200),
        estimated_total: Number.isFinite(total) && total > 0 ? Math.round(total) : 0,
        configuration_summary: JSON.parse(summary),
        status: "new",
      });
    return error ? { ok: false, reason: "failed" } : { ok: true };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
