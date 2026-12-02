/**
 * /api/seller-checklist — public endpoint for /first-time-seller-checklist.
 *
 * Same split as the Town Matcher: this is the untrusted-input half (honeypot,
 * rate limit, validation, email checking). Persistence and the SES send, with
 * the PDF attached, happen in the send-seller-checklist edge function.
 *
 * A 200 from here means SES accepted the checklist email (or one was accepted
 * for this address within the last few minutes). The page relies on that.
 */
import type { Handler } from "@netlify/functions";
import { checkEmail } from "./_shared/emailCheck";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Per warm instance only, so it catches crude loops and nothing more. The
// durable guard is the per-address resend cooldown in the edge function.
const RATE = new Map<string, number[]>();
const MAX_PER_WINDOW = 5;
const WINDOW_MS = 60_000;

/**
 * Our own addresses, so the form can be tested repeatedly. Keep in step with the
 * same list in supabase/functions/send-seller-checklist/index.ts. Only the exact
 * address is exempt, and the checklist is only ever sent to that address.
 */
const RATE_LIMIT_EXEMPT = new Set([
  "fratosteven@gmail.com",
  "sf@stevenfrato.com",
  "gr@gavinrozzi.com",
  "gavinrozzi@gmail.com",
]);

function rateLimited(key: string): boolean {
  const now = Date.now();
  const hits = (RATE.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    RATE.set(key, hits);
    return true;
  }
  hits.push(now);
  RATE.set(key, hits);
  if (RATE.size > 500) RATE.delete(RATE.keys().next().value as string);
  return false;
}

/**
 * The name is printed in an email sent from Steven's domain to whatever address
 * was typed, so a free-text name would let anyone mail a stranger a link or a
 * pitch. Letters, spaces, apostrophes, hyphens and periods only, kept short,
 * and nothing shaped like a domain ("evil.com").
 */
function isPlausibleName(name: string): boolean {
  return (
    /^\p{L}[\p{L}\p{M}'’ .-]{0,39}$/u.test(name) &&
    !/\p{L}{2,}\.\p{L}{2,}/u.test(name)
  );
}

const handler: Handler = async (event) => {
  const json = (status: number, body: unknown) => ({
    statusCode: status,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const FAILED = "We weren't able to send your checklist. Please try again.";

  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
  if (!event.body) return json(400, { error: "Missing form data" });

  try {
    const params = new URLSearchParams(event.body);
    const get = (k: string) => (params.get(k) ?? "").trim();

    // Honeypot first. Success-shaped so bots do not retry.
    if (get("bot-field")) return json(200, { success: true });

    const ip =
      event.headers["x-nf-client-connection-ip"] ||
      event.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      "unknown";
    if (!RATE_LIMIT_EXEMPT.has(get("email").toLowerCase()) && rateLimited(ip)) {
      return json(429, { error: "Too many submissions. Please wait a moment and try again." });
    }

    const first_name = get("first_name").replace(/\s+/g, " ");
    const last_name = get("last_name").replace(/\s+/g, " ");

    if (!isPlausibleName(first_name)) {
      return json(400, { error: "Please enter your first name.", field: "first_name" });
    }
    if (!isPlausibleName(last_name)) {
      return json(400, { error: "Please enter your last name.", field: "last_name" });
    }

    const emailCheck = await checkEmail(get("email"), {
      allowOverride: get("email-confirmed") === "1",
    });
    if (!emailCheck.ok) {
      return json(400, {
        error: emailCheck.message,
        field: "email",
        code: emailCheck.code,
        suggestion: emailCheck.suggestion,
        canOverride: emailCheck.canOverride,
      });
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      console.error("seller-checklist: Supabase not configured");
      return json(502, { error: FAILED });
    }

    const res = await fetch(`${SUPABASE_URL}/functions/v1/send-seller-checklist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify({
        first_name,
        last_name,
        email: emailCheck.normalized,
        source: {
          landing_url: get("landing_url"),
          utm_source: get("utm_source"),
          utm_medium: get("utm_medium"),
          utm_campaign: get("utm_campaign"),
          utm_content: get("utm_content"),
          utm_term: get("utm_term"),
          fbclid: get("fbclid"),
        },
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`seller-checklist: edge function returned ${res.status}`, detail.slice(0, 300));
      return json(502, { error: FAILED });
    }

    return json(200, { success: true });
  } catch (err) {
    console.error("seller-checklist handler failed:", err);
    return json(500, { error: FAILED });
  }
};

export { handler };
