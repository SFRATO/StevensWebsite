/**
 * send-buyer-checklist — emails the First-Time Home Buyer Checklist PDF.
 *
 * Order:
 *   1. Skip if this address was sent the checklist in the last few minutes.
 *   2. Store the lead. An EXISTING lead is never overwritten: a download must
 *      not turn a seller lead into a buyer, or wipe their source attribution.
 *   3. Email the PDF. Failure returns non-2xx so the visitor can retry.
 *   4. Tell Steven, whether or not step 3 worked, so a lead is never silent.
 *
 * This is a one-off email the visitor asked for. It enrolls nobody in a drip
 * campaign (no scheduled_emails rows are created).
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SESClient, SendEmailCommand, SendRawEmailCommand } from "npm:@aws-sdk/client-ses";
import { Buffer } from "node:buffer";
import { toDisplayName } from "../_shared/textCase.ts";
import {
  AGENT_NAME,
  BROKERAGE_NAME,
  BROKERAGE_DESCRIPTOR,
  BROKERAGE_URL,
  LICENSE_TYPE,
  LICENSE_NUMBER,
  PHONE,
  PHONE_LABEL,
  EMAIL as AGENT_EMAIL,
  MAILING_ADDRESS,
} from "../_shared/contact.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const AWS_ACCESS_KEY_ID = Deno.env.get("AWS_ACCESS_KEY_ID")!;
const AWS_SECRET_ACCESS_KEY = Deno.env.get("AWS_SECRET_ACCESS_KEY")!;
const AWS_REGION = Deno.env.get("AWS_REGION") || "us-east-1";
const SES_SENDER_EMAIL = Deno.env.get("SES_SENDER_EMAIL") || "reports@stevenfrato.com";
const SES_CONFIGURATION_SET = Deno.env.get("SES_CONFIGURATION_SET") || "steven-frato-emails";
const SITE_URL = (Deno.env.get("SITE_URL") || "https://www.stevenfrato.com").replace(/\/$/, "");

/** Served from public/downloads/. Replace that file to update the checklist. */
const PDF_URL = `${SITE_URL}/downloads/first-time-home-buyer-checklist.pdf`;
const PDF_FILENAME = "First-Time Home Buyer Checklist.pdf";

/** One checklist per address per window, so the form cannot mail-bomb anyone. */
const RESEND_COOLDOWN_MS = 10 * 60_000;
const ACTIVITY_PATH = "/first-time-buyer-checklist/";

const AGENT_NOTIFY_EMAILS: string[] = (() => {
  const raw = Deno.env.get("AGENT_NOTIFY_EMAILS") || Deno.env.get("AGENT_NOTIFY_EMAIL") || "";
  const list = raw.split(",").map((s) => s.trim()).filter(Boolean);
  return list.length ? list : [AGENT_EMAIL];
})();

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
const ses = new SESClient({
  region: AWS_REGION,
  credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY },
});

interface Payload {
  first_name: string;
  last_name: string;
  email: string;
  source?: Record<string, string>;
}

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const esc = (v: unknown) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Greet people by the name they typed. Only fix it when it is clearly a phone
 * typing accident (all lower or all caps), so "DeShawn" and "van der Berg" with
 * deliberate casing are left alone.
 */
const greetingName = (raw: string) =>
  raw === raw.toLowerCase() || raw === raw.toUpperCase() ? toDisplayName(raw) : raw;

