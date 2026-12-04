/**
 * /api/buyer-checklist and /api/seller-checklist: one pipeline, two configs.
 *
 * Replaces two Netlify functions and two Supabase edge functions
 * (send-buyer-checklist, send-seller-checklist) that differed only in the
 * strings below.
 *
 * Order (unchanged from the edge functions):
 *   1. Skip if this address was sent the checklist in the last few minutes.
 *   2. Store the lead. An EXISTING lead is never overwritten: a download must
 *      not turn a seller lead into a buyer, or wipe their source attribution.
 *   3. Email the PDF. Failure returns non-2xx so the visitor can retry.
 *   4. Tell Steven, whether or not step 3 worked, so a lead is never silent.
 *
 * Then the lead goes on the weekly series (enrollWeekly: idempotent, never
 * throws, off unless DRIP_AUTO_ENROLL=true). A 200 means SES accepted the checklist
 * (or one was accepted for this address within the cooldown); the page relies
 * on that.
 *
 * INTAKE_IN_NODE=1 runs all of this here. Unset, the validated request is
 * forwarded to the old edge function as before, which is the rollback path.
 */
import type { Handler } from "@netlify/functions";
import { checkEmail } from "../emailCheck";
import { sendEmail } from "../email/send";
import { enrollWeekly } from "../drip/enroll";
import { buildChecklistEmail, type ChecklistKind } from "../../../../src/emails/templates/checklist";
import { downloadObject, insertRow, PostgrestError, rest, supabaseConfigured, updateRows } from "../supabase";
import {
  RATE_LIMIT_EXEMPT,
  clientIp,
  greetingName,
  isPlausibleName,
  json,
  notifyAgent,
  rateLimiter,
  readSource,
  sourceColumns,
  type LeadSource,
} from "./common";

interface ChecklistConfig {
  label: string; // "Buyer Checklist"
  edgeFunction: string;
  pdfPath: string;
  pdfFilename: string;
  activityPath: string;
  activityEvent: string;
  interestType: "buying" | "selling";
  submissionType: string;
}

const CONFIG: Record<ChecklistKind, ChecklistConfig> = {
  buyer: {
    label: "Buyer Checklist",
    edgeFunction: "send-buyer-checklist",
    pdfPath: "first-time-home-buyer-checklist.pdf",
    pdfFilename: "First-Time Home Buyer Checklist.pdf",
    activityPath: "/first-time-buyer-checklist/",
    activityEvent: "checklist_sent",
    interestType: "buying",
    submissionType: "buyer-checklist",
  },
  seller: {
    label: "Seller Checklist",
    edgeFunction: "send-seller-checklist",
    pdfPath: "first-time-home-seller-checklist.pdf",
    pdfFilename: "First-Time Home Seller Checklist.pdf",
    activityPath: "/first-time-seller-checklist/",
    activityEvent: "seller_checklist_sent",
    interestType: "selling",
    submissionType: "seller-checklist",
  },
};

/**
 * The PDFs live in a PRIVATE Storage bucket only the service role can read.
 * Never put them in public/ or commit them, or people can skip the form.
 */
const PDF_BUCKET = "lead-magnets";
/** One checklist per address per window, so the form cannot mail-bomb anyone. */
const RESEND_COOLDOWN_MS = 10 * 60_000;
const FAILED = "We weren't able to send your checklist. Please try again.";
const siteUrl = () => (process.env.URL || "https://www.stevenfrato.com").replace(/\/$/, "");

class SendFailed extends Error {}

async function fetchPdf(path: string): Promise<Uint8Array> {
  const bytes = await downloadObject(PDF_BUCKET, path);
  // Nothing but a real PDF may go out dressed up as the checklist.
  if (Buffer.from(bytes.subarray(0, 5)).toString("latin1") !== "%PDF-") {
    throw new Error(`${PDF_BUCKET}/${path} is not a PDF`);
  }
  return bytes;
}

