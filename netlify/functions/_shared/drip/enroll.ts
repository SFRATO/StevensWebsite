/**
 * Put a lead on the weekly series (migration 019).
 *
 * Used by the intakes that send their own immediate email (checklists, town
 * matcher, cash offer). handle-form-submission enrolls through its own code,
 * which already schedules every step of the lead's campaign.
 *
 * Schedules only the steps with delay_days > 0: step 1 of each campaign is the
 * market-report welcome, which these forms never send. Week 1 goes out 7 days
 * after signup at 10 am ET, then weekly.
 *
 * Never throws: the lead is already saved and the visitor already has their
 * email, so a scheduling hiccup must not turn their submit into an error.
 * Does nothing unless DRIP_AUTO_ENROLL=true (the go-live switch).
 */
import { rest } from "../supabase";

interface LeadRow {
  status: string;
  campaign_id: string | null;
}

/** delay_days after `from`, at send_hour Eastern (same convention as handle-form-submission). */
export function weeklySendTime(from: Date, delayDays: number, sendHour: number): Date {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() + delayDays);
  d.setUTCHours(sendHour + 5, 0, 0, 0);
  return d;
}

export const autoEnrollOn = (): boolean => (process.env.DRIP_AUTO_ENROLL ?? "").toLowerCase() === "true";

/** Returns the number of emails scheduled (0 when skipped). */
export async function enrollWeekly(leadId: string, now = new Date()): Promise<number> {
  if (!autoEnrollOn()) return 0;
  try {
    const [lead] = await rest<LeadRow[]>(`leads?select=status,campaign_id&id=eq.${leadId}&limit=1`);
    if (!lead || lead.status !== "active" || !lead.campaign_id) return 0;

    // Enrolled before (any status, including sent): leave the queue alone.
    const existing = await rest<unknown[]>(`scheduled_emails?select=id&lead_id=eq.${leadId}&limit=1`);
    if (existing.length) return 0;

    const steps = await rest<{ id: string; delay_days: number; send_hour: number }[]>(
      `campaign_steps?select=id,delay_days,send_hour&campaign_id=eq.${lead.campaign_id}&delay_days=gt.0&order=step_number`,
    );
    if (!steps.length) return 0;

    const rows = steps.map((s) => ({
      lead_id: leadId,
      campaign_step_id: s.id,
      scheduled_for: weeklySendTime(now, s.delay_days, s.send_hour ?? 10).toISOString(),
      status: "pending",
    }));
    await rest("scheduled_emails", { method: "POST", body: JSON.stringify(rows) });
    await rest(`leads?id=eq.${leadId}`, {
      method: "PATCH",
      body: JSON.stringify({ next_email_at: rows[0].scheduled_for }),
    });
    console.log(`weekly series: scheduled ${rows.length} emails for lead ${leadId}`);
    return rows.length;
  } catch (err) {
    console.error(`ALERT: weekly series NOT scheduled for lead ${leadId}:`, err);
    return 0;
  }
}
