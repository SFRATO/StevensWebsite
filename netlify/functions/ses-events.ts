/**
 * SES delivery events via SNS (/api/ses-events).
 *
 * Node replacement for the Supabase `ses-webhook-handler` edge function. It is
 * live only once the SNS subscription for the `steven-frato-emails`
 * configuration set points here instead of at Supabase (see CLAUDE.md).
 *
 * Same behaviour as the edge function, with three fixes:
 *   1. A permanent bounce or a complaint on mail that is NOT a drip email
 *      (checklist, welcome, behaviour follow-up) used to be dropped, because
 *      only scheduled_emails was searched. Now the recipient's lead is found by
 *      address and suppressed, so they are not mailed again.
 *   2. Status only moves forward (sent -> delivered -> opened -> clicked, and
 *      bounced/complained are final). SNS does not guarantee order, so a late
 *      Delivery used to overwrite "clicked".
 *   3. A bounced lead's next_email_at is cleared, as for unsubscribes.
 */
import type { Handler } from "@netlify/functions";
import { verifySnsMessage, isAwsSnsUrl, type SnsMessage } from "./_shared/sns";
import { insertRow, rest, updateRows } from "./_shared/supabase";
import { leadIdsForEmail, suppressLead } from "./_shared/lifecycle";

interface SesEvent {
  eventType: "Send" | "Delivery" | "Bounce" | "Complaint" | "Open" | "Click" | string;
  mail: { messageId: string; destination?: string[] };
  bounce?: {
    bounceType: "Permanent" | "Transient" | "Undetermined";
    bounceSubType: string;
    bouncedRecipients: { emailAddress: string }[];
    timestamp: string;
  };
  complaint?: { complaintFeedbackType?: string; complainedRecipients: { emailAddress: string }[]; timestamp: string };
  delivery?: { timestamp: string };
  open?: { timestamp: string; userAgent?: string; ipAddress?: string };
  click?: { timestamp: string; link?: string; userAgent?: string; ipAddress?: string };
}

const json = (statusCode: number, body: unknown) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/** Statuses a row may be in for each update to apply, so status never moves backwards. */
const MAY_ADVANCE_FROM: Record<string, string[]> = {
  delivered: ["sending", "sent"],
  opened: ["sending", "sent", "delivered"],
  clicked: ["sending", "sent", "delivered", "opened"],
  bounced: ["sending", "sent", "delivered", "opened", "clicked"],
  complained: ["sending", "sent", "delivered", "opened", "clicked", "bounced"],
};

const advance = (id: string, status: string, extra: Record<string, unknown> = {}) =>
  updateRows("scheduled_emails", `id=eq.${id}&status=in.(${MAY_ADVANCE_FROM[status].join(",")})`, { status, ...extra });

/** Suppress every lead at these addresses (used when the message is not a drip email). */
async function suppressByAddress(addresses: string[], status: "bounced" | "unsubscribed", reason: string) {
  for (const address of addresses) {
    for (const lead of await leadIdsForEmail(address)) {
      if (lead.status === "unsubscribed" || lead.status === status) continue;
      await suppressLead(lead.id, status, reason);
      console.log(`Lead ${lead.id} marked ${status} (${reason})`);
    }
  }
}

