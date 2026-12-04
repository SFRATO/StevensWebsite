/**
 * Weekly newsletter scheduler. Netlify Scheduled Function, Tuesdays 15:00 UTC
 * (10 am EST / 11 am EDT).
 *
 * Picks the next unsent issue of the 'newsletter' campaign (lowest step_number
 * with broadcast_at NULL) and queues it for every eligible lead through
 * queue_newsletter_issue() (migration 019). It sends nothing itself: the
 * hourly process-drip sends the queued rows in batches, with the same claim,
 * retry, disclosure check and unsubscribe handling as every other drip email.
 *
 * Runs only when DRIP_NODE_TRACKS includes "newsletter", so rows are never
 * queued that no sender would pick up.
 *
 * An issue goes out once, ever. With 2 or fewer unsent issues left Steven gets
 * a heads-up; with none, the week is skipped (never a repeat) and he is told.
 */
import type { Config } from "@netlify/functions";
import { rest, rpc, supabaseConfigured } from "./_shared/supabase";
import { notifyAgent } from "./_shared/intake/common";

interface Issue {
  id: string;
  step_number: number;
  template_id: string;
  subject_template: string;
}

const LOW_WATER = 2;

export async function scheduleNewsletter(): Promise<Record<string, unknown>> {
  const [campaign] = await rest<{ id: string }[]>("campaigns?select=id&slug=eq.newsletter&limit=1");
  if (!campaign) throw new Error("newsletter campaign missing (apply migration 019)");

  const unsent = await rest<Issue[]>(
    `campaign_steps?select=id,step_number,template_id,subject_template&campaign_id=eq.${campaign.id}` +
      `&broadcast_at=is.null&order=step_number`,
  );

  if (!unsent.length) {
    await notifyAgent({
      fromName: "Newsletter",
      subject: "Newsletter skipped this week: no issues left",
      text: [
        "No unsent newsletter issue was available, so nothing went out this Tuesday.",
        "",
        "Add the next issue (template in src/emails/templates/newsletter.tsx plus its campaign_steps row) and it will go out next Tuesday.",
      ].join("\n"),
    });
    return { skipped: "no unsent issues" };
  }

  const issue = unsent[0];
  const queued = await rpc<number>("queue_newsletter_issue", { p_step_id: issue.id });
  const left = unsent.length - 1;

  if (left <= LOW_WATER) {
    await notifyAgent({
      fromName: "Newsletter",
      subject: `Newsletter: ${left} issue${left === 1 ? "" : "s"} left`,
      text: [
        `This week's issue "${issue.subject_template}" was queued for ${queued} reader${queued === 1 ? "" : "s"}.`,
        "",
        left
          ? `Only ${left} unsent issue${left === 1 ? "" : "s"} remain after this one. Time to write the next few.`
          : "That was the last unsent issue. Next Tuesday will be skipped unless new issues are added.",
      ].join("\n"),
    });
  }

  return { issue: issue.template_id, queued, left };
}

export default async function handler() {
  const tracks = (process.env.DRIP_NODE_TRACKS ?? "").split(",").map((t) => t.trim());
  if (!tracks.includes("newsletter")) return;
  if (!supabaseConfigured()) {
    console.error("[schedule-newsletter] Supabase not configured");
    return;
  }
  try {
    console.log("[schedule-newsletter]", JSON.stringify(await scheduleNewsletter()));
  } catch (err) {
    console.error("[schedule-newsletter] run failed:", err);
  }
}

export const config: Config = {
  schedule: "0 15 * * 2",
};