// --- the checklist email ----------------------------------------------------
function buildChecklistEmail(fullName: string) {
  const greeting = `Hello ${fullName},`;
  const paragraphs = [
    "Here is your First-Time Home Buyer Checklist. It's attached to this email as a PDF.",
    "It walks you through the process in three parts: what to do before you tour, what to look for at a showing, and what happens from your offer to closing day.",
    `If you have any questions, just reply to this email, or call or text me at ${PHONE} (${PHONE_LABEL}).`,
  ];
  const P = (t: string) =>
    `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#17202A;">${esc(t)}</p>`;
  const postal = MAILING_ADDRESS ? `${MAILING_ADDRESS}. ` : "";

  // 11:5-6.1(b)1: the brokerage must be more prominent than the salesperson, so
  // it is set larger and bolder than Steven's name. (b)3: it links to the broker.
  const html = `<!doctype html>
<html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#F7F8FA;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F7F8FA;">
    <tr><td align="center" style="padding:28px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="width:100%;max-width:600px;background:#ffffff;border:1px solid #DDE3EC;border-radius:10px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
        <tr><td style="padding:28px 26px 6px;">
          ${P(greeting)}
          ${paragraphs.map(P).join("")}
        </td></tr>
        <tr><td style="padding:10px 26px 28px;">
          <div style="font-size:18px;line-height:1.4;font-weight:700;text-transform:uppercase;"><a href="${esc(BROKERAGE_URL)}" style="color:#17202A;text-decoration:none;">${esc(BROKERAGE_NAME)}</a></div>
          <div style="font-size:12px;line-height:1.5;color:#44536A;">${esc(BROKERAGE_DESCRIPTOR)}</div>
          <div style="font-size:14px;line-height:1.5;color:#17202A;padding-top:8px;">${esc(AGENT_NAME)}, ${esc(LICENSE_TYPE)}</div>
          <div style="font-size:14px;line-height:1.5;"><a href="tel:+16094963330" style="color:#1E4A73;text-decoration:none;">${esc(PHONE)} (${esc(PHONE_LABEL)})</a></div>
        </td></tr>
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
        <tr><td align="center" style="padding:16px 12px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:11px;line-height:1.6;color:#5D6B80;">
          You received this because this address was used to request the checklist at stevenfrato.com.<br />
          ${esc(postal)}NJ Real Estate License #${esc(LICENSE_NUMBER)}. Equal Housing Opportunity.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = [
    greeting, "",
    ...paragraphs.flatMap((t) => [t, ""]),
    BROKERAGE_NAME.toUpperCase(),
    BROKERAGE_DESCRIPTOR,
    BROKERAGE_URL,
    `${AGENT_NAME}, ${LICENSE_TYPE}`,
    `${PHONE} (${PHONE_LABEL})`, "",
    "You received this because this address was used to request the checklist at stevenfrato.com.",
    `${postal}NJ Real Estate License #${LICENSE_NUMBER}. Equal Housing Opportunity.`,
  ].join("\n");

  return { subject: "Your First-Time Home Buyer Checklist", html, text };
}

// --- MIME -------------------------------------------------------------------
// SES's simple SendEmail cannot carry attachments, so the message is built by
// hand. Every body part is base64, which keeps accented names intact.
const wrap76 = (b64: string) => b64.replace(/.{76}/g, "$&\r\n");
const b64Text = (s: string) => wrap76(Buffer.from(s, "utf-8").toString("base64"));
const headerSafe = (s: string) => s.replace(/[\r\n]+/g, " ");

function buildRawMessage(
  to: string,
  email: { subject: string; html: string; text: string },
  pdf: Uint8Array,
): Uint8Array {
  const mixed = `mixed_${crypto.randomUUID()}`;
  const alt = `alt_${crypto.randomUUID()}`;
  const part = (type: string, body: string) => [
    `--${alt}`,
    `Content-Type: ${type}; charset=UTF-8`,
    "Content-Transfer-Encoding: base64",
    "",
    b64Text(body),
  ];
  const message = [
    // Quoted: the display name contains a comma.
    `From: "${AGENT_NAME} | ${BROKERAGE_NAME}" <${SES_SENDER_EMAIL}>`,
    `To: ${headerSafe(to)}`,
    `Reply-To: ${headerSafe(AGENT_NOTIFY_EMAILS[0])}`,
    `Subject: ${email.subject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${mixed}"`,
    "",
    `--${mixed}`,
    `Content-Type: multipart/alternative; boundary="${alt}"`,
    "",
    ...part("text/plain", email.text),
    ...part("text/html", email.html),
    `--${alt}--`,
    `--${mixed}`,
    `Content-Type: application/pdf; name="${PDF_FILENAME}"`,
    `Content-Disposition: attachment; filename="${PDF_FILENAME}"`,
    "Content-Transfer-Encoding: base64",
    "",
    wrap76(Buffer.from(pdf).toString("base64")),
    `--${mixed}--`,
    "",
  ].join("\r\n");
  return new TextEncoder().encode(message);
}