async function runInNode(
  cfg: ChecklistConfig,
  kind: ChecklistKind,
  p: { first_name: string; last_name: string; email: string; source: LeadSource },
): Promise<{ alreadySent?: boolean }> {
  const email = p.email.trim().toLowerCase();
  const fullName = `${greetingName(p.first_name)} ${greetingName(p.last_name)}`;
  const findLead = () =>
    rest<{ id: string }[]>(`leads?select=id&email=eq.${encodeURIComponent(email)}&limit=1`).then((r) => r[0]?.id);

  // ---- 1 + 2. FIND OR STORE THE LEAD --------------------------------------
  let leadId = await findLead();
  let returning = Boolean(leadId);

  if (leadId && !RATE_LIMIT_EXEMPT.has(email)) {
    const since = new Date(Date.now() - RESEND_COOLDOWN_MS).toISOString();
    const recent = await rest<unknown[]>(
      `lead_activity?select=id&lead_id=eq.${leadId}&event_type=eq.${cfg.activityEvent}` +
        `&occurred_at=gte.${encodeURIComponent(since)}&limit=1`,
    );
    if (recent.length) return { alreadySent: true };
  }

  if (!leadId) {
    try {
      leadId = (
        await insertRow<{ id: string }>("leads", {
          email,
          name: fullName.slice(0, 100),
          interest_type: cfg.interestType,
          submission_type: cfg.submissionType,
          ...sourceColumns(p.source, `${siteUrl()}${cfg.activityPath}`),
        })
      ).id;
    } catch (err) {
      // Lost a race with another submission of the same address.
      if (!(err instanceof PostgrestError && err.code === "23505")) throw err;
      leadId = await findLead();
      returning = true;
    }
    if (!leadId) throw new Error("Lead was not stored");
  }

  // ---- 3. SEND THE CHECKLIST ----------------------------------------------
  let sendError: string | null = null;
  try {
    const message = await buildChecklistEmail(kind, fullName, siteUrl());
    const messageId = await sendEmail({
      ...message,
      to: email,
      audience: "lead",
      fromName: "Steven Frato | Real Broker, LLC",
      attachments: [{ filename: cfg.pdfFilename, contentType: "application/pdf", data: await fetchPdf(cfg.pdfPath) }],
    });
    console.log(`${cfg.submissionType} sent for lead ${leadId} (ses ${messageId})`);
    await insertRow("lead_activity", {
      lead_id: leadId,
      event_type: cfg.activityEvent,
      path: cfg.activityPath,
      metadata: { ses_message_id: messageId },
    }).catch((e) => console.error(`${cfg.submissionType}: could not record the send:`, e));
  } catch (err) {
    sendError = String((err as Error)?.message ?? err).slice(0, 300);
    console.error(`${cfg.submissionType} send failed for lead ${leadId}:`, err);
  }

  // ---- 4. TELL STEVEN -----------------------------------------------------
  const s = p.source;
  const subject = `${sendError ? "ACTION NEEDED, checklist not sent: " : `${cfg.label}: `}${fullName}`;
  const notifyError = await notifyAgent({
    subject,
    fromName: cfg.label,
    replyTo: email,
    text: [
      subject,
      "",
      sendError
        ? `The checklist email FAILED. They were asked to try again; you may want to send it yourself.\nError: ${sendError}\n`
        : "The checklist was emailed to them.\n",
      `Name:     ${fullName}`,
      `Email:    ${email}`,
      `Lead:     ${returning ? "already in your CRM (record left unchanged)" : "new"}`,
      `Source:   ${s.utm_source || "none"} / ${s.utm_campaign || "none"} / ${s.utm_content || "none"}`,
      `Landing:  ${s.landing_url || "none"}`,
      `Lead ID:  ${leadId}`,
    ].join("\n"),
  });
  // These columns describe the lead's first notification; leave a returning lead's history alone.
  if (!returning) {
    await updateRows(
      "leads",
      `id=eq.${leadId}`,
      notifyError
        ? { agent_notify_error: notifyError }
        : { agent_notified_at: new Date().toISOString(), agent_notify_error: null },
    ).catch((e) => console.error(`${cfg.submissionType}: could not record notification:`, e));
  }

  await enrollWeekly(leadId);

  if (sendError) throw new SendFailed(sendError);
  return {};
}

export function checklistHandler(kind: ChecklistKind): Handler {
  const cfg = CONFIG[kind];
  const rateLimited = rateLimiter();

  return async (event) => {
    if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
    if (!event.body) return json(400, { error: "Missing form data" });

    try {
      const params = new URLSearchParams(event.body);
      const get = (k: string) => (params.get(k) ?? "").trim();

      // Honeypot first. Success-shaped so bots do not retry.
      if (get("bot-field")) return json(200, { success: true });

      if (!RATE_LIMIT_EXEMPT.has(get("email").toLowerCase()) && rateLimited(clientIp(event))) {
        return json(429, { error: "Too many submissions. Please wait a moment and try again." });
      }

      const first_name = get("first_name").replace(/\s+/g, " ");
      const last_name = get("last_name").replace(/\s+/g, " ");
      if (!isPlausibleName(first_name)) return json(400, { error: "Please enter your first name.", field: "first_name" });
      if (!isPlausibleName(last_name)) return json(400, { error: "Please enter your last name.", field: "last_name" });

      const emailCheck = await checkEmail(get("email"), { allowOverride: get("email-confirmed") === "1" });
      if (!emailCheck.ok) {
        return json(400, {
          error: emailCheck.message,
          field: "email",
          code: emailCheck.code,
          suggestion: emailCheck.suggestion,
          canOverride: emailCheck.canOverride,
        });
      }

      if (!supabaseConfigured()) {
        console.error(`${cfg.submissionType}: Supabase not configured`);
        return json(502, { error: FAILED });
      }

      const payload = { first_name, last_name, email: emailCheck.normalized, source: readSource(get) };

      if (process.env.INTAKE_IN_NODE === "1") {
        try {
          const result = await runInNode(cfg, kind, payload);
          return json(200, { success: true, ...result });
        } catch (err) {
          if (!(err instanceof SendFailed)) console.error(`${cfg.submissionType} failed:`, err);
          return json(502, { error: FAILED });
        }
      }

      // Rollback path: the edge function does steps 1-4.
      const res = await fetch(`${process.env.SUPABASE_URL}/functions/v1/${cfg.edgeFunction}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        console.error(`${cfg.submissionType}: edge function returned ${res.status}`, detail.slice(0, 300));
        return json(502, { error: FAILED });
      }
      return json(200, { success: true });
    } catch (err) {
      console.error(`${cfg.submissionType} handler failed:`, err);
      return json(500, { error: FAILED });
    }
  };
}
