/**
 * Behaviour-triggered follow-ups. Netlify Scheduled Function.
 *
 * Runs hourly from 11 AM to 3 PM ET (15:00-19:00 UTC), after the drip, so the
 * behaviour engine can see what the drip already sent today and stand down.
 *
 *   BEHAVIOR_IN_NODE=1  the engine runs here (_shared/behavior.ts). Each run
 *                       works to a 25 s budget; anything left goes next hour.
 *                       The suppression rules make repeat runs harmless.
 *   unset               the 15:00 run calls the Supabase send-behavior-triggers
 *                       edge function, as before. Rollback path.
 */
import type { Config } from "@netlify/functions";
import { runBehaviorTriggers } from "./_shared/behavior";
import { sesConfigured } from "./_shared/email/send";

const BUDGET_MS = 25_000;

async function callEdgeFunction() {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("[process-behavior-triggers] Missing Supabase credentials; skipping");
    return;
  }
  const res = await fetch(`${SUPABASE_URL}/functions/v1/send-behavior-triggers`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
    body: JSON.stringify({ triggered_by: "netlify-scheduled" }),
  });
  const body = await res.text();
  if (!res.ok) console.error(`[process-behavior-triggers] Edge function returned ${res.status}:`, body);
  else console.log("[process-behavior-triggers] Result:", body);
}

export default async function handler() {
  const deadline = Date.now() + BUDGET_MS;
  try {
    if (process.env.BEHAVIOR_IN_NODE !== "1") {
      // The edge function was built for one run a day.
      if (new Date().getUTCHours() === 15) await callEdgeFunction();
      return;
    }
    if (!sesConfigured() || !process.env.LEAD_TOKEN_SECRET) {
      console.error("[process-behavior-triggers] BEHAVIOR_IN_NODE=1 but SES_* or LEAD_TOKEN_SECRET is not set; not running.");
      return;
    }
    console.log("[process-behavior-triggers]", JSON.stringify(await runBehaviorTriggers(deadline)));
  } catch (err) {
    console.error("[process-behavior-triggers] run failed:", err);
  }
}

export const config: Config = {
  schedule: "0 15-19 * * *",
};