async function fetchPdf(): Promise<Uint8Array> {
  const res = await fetch(PDF_URL);
  if (!res.ok) throw new Error(`PDF fetch returned ${res.status} for ${PDF_URL}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  // A 200 HTML page must never go out dressed up as the checklist.
  if (new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") {
    throw new Error(`${PDF_URL} did not return a PDF`);
  }
  return bytes;
}

// --- agent notification -----------------------------------------------------
async function notifyAgent(
  p: Payload,
  fullName: string,
  leadId: string,
  returning: boolean,
  sendError: string | null,
): Promise<string | null> {
  const s = p.source ?? {};
  const subject = `${sendError ? "ACTION NEEDED, checklist not sent: " : "Buyer Checklist: "}${fullName}`;
  const text = [
    subject, "",
    sendError
      ? `The checklist email FAILED. They were asked to try again; you may want to send it yourself.\nError: ${sendError}\n`
      : "The checklist was emailed to them.\n",
    `Name:     ${fullName}`,
    `Email:    ${p.email}`,
    `Lead:     ${returning ? "already in your CRM (record left unchanged)" : "new"}`,
    `Source:   ${s.utm_source || "none"} / ${s.utm_campaign || "none"} / ${s.utm_content || "none"}`,
    `Landing:  ${s.landing_url || "none"}`,
    `Lead ID:  ${leadId}`,
  ].join("\n");

  let lastError = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await ses.send(new SendEmailCommand({
        Source: `Buyer Checklist <${SES_SENDER_EMAIL}>`,
        Destination: { ToAddresses: AGENT_NOTIFY_EMAILS },
        ReplyToAddresses: [p.email],
        Message: {
          Subject: { Data: subject, Charset: "UTF-8" },
          Body: { Text: { Data: text, Charset: "UTF-8" } },
        },
        ConfigurationSetName: SES_CONFIGURATION_SET,
      }));
      return null;
    } catch (err) {
      lastError = String((err as Error)?.message ?? err).slice(0, 300);
      console.error(`buyer-checklist notify attempt ${attempt} failed:`, err);
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 400));
    }
  }
  return lastError;
}

serve(async (req) => {
  if (req.method !== "POST") return reply(405, { error: "Method not allowed" });

  try {
    const p = (await req.json()) as Payload;
    if (!p?.email || !p?.first_name || !p?.last_name) {
      return reply(400, { error: "Missing required fields" });
    }
    p.email = p.email.trim().toLowerCase();
    const s = p.source ?? {};
    const fullName = `${greetingName(p.first_name)} ${greetingName(p.last_name)}`;
    const cut = (v: string | undefined, n: number) => (v ? v.slice(0, n) : null);

    // ---- 1 + 2. FIND OR STORE THE LEAD ------------------------------------
    const findLead = () => supabase.from("leads").select("id").eq("email", p.email).maybeSingle();

    const found = await findLead();
    if (found.error) throw found.error;
    let leadId = found.data?.id as string | undefined;
    let returning = Boolean(leadId);

    if (leadId) {
      const { data: recent, error } = await supabase
        .from("lead_activity")
        .select("id")
        .eq("lead_id", leadId)
        .eq("event_type", "checklist_sent")
        .gte("occurred_at", new Date(Date.now() - RESEND_COOLDOWN_MS).toISOString())
        .limit(1);
      if (error) throw error;
      if (recent?.length) return reply(200, { success: true, alreadySent: true });
    } else {
      const { data: saved, error } = await supabase
        .from("leads")
        .insert({
          email: p.email,
          name: fullName.slice(0, 100),
          interest_type: "buying",
          submission_type: "buyer-checklist",
          source_url: cut(s.landing_url, 500) ?? `${SITE_URL}${ACTIVITY_PATH}`,
          utm_source: cut(s.utm_source, 100),
          utm_medium: cut(s.utm_medium, 100),
          utm_campaign: cut(s.utm_campaign, 100),
          utm_content: cut(s.utm_content, 150),
          utm_term: cut(s.utm_term, 150),
          fbclid: cut(s.fbclid, 255),
        })
        .select("id")
        .single();

      if (error?.code === "23505") {
        // Lost a race with another submission of the same address.
        const again = await findLead();
        leadId = again.data?.id;
        returning = true;
      } else if (error) {
        throw error;
      } else {
        leadId = saved.id;
      }
      if (!leadId) throw new Error("Lead was not stored");
    }

    // ---- 3. SEND THE CHECKLIST --------------------------------------------
    let sendError: string | null = null;
    try {
      const raw = buildRawMessage(p.email, buildChecklistEmail(fullName), await fetchPdf());
      const res = await ses.send(new SendRawEmailCommand({
        RawMessage: { Data: raw },
        ConfigurationSetName: SES_CONFIGURATION_SET,
      }));
      console.log(`buyer-checklist sent for lead ${leadId} (ses ${res.MessageId})`);

      const { error } = await supabase.from("lead_activity").insert({
        lead_id: leadId,
        event_type: "checklist_sent",
        path: ACTIVITY_PATH,
        metadata: { ses_message_id: res.MessageId ?? null },
      });
      if (error) console.error("buyer-checklist: could not record the send:", error);
    } catch (err) {
      sendError = String((err as Error)?.message ?? err).slice(0, 300);
      console.error(`buyer-checklist send failed for lead ${leadId}:`, err);
    }

    // ---- 4. TELL STEVEN ----------------------------------------------------
    const notifyError = await notifyAgent(p, fullName, leadId!, returning, sendError);
    // These columns describe the lead's first notification, so a returning
    // lead's history is left alone.
    if (!returning) {
      await supabase.from("leads").update(
        notifyError
          ? { agent_notify_error: notifyError }
          : { agent_notified_at: new Date().toISOString(), agent_notify_error: null },
      ).eq("id", leadId!);
    }

    if (sendError) return reply(502, { error: "Could not send the checklist" });
    return reply(200, { success: true });
  } catch (err) {
    console.error("send-buyer-checklist failed:", err);
    return reply(502, { error: "Could not process the request" });
  }
});
