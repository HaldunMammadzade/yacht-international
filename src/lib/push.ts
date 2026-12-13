import "server-only";
import { sendNotification, setVapidDetails } from "web-push";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./supabase/env";

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY ?? "";
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const SUBJECT = process.env.VAPID_SUBJECT || "mailto:info@yacht-international.com";

export const isPushConfigured = Boolean(PUBLIC_KEY && PRIVATE_KEY && SERVICE_KEY && SUPABASE_URL);

/**
 * Sends a push notification to every admin device that enabled notifications.
 * Never throws: a failed push must not break the visitor's inquiry. The service-role key stays on the server.
 */
export async function notifyAdmins(payload: PushPayload) {
  if (!isPushConfigured) return;
  try {
    setVapidDetails(SUBJECT, PUBLIC_KEY, PRIVATE_KEY);
    const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data } = await db.from("push_subscriptions").select("endpoint, p256dh, auth");
    if (!data?.length) return;
    const body = JSON.stringify(payload);
    await Promise.all(
      data.map(async (s) => {
        try {
          await sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, { TTL: 60 * 60 * 24, urgency: "high" });
        } catch (e) {
          const status = (e as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) await db.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
        }
      }),
    );
  } catch {
    // ignore
  }
}
