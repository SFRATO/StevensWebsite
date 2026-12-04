/**
 * Stopping mail to a lead. Unsubscribe links, spam complaints and permanent
 * bounces all end here, so the three can never disagree about what "stop" means.
 */
import { rest, updateRows } from "./supabase";

export type SuppressedStatus = "unsubscribed" | "bounced";

/**
 * Marks the lead and cancels every pending drip email. `unsubscribed_at` is
 * set for unsubscribes and complaints, as the Deno handlers did.
 */
export async function suppressLead(leadId: string, status: SuppressedStatus, reason: string): Promise<void> {
  const now = new Date().toISOString();
  await updateRows("leads", `id=eq.${leadId}`, {
    status,
    next_email_at: null,
    ...(status === "unsubscribed" ? { unsubscribed_at: now } : {}),
  });
  // Both drip senders skip a lead that is not active, so the lead update above
  // is what stops mail. Cancelling the queue is tidy-up: log, don't fail.
  await updateRows("scheduled_emails", `lead_id=eq.${leadId}&status=eq.pending`, {
    status: "failed",
    error_message: reason,
    failed_at: now,
  }).catch((err) => console.error(`Could not cancel pending emails for lead ${leadId}:`, err));
}

/** Lead ids for an address. Addresses are stored lower-cased at intake. */
export const leadIdsForEmail = (email: string) =>
  rest<{ id: string; status: string }[]>(
    `leads?select=id,status&email=eq.${encodeURIComponent(email.trim().toLowerCase())}`,
  );