async function handleEvent(e: SesEvent): Promise<void> {
  const messageId = e.mail.messageId;
  const [row] = await rest<{ id: string; lead_id: string }[]>(
    `scheduled_emails?select=id,lead_id&ses_message_id=eq.${encodeURIComponent(messageId)}&limit=1`,
  );
  const record = (event: Record<string, unknown>) =>
    insertRow("email_events", { scheduled_email_id: row?.id ?? null, ses_message_id: messageId, raw_event: e, ...event });

  switch (e.eventType) {
    case "Bounce": {
      const b = e.bounce!;
      await record({ event_type: "BOUNCE", event_timestamp: b.timestamp, bounce_type: b.bounceType, bounce_subtype: b.bounceSubType });
      if (row) await advance(row.id, "bounced");
      if (b.bounceType !== "Permanent") return;
      if (row) await suppressLead(row.lead_id, "bounced", "Cancelled due to permanent bounce");
      else await suppressByAddress(b.bouncedRecipients.map((r) => r.emailAddress), "bounced", "Cancelled due to permanent bounce");
      return;
    }
    case "Complaint": {
      const c = e.complaint!;
      await record({ event_type: "COMPLAINT", event_timestamp: c.timestamp, complaint_type: c.complaintFeedbackType ?? null });
      if (row) {
        await advance(row.id, "complained");
        await suppressLead(row.lead_id, "unsubscribed", "Cancelled due to spam complaint");
      } else {
        await suppressByAddress(c.complainedRecipients.map((r) => r.emailAddress), "unsubscribed", "Cancelled due to spam complaint");
      }
      return;
    }
    case "Delivery":
    case "Open":
    case "Click": {
      // Engagement is only tracked for drip email, as before.
      if (!row) return;
      if (e.eventType === "Delivery") {
        await record({ event_type: "DELIVERY", event_timestamp: e.delivery!.timestamp });
        await advance(row.id, "delivered", { delivered_at: e.delivery!.timestamp });
      } else if (e.eventType === "Open") {
        const o = e.open!;
        await record({ event_type: "OPEN", event_timestamp: o.timestamp, user_agent: o.userAgent ?? null, ip_address: o.ipAddress ?? null });
        await advance(row.id, "opened", { opened_at: o.timestamp });
      } else {
        const c = e.click!;
        await record({
          event_type: "CLICK",
          event_timestamp: c.timestamp,
          link_url: c.link?.slice(0, 500) ?? null,
          user_agent: c.userAgent ?? null,
          ip_address: c.ipAddress ?? null,
        });
        await advance(row.id, "clicked", { clicked_at: c.timestamp });
      }
      return;
    }
    default:
      // "Send" and anything new: informational.
      return;
  }
}

const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });

  let msg: SnsMessage;
  try {
    msg = JSON.parse(event.body ?? "");
  } catch {
    return json(400, { error: "Invalid JSON" });
  }

  // The signature is the authentication: everything below changes lead state.
  if (!(await verifySnsMessage(msg))) {
    console.error("Rejected SNS message with invalid signature", { type: msg?.Type, topic: msg?.TopicArn });
    return json(403, { error: "Invalid signature" });
  }
  // A valid signature proves only that SOME SNS topic sent it; pin it to ours.
  const topic = process.env.SES_SNS_TOPIC_ARN;
  if (topic && msg.TopicArn !== topic) {
    console.error("Rejected SNS message from unexpected topic:", msg.TopicArn);
    return json(403, { error: "Unexpected topic" });
  }
  if (!topic) console.warn("SES_SNS_TOPIC_ARN is not set: signature verified but topic not pinned.");

  if (msg.Type === "SubscriptionConfirmation") {
    if (isAwsSnsUrl(msg.SubscribeURL)) {
      const res = await fetch(msg.SubscribeURL!).catch((err) => err as Error);
      console.log("SNS subscription confirmation:", res instanceof Error ? res.message : res.status);
    } else {
      console.error("Refusing non-AWS SubscribeURL:", msg.SubscribeURL);
    }
    return json(200, { success: true });
  }
  if (msg.Type !== "Notification") return json(200, { success: true });

  let sesEvent: SesEvent;
  try {
    sesEvent = JSON.parse(msg.Message);
  } catch {
    return json(400, { error: "Invalid SES event" });
  }

  try {
    await handleEvent(sesEvent);
    return json(200, { success: true, eventType: sesEvent.eventType, messageId: sesEvent.mail?.messageId });
  } catch (err) {
    // 5xx makes SNS retry, which is what we want for a database hiccup.
    console.error(`SES ${sesEvent.eventType} event failed:`, err);
    return json(500, { error: "Internal server error" });
  }
};

export { handler };
