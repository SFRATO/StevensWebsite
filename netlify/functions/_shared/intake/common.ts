/**
 * Pieces every lead form shares. Each form used to carry its own copy of these
 * in a Netlify function AND its Supabase edge function.
 */
import type { HandlerEvent } from "@netlify/functions";
import { EMAIL as AGENT_EMAIL } from "../../../../src/data/contact";
import { toDisplayName } from "../../../../src/utils/textCase";
import { sendEmail } from "../email/send";

export const json = (status: number, body: unknown) => ({
  statusCode: status,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const clientIp = (event: HandlerEvent): string =>
  event.headers["x-nf-client-connection-ip"] ||
  event.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
  "unknown";

/**
 * Our own addresses skip rate limits and resend cooldowns, so the forms can be
 * tested repeatedly. Only the exact address is exempt.
 */
export const RATE_LIMIT_EXEMPT = new Set([
  "fratosteven@gmail.com",
  "sf@stevenfrato.com",
  "gr@gavinrozzi.com",
  "gavinrozzi@gmail.com",
]);

/**
 * Per warm instance only: Netlify instances are short-lived and not shared, so
 * this catches a runaway loop or a crude script and nothing more. The durable
 * guards are the honeypot, validation and per-address cooldowns.
 */
export function rateLimiter(maxPerWindow = 5, windowMs = 60_000) {
  const hitsByKey = new Map<string, number[]>();
  return (key: string): boolean => {
    const now = Date.now();
    const hits = (hitsByKey.get(key) ?? []).filter((t) => now - t < windowMs);
    // Rejected attempts are not recorded, so a person double-tapping submit recovers.
    if (hits.length >= maxPerWindow) {
      hitsByKey.set(key, hits);
      return true;
    }
    hits.push(now);
    hitsByKey.set(key, hits);
    if (hitsByKey.size > 500) hitsByKey.delete(hitsByKey.keys().next().value as string);
    return false;
  };
}

/**
 * The name is printed in an email sent from Steven's domain to whatever address
 * was typed, so a free-text name would let anyone mail a stranger a link or a
 * pitch. Letters, spaces, apostrophes, hyphens and periods only, kept short,
 * and nothing shaped like a domain ("evil.com").
 */
export function isPlausibleName(name: string): boolean {
  return /^\p{L}[\p{L}\p{M}'’ .-]{0,39}$/u.test(name) && !/\p{L}{2,}\.\p{L}{2,}/u.test(name);
}

/**
 * Greet people by the name they typed. Only fix it when it is clearly a phone
 * typing accident (all lower or all caps), so deliberate casing is left alone.
 */
export const greetingName = (raw: string): string =>
  raw === raw.toLowerCase() || raw === raw.toUpperCase() ? toDisplayName(raw) : raw;

export interface LeadSource {
  landing_url: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  fbclid: string;
}

export const readSource = (get: (k: string) => string): LeadSource => ({
  landing_url: get("landing_url"),
  utm_source: get("utm_source"),
  utm_medium: get("utm_medium"),
  utm_campaign: get("utm_campaign"),
  utm_content: get("utm_content"),
  utm_term: get("utm_term"),
  fbclid: get("fbclid"),
});

/** Column values for the attribution fields on `leads`, truncated to fit. */
export function sourceColumns(s: LeadSource, fallbackUrl: string) {
  const cut = (v: string, n: number) => (v ? v.slice(0, n) : null);
  return {
    source_url: cut(s.landing_url, 500) ?? fallbackUrl,
    utm_source: cut(s.utm_source, 100),
    utm_medium: cut(s.utm_medium, 100),
    utm_campaign: cut(s.utm_campaign, 100),
    utm_content: cut(s.utm_content, 150),
    utm_term: cut(s.utm_term, 150),
    fbclid: cut(s.fbclid, 255),
  };
}

/** AGENT_NOTIFY_EMAILS (comma list) or AGENT_NOTIFY_EMAIL, else Steven's address. */
export function agentNotifyEmails(): string[] {
  const ADDR = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const raw = process.env.AGENT_NOTIFY_EMAILS || process.env.AGENT_NOTIFY_EMAIL || "";
  const list = raw.split(",").map((s) => s.trim()).filter((s) => ADDR.test(s));
  return list.length ? list : [AGENT_EMAIL];
}

/**
 * Tell Steven about a lead. Three attempts; returns the last error, or null on
 * success, so callers can record it on the lead.
 */
export async function notifyAgent(n: {
  subject: string;
  text: string;
  html?: string;
  fromName: string;
  replyTo?: string;
}): Promise<string | null> {
  let lastError = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await sendEmail({ ...n, to: agentNotifyEmails(), audience: "agent" });
      return null;
    } catch (err) {
      lastError = String((err as Error)?.message ?? err).slice(0, 300);
      console.error(`agent notification attempt ${attempt} failed:`, err);
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 400));
    }
  }
  return lastError;
}
