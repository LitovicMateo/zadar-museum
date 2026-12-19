/**
 * Sends server errors to Project Hub (the "zadar-museum" project).
 *
 * Configured at runtime with HUB_INGEST_KEY (and optionally HUB_INGEST_URL,
 * APP_ENV, APP_RELEASE). Without a key nothing is sent. Sending never throws
 * and never delays a response: callers fire and forget.
 */

const DEFAULT_INGEST_URL = "https://project-hub-xi-smoky.vercel.app/api/ingest";
const MAX_PER_MINUTE = 60; // the hub allows 300/min per project, shared with the frontend
const TIMEOUT_MS = 5000;

export type HubEvent = {
  message: string;
  level?: "error" | "warning" | "info";
  stack?: string;
  url?: string;
  context?: Record<string, unknown>;
};

let windowStart = 0;
let sentInWindow = 0;

function allow(): boolean {
  const now = Date.now();
  if (now - windowStart > 60_000) {
    windowStart = now;
    sentInWindow = 0;
  }
  if (sentInWindow >= MAX_PER_MINUTE) return false;
  sentInWindow++;
  return true;
}

export function hubConfigured(): boolean {
  return Boolean(process.env.HUB_INGEST_KEY?.trim());
}

export function sendToHub(event: HubEvent): void {
  const key = process.env.HUB_INGEST_KEY?.trim();
  if (!key || !allow()) return;

  const body = JSON.stringify({
    message: String(event.message || "Unknown error").slice(0, 1000),
    level: event.level ?? "error",
    stack: event.stack?.slice(0, 8000),
    url: event.url?.slice(0, 2000),
    source: "server",
    environment: process.env.APP_ENV || process.env.NODE_ENV || "development",
    release: process.env.APP_RELEASE || undefined,
    context: event.context,
  });

  fetch(process.env.HUB_INGEST_URL?.trim() || DEFAULT_INGEST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Hub-Key": key },
    body,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  }).catch(() => {
    // The hub being down must never affect the app.
  });
}

export function errorEvent(err: unknown, extra?: Omit<HubEvent, "message" | "stack">): HubEvent {
  const e = err instanceof Error ? err : new Error(String(err));
  return { message: `${e.name}: ${e.message}`, stack: e.stack, ...extra };
}
