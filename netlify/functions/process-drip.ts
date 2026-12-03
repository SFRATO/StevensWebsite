/**
 * Drip sender (Node). Netlify Scheduled Function, hourly.
 *
 * Takes over drip sending from supabase/functions/send-scheduled-emails one
 * track at a time (tracks: seller, buyer, both, investor, general).
 *
 *   DRIP_SHADOW=1          Render every due email (all tracks) with the React
 *                          templates and run the disclosure check. Read-only:
 *                          nothing is claimed, sent or written. Logs a summary.
 *   DRIP_NODE_TRACKS=a,b   Send these tracks from here. Set the SAME value in the
 *                          Supabase function secrets so the Deno sender skips
 *                          them. If the two disagree, each row is still sent by
 *                          exactly one sender (claim_due_emails, migration 018).
 *
 * Both unset: does nothing. Requires migration 018, SES_ACCESS_KEY_ID,
 * SES_SECRET_ACCESS_KEY and LEAD_TOKEN_SECRET.
 *
 * Scheduled functions stop after 30 s, so each run works to a 25 s budget and
 * claims small batches; anything left is due again next hour. At the SES
 * sandbox rate (1 per second) that is about 20 emails an hour.
 */
import type { Config } from "@netlify/functions";
import { createToken } from "./_shared/tokens";
import { renderDrip, trackOf, type DripLead } from "./_shared/email/drip";
import { ComplianceError, assertDisclosed, sendEmail, sesConfigured } from "./_shared/email/send";
import { rest, rpc } from "./_shared/supabase";

const BUDGET_MS = 25_000;
const CLAIM_BATCH = 5;
const SITE_URL = process.env.URL || "https://stevenfrato.com";

interface DueRow {
  id: string;
  attempts: number;
  max_attempts: number;
  lead: DripLead & { id: string; email: string; status: string };
  campaign_step: { template_id: string; subject_template: string };
}

const SELECT =
  "id,attempts,max_attempts," +
  "lead:leads!inner(id,email,name,address,town,zipcode,county,status)," +
  "campaign_step:campaign_steps!inner(template_id,subject_template)";

const unsubscribeUrl = (leadId: string) =>
  `${SITE_URL}/.netlify/functions/unsubscribe?token=${createToken("unsubscribe", leadId)}`;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function recordSent(id: string, messageId: string): Promise<void> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await rpc("mark_email_sent", { p_id: id, p_message_id: messageId });
      return;
    } catch (err) {
      if (attempt === 3) {
        // Row stays 'sending'; its lease expires in 15 minutes and it would be
        // sent again. Loud, because only a human can resolve it.
        console.error(`ALERT: email ${id} was SENT (SES ${messageId}) but could not be recorded:`, err);
      } else {
        await sleep(500 * attempt);
      }
    }
  }
}

/** Read-only dry run over everything currently due. */
async function shadow(): Promise<Record<string, unknown>> {
  const now = new Date().toISOString();
  const rows = await rest<DueRow[]>(
    `scheduled_emails?select=${SELECT}&status=eq.pending&scheduled_for=lte.${encodeURIComponent(now)}&order=scheduled_for&limit=50`,
  );
  const failures: string[] = [];
  const byTemplate: Record<string, number> = {};
  for (const row of rows) {
    const id = row.campaign_step.template_id;
    try {
      const email = await renderDrip(id, row.campaign_step.subject_template, row.lead, unsubscribeUrl(row.lead.id));
      assertDisclosed(email);
      byTemplate[id] = (byTemplate[id] ?? 0) + 1;
    } catch (err) {
      failures.push(`${row.id} ${id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  return { mode: "shadow", due: rows.length, rendered: rows.length - failures.length, byTemplate, failures };
}

async function send(tracks: string[], deadline: number) {
  const stats = { mode: "send", tracks, claimed: 0, sent: 0, retrying: 0, failed: 0, errors: [] as string[] };
  const rateMs = Number(process.env.SES_RATE_LIMIT_MS ?? 1100);

  // Only start a batch that can finish: 5 emails at the sandbox rate is about
  // 6.5 s with SES and bookkeeping. A batch cut off by the 30 s limit would
  // leave its rows claimed until their 15-minute lease expires.
  while (Date.now() < deadline - 8_000) {
    const ids = await rpc<string[]>("claim_due_emails", { p_limit: CLAIM_BATCH, p_tracks: tracks });
    if (!ids?.length) break;
    stats.claimed += ids.length;
    const rows = await rest<DueRow[]>(`scheduled_emails?select=${SELECT}&id=in.(${ids.join(",")})`);

    for (const row of rows) {
      const templateId = row.campaign_step.template_id;
      try {
        if (!tracks.includes(trackOf(templateId))) throw new Error(`claimed a ${templateId} row outside ${tracks}`);
        if (row.lead.status !== "active") {
          await rpc("mark_email_failed", { p_id: row.id, p_error: `Lead is ${row.lead.status}`, p_final: true });
          stats.failed++;
          continue;
        }
        const email = await renderDrip(templateId, row.campaign_step.subject_template, row.lead, unsubscribeUrl(row.lead.id));
        const messageId = await sendEmail({ ...email, to: row.lead.email, audience: "lead" });
        stats.sent++;
        // The email is out. Never fall through to the retry path from here, or
        // a bookkeeping hiccup becomes a duplicate email.
        await recordSent(row.id, messageId);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        // A template that fails the disclosure check will fail every time.
        const final = err instanceof ComplianceError || row.attempts >= row.max_attempts;
        await rpc("mark_email_failed", { p_id: row.id, p_error: message, p_final: final }).catch((e) =>
          console.error(`[process-drip] could not record failure for ${row.id}:`, e),
        );
        stats[final ? "failed" : "retrying"]++;
        stats.errors.push(`${row.id} ${templateId}: ${message}`);
        if (final) console.error(`ALERT: drip email ${row.id} (${templateId}) permanently failed: ${message}`);
      }
      await sleep(rateMs);
    }
  }
  return stats;
}

export default async function handler() {
  const deadline = Date.now() + BUDGET_MS;
  const tracks = (process.env.DRIP_NODE_TRACKS ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  const shadowOn = process.env.DRIP_SHADOW === "1";

  if (!tracks.length && !shadowOn) return;
  if (!process.env.LEAD_TOKEN_SECRET) {
    console.error("[process-drip] LEAD_TOKEN_SECRET not set; unsubscribe links would not verify. Not running.");
    return;
  }

  try {
    if (shadowOn) console.log("[process-drip]", JSON.stringify(await shadow()));
    if (tracks.length) {
      if (!sesConfigured()) {
        console.error("[process-drip] DRIP_NODE_TRACKS is set but SES_ACCESS_KEY_ID / SES_SECRET_ACCESS_KEY are not.");
        return;
      }
      console.log("[process-drip]", JSON.stringify(await send(tracks, deadline)));
    }
  } catch (err) {
    console.error("[process-drip] run failed:", err);
  }
}

export const config: Config = {
  schedule: "@hourly",
};
