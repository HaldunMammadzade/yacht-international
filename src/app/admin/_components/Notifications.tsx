"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Bell, BellOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { inquiryPulse, removePushSubscription, savePushSubscription } from "../actions";
import { useAdmin } from "../_i18n/provider";
import { useToast } from "./toast";
import { cx } from "./ui";

const STORE = "yi-admin-notify";
const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

interface Ctx {
  enabled: boolean;
  busy: boolean;
  toggle: () => void;
}
const NotifyContext = createContext<Ctx>({ enabled: false, busy: false, toggle: () => undefined });
export const useNotify = () => useContext(NotifyContext);

const urlBase64ToUint8Array = (b64: string) => {
  const padded = (b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

/** A pleasant two-note chime, repeated, generated with the Web Audio API (no sound file needed). */
function playChime(ctx: AudioContext) {
  const now = ctx.currentTime;
  const notes = [880, 1318.5, 880, 1318.5];
  notes.forEach((freq, i) => {
    const start = now + i * 0.28;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.35, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.45);
  });
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { t, eur } = useAdmin();
  const n8 = t.notify;
  const toast = useToast();
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const enabledRef = useRef(false);
  const unseen = useRef(0);
  const baseTitle = useRef("");

  const ensureAudio = useCallback(() => {
    if (!audio.current) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctor) audio.current = new Ctor();
    }
    void audio.current?.resume();
    return audio.current;
  }, []);

  /* Restore the saved choice; browsers only allow sound after a user gesture, so unlock on first interaction. */
  useEffect(() => {
    baseTitle.current = document.title;
    const on = localStorage.getItem(STORE) === "1" && (typeof Notification === "undefined" || Notification.permission !== "denied");
    enabledRef.current = on;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnabled(on);
    const unlock = () => {
      if (enabledRef.current) ensureAudio();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    const clear = () => {
      if (document.visibilityState === "visible") {
        unseen.current = 0;
        document.title = baseTitle.current;
      }
    };
    document.addEventListener("visibilitychange", clear);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [ensureAudio]);

  /* Live feed: every new inquiry appears instantly, with a sound when notifications are on.
     Two independent channels feed the same handler (deduplicated by id):
       1. Supabase Realtime (instant) — authenticated explicitly, otherwise RLS would hide the rows;
       2. a light poll every 12 s and on tab focus — guarantees delivery behind proxies / flaky sockets. */
  const seen = useRef<Set<string>>(new Set());
  const onNew = useRef<(row: { id: string; client_name?: string; selected_yacht?: string; estimated_total?: number }) => void>(() => undefined);
  useEffect(() => {
   onNew.current = (row) => {
    if (!row.id || seen.current.has(row.id)) return;
    seen.current.add(row.id);
    const text = n8.newInquiry(
      row.client_name || n8.anonymous,
      [row.selected_yacht, Number(row.estimated_total) > 0 ? eur(Number(row.estimated_total)) : ""].filter(Boolean).join(" · "),
    );
    toast.success(text);
    if (enabledRef.current) {
      const ctx = ensureAudio();
      if (ctx) playChime(ctx);
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    }
    if (document.visibilityState === "hidden") {
      unseen.current += 1;
      document.title = `(${unseen.current}) ${baseTitle.current}`;
    }
    router.refresh();
   };
  });

  useEffect(() => {
    const supabase = createClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;

    const connect = async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) supabase.realtime.setAuth(data.session.access_token);
      channel = supabase
        .channel("admin-inquiries")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "inquiries" }, (payload) =>
          onNew.current(payload.new as { id: string; client_name?: string; selected_yacht?: string; estimated_total?: number }),
        )
        .subscribe();
    };
    void connect();
    const { data: auth } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) supabase.realtime.setAuth(session.access_token);
    });

    let primed = false;
    const poll = async () => {
      if (document.visibilityState !== "visible") return;
      const res = await inquiryPulse().catch(() => null);
      if (!res?.ok || !res.data) return;
      if (!primed) {
        // First poll only records what is already there.
        res.data.forEach((r) => seen.current.add(r.id));
        primed = true;
        return;
      }
      // Oldest first so several arrivals are announced in order.
      [...res.data].reverse().forEach((r) => onNew.current(r));
    };
    void poll();
    const timer = window.setInterval(poll, 12000);
    const onFocus = () => void poll();
    document.addEventListener("visibilitychange", onFocus);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onFocus);
      auth.subscription.unsubscribe();
      if (channel) void supabase.removeChannel(channel);
    };
  }, []);

  const turnOn = async () => {
    const ctx = ensureAudio(); // inside the click: unlocks audio
    if (ctx) playChime(ctx);
    if (typeof Notification !== "undefined" && Notification.permission === "default") await Notification.requestPermission();
    if (typeof Notification !== "undefined" && Notification.permission === "denied") {
      toast.error(n8.blocked);
      return false;
    }
    // Background alerts (Web Push): works when the dashboard is closed. Needs HTTPS + configured keys.
    let pushOk = false;
    if (VAPID && "serviceWorker" in navigator && "PushManager" in window) {
      try {
        const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/admin" });
        await navigator.serviceWorker.ready;
        const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID) }));
        const json = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
        pushOk = (await savePushSubscription(json)).ok;
      } catch {
        pushOk = false;
      }
    }
    toast.success(pushOk ? n8.onPush : n8.onSound);
    return true;
  };

  const turnOff = async () => {
    try {
      const reg = await navigator.serviceWorker?.getRegistration("/admin");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await removePushSubscription(sub.endpoint);
        await sub.unsubscribe();
      }
    } catch {
      // ignore
    }
    toast.success(n8.off);
  };

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    const next = !enabledRef.current;
    const ok = next ? await turnOn() : (await turnOff(), true);
    if (ok) {
      enabledRef.current = next;
      setEnabled(next);
      localStorage.setItem(STORE, next ? "1" : "0");
    }
    setBusy(false);
  };

  const value = useMemo(() => ({ enabled, busy, toggle }), [enabled, busy]); // eslint-disable-line react-hooks/exhaustive-deps
  return <NotifyContext.Provider value={value}>{children}</NotifyContext.Provider>;
}

/** Bell button. `wide` = labelled row for the sidebar; otherwise a compact icon for the phone header. */
export function NotifyToggle({ wide, className }: { wide?: boolean; className?: string }) {
  const { t } = useAdmin();
  const { enabled, busy, toggle } = useNotify();
  const label = enabled ? t.notify.labelOn : t.notify.labelOff;
  const Icon = enabled ? Bell : BellOff;
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={enabled}
      aria-label={label}
      title={t.notify.hint}
      className={cx(
        "cursor-pointer transition disabled:opacity-60",
        wide
          ? "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium hover:bg-white/5"
          : "grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-white/5",
        enabled ? "text-champagne" : "text-slate-500 hover:text-slate-800",
        className,
      )}
    >
      <Icon className="h-4 w-4" />
      {wide && <span>{label}</span>}
    </button>
  );
}
