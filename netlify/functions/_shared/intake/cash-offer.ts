/**
 * /api/cash-offer — the seller funnel landing page (/cash-offer).
 *
 * Validation and qualification (formerly netlify/functions/cash-offer-lead.ts)
 * and delivery (formerly the send-seller-lead edge function) in one place. The
 * code is moved, not rewritten; only the Supabase and SES calls changed to the
 * shared Node helpers.
 *
 * THE QUALIFICATION DECISION IS MADE HERE, NOT IN THE BROWSER: it decides
 * whether a Meta `Lead` conversion fires.
 *
 * ORDER: email Steven FIRST, persist second. If that send fails the request
 * fails, the page shows a real error and suppresses the Meta Lead event.
 * Persistence and the homeowner confirmation are best-effort after it.
 *
 * INTAKE_IN_NODE=1 runs delivery here. Unset, the qualified payload is
 * forwarded to the edge function as before (the rollback path).
 */
import type { Handler } from "@netlify/functions";
import { checkEmail } from "../emailCheck";
import { sendEmail } from "../email/send";
import { rest, supabaseConfigured, updateRows } from "../supabase";
import { formatPropertyAddress, toDisplayName } from "../../../../src/utils/textCase";
import {
  AGENT_NAME,
  BROKERAGE_DESCRIPTOR,
  BROKERAGE_NAME,
  LICENSE_NUMBER,
} from "../../../../src/data/contact";
import { agentNotifyEmails, clientIp, rateLimiter } from "./common";
import { enrollWeekly } from "../drip/enroll";

const FAILED = "We weren't able to submit your information. Please try again.";
const rateLimited = rateLimiter();

// --- qualification ---------------------------------------------------------

type LeadStatus = "qualified" | "in_progress" | "disqualified";
type DisqualificationReason =
  | "unsupported_property_type"
  | "not_authorized_to_sell"
  | "currently_listed"
  | "timeline_over_6_months";

const ALLOWED_PROPERTY_TYPES = new Set(["single-family", "townhouse"]);
const QUALIFIED_TIMELINES = new Set(["asap", "1-month", "1-3-months", "3-6-months"]);
/** 6+ months and "just researching" are disqualifying, not a nurture bucket:
 *  the funnel exists to tell Meta what a real seller looks like. */
const DISQUALIFYING_TIMELINES = new Set(["6-plus-months", "researching"]);

const ZIP_RE = /^\d{5}(-\d{4})?$/;
/** New Jersey is 07000-08999 — the whole state, not just the service area. */
const isNjZip = (z: string) => {
  const n = parseInt(z.slice(0, 5), 10);
  return n >= 7000 && n <= 8999;
};

/**
 * Re-derive the outcome from the raw answers.
 *
 * Order matters: a hard disqualifier outranks the timeline, so someone whose
 * home is already listed is disqualified even if they said "ASAP".
 */
function qualify(a: Record<string, string>): {
  leadStatus: LeadStatus;
  reason?: DisqualificationReason;
} {
  if (!ALLOWED_PROPERTY_TYPES.has(a.property_type)) {
    return { leadStatus: "disqualified", reason: "unsupported_property_type" };
  }
  if (a.authorized_owner !== "yes") {
    return { leadStatus: "disqualified", reason: "not_authorized_to_sell" };
  }
  if (a.currently_listed === "yes") {
    return { leadStatus: "disqualified", reason: "currently_listed" };
  }
  if (DISQUALIFYING_TIMELINES.has(a.timeline) || !QUALIFIED_TIMELINES.has(a.timeline)) {
    return { leadStatus: "disqualified", reason: "timeline_over_6_months" };
  }
  return { leadStatus: "qualified" };
}

const digits = (s: string) => s.replace(/\D/g, "");


/** Qualified only. Anything else is rejected before an email exists. */
type QualifiedStatus = "qualified";

interface Payload {
  address: string;
  /** The validated parts, used to build the display address. */
  street_address?: string;
  city?: string;
  zip?: string;
  property_type: string;
  authorized_owner: string;
  timeline: string;
  condition: string;
  reason_for_selling: string;
  reason_other?: string;
  currently_listed: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  lead_status: QualifiedStatus;
  source: {
    landing_url?: string;
    referrer?: string;
    user_agent?: string;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_content?: string;
    utm_term?: string;
    fbclid?: string;
  };
}

/** Everything here lands in an HTML email; angle brackets must not survive. */
const clean = (v: unknown, max = 200): string =>
  String(v ?? "")
    .replace(/[<>]/g, "")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, max);

const LABELS: Record<string, string> = {
  "single-family": "Single-Family Home",
  townhouse: "Townhouse",
  "mobile-home": "Mobile Home",
  commercial: "Commercial Property",
  other: "Other",
  asap: "As soon as possible",
  "1-month": "Within 1 month",
  "1-3-months": "1–3 months",
  "3-6-months": "3–6 months",
  "6-plus-months": "More than 6 months",
  researching: "Just researching options",
  excellent: "Excellent / Recently Updated",
  good: "Good Condition",
  "some-repairs": "Needs Some Repairs or Updating",
  "significant-repairs": "Needs Significant Repairs",
  "fixer-upper": "Major Fixer-Upper",
  relocating: "Relocating",
  downsizing: "Downsizing",
  inherited: "Inherited Property",
  financial: "Financial Reasons",
  landlord: "Tired of Being a Landlord",
  divorce: "Divorce / Separation",
  "sell-quickly": "Need to Sell Quickly",
  "buying-another": "Buying Another Home",
  yes: "Yes",
  no: "No",
};
const label = (v: string) => LABELS[v] ?? clean(v);

function buildEmail(p: Payload) {
  const submittedAt = new Date().toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "America/New_York",
  });

  const statusLabel = "Qualified";
  const reason =
    p.reason_for_selling === "other" && p.reason_other
      ? `Other — ${clean(p.reason_other, 300)}`
      : label(p.reason_for_selling);

  const rows: Array<[string, string]> = [
    ["Lead Status", statusLabel],
    ["Property Address", clean(p.address, 250)],
    ["Property Type", label(p.property_type)],
    ["Authorized Owner", label(p.authorized_owner)],
    ["Selling Timeline", label(p.timeline)],
    ["Property Condition", label(p.condition)],
    ["Reason for Selling", reason],
    ["Currently Listed", label(p.currently_listed)],
    ["Name", `${clean(p.first_name, 80)} ${clean(p.last_name, 80)}`.trim()],
    ["Email", clean(p.email, 160)],
    ["Phone", clean(p.phone, 30)],
  ];

  const s = p.source ?? {};
  const sourceRows = ([
    ["Landing Page", clean(s.landing_url, 300)],
    ["Submitted", submittedAt],
    ["UTM Source", clean(s.utm_source, 150)],
    ["UTM Medium", clean(s.utm_medium, 150)],
    ["UTM Campaign", clean(s.utm_campaign, 150)],
    ["UTM Content", clean(s.utm_content, 150)],
    ["UTM Term", clean(s.utm_term, 150)],
    ["Facebook Click ID", clean(s.fbclid, 255)],
    ["Referrer", clean(s.referrer, 300)],
    ["Browser / Device", clean(s.user_agent, 200)],
  ] as Array<[string, string]>).filter(([, v]) => v !== "");

  const tr = (k: string, v: string, strong = false) => `
    <tr>
      <td style="padding:7px 12px 7px 0;color:#5D6B80;font-size:13px;white-space:nowrap;vertical-align:top;">${k}</td>
      <td style="padding:7px 0;color:#17202A;font-size:15px;${strong ? "font-weight:700;" : ""}">${v || "—"}</td>
    </tr>`;

  const html = `<!doctype html><html><body style="margin:0;background:#F7F8FA;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <div style="max-width:640px;margin:0 auto;padding:24px 16px;">
    <div style="background:#0F2742;color:#fff;padding:18px 22px;border-radius:10px 10px 0 0;">
      <div style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.75;">New Seller Lead</div>
      <div style="font-size:20px;font-weight:700;margin-top:4px;">${clean(p.address, 250)}</div>
      <div style="font-size:13px;margin-top:6px;opacity:.85;">${statusLabel}</div>
    </div>
    <div style="background:#fff;border:1px solid #DDE3EC;border-top:0;border-radius:0 0 10px 10px;padding:20px 22px;">
      <table style="width:100%;border-collapse:collapse;">
        ${rows.map(([k, v], i) => tr(k, v, i === 0)).join("")}
      </table>
      <div style="margin-top:22px;padding-top:16px;border-top:1px solid #DDE3EC;">
        <div style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#5D6B80;margin-bottom:8px;">Source Information</div>
        <table style="width:100%;border-collapse:collapse;">
          ${sourceRows.map(([k, v]) => tr(k, v)).join("")}
        </table>
      </div>
    </div>
    <p style="color:#5D6B80;font-size:12px;text-align:center;margin-top:16px;">
      Submitted through the /cash-offer landing page.
    </p>
  </div></body></html>`;

  const text = [
    "NEW SELLER LEAD",
    "",
    ...rows.map(([k, v]) => `${k}: ${v || "—"}`),
    "",
    "SOURCE INFORMATION",
    ...sourceRows.map(([k, v]) => `${k}: ${v}`),
  ].join("\n");

  // The address is the one thing that makes a lead actionable at a glance.
  const subject = `NEW QUALIFIED SELLER LEAD — ${clean(p.address, 120)}`;

  return { subject, html, text };
}


/**
 * The homeowner-facing confirmation.
 *
 * Deliberately short: an acknowledgement, not a sales email. It repeats only
 * the first name and the property address — the nine questionnaire answers
 * belong in Steven's internal notification, not echoed back at the person who
 * just typed them.
 *
 * Names and the street line are normalised for display (see _shared/textCase.ts)
 * because people type on phones: "jOhN" and "123 MAIN STREET" should not appear
 * in something we send them. The raw values stay in seller_funnel untouched.
 */
function buildConfirmation(p: Payload) {
  const first = toDisplayName(p.first_name ?? "");
  const property = formatPropertyAddress(
    p.street_address ?? "",
    p.city ?? "",
    p.zip ?? "",
  ) || clean(p.address, 250);

  // Falls back to a bare "Hi," rather than ever printing a placeholder.
  const greeting = first ? `Hi ${first},` : "Hi,";

  const paragraphs = [
    `Thanks for taking the time to tell us about your property at ${property}.`,
    "We've received your information and will be in touch soon regarding your " +
      "cash offer and the other selling options available to you.",
    "We'll review your property and help you compare the investor cash offer " +
      "with the traditional listing option so you can see which route makes the " +
      "most sense for you.",
    "There's nothing else you need to do right now. We'll be in touch soon.",
  ];

  const P = (t: string) =>
    `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#17202A;">${t}</p>`;

  // Hosted over HTTPS from the site's own domain rather than CID. CID would mean
  // rewriting the send path to SendRawEmail with hand-built MIME, for a worse
  // result: Gmail's web client renders CID inconsistently and several clients
  // surface them as downloadable attachments.
  //
  // NOTE: these resolve only once the site is deployed. A send before that lands
  // shows alt text instead of images — the message still reads correctly.
  const ASSETS = "https://www.stevenfrato.com/images/email";

  // Table-based because Outlook's Word engine ignores max-width on <img>. Each
  // image therefore carries a real width ATTRIBUTE as well as the inline style.
  // display:block removes the baseline gap that otherwise shows as a hairline
  // under an image in several clients.
  const html = `<!doctype html>
<html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#F7F8FA;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F7F8FA;">
    <tr><td align="center" style="padding:28px 12px;">

      <!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="width:100%;max-width:600px;background:#ffffff;border:1px solid #DDE3EC;border-radius:10px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">

        <!-- Banner, flush to the top edge of the card so the two read as one object -->
        <tr><td style="padding:0;font-size:0;line-height:0;">
          <img src="${ASSETS}/confirmation-banner.png"
               alt="${AGENT_NAME} | ${BROKERAGE_NAME}"
               width="600"
               style="display:block;width:100%;max-width:600px;height:auto;border:0;" />
        </td></tr>

        <tr><td style="padding:28px 26px 4px;">
          ${P(greeting)}
          ${paragraphs.map(P).join("")}
        </td></tr>

        <!-- Comfortable separation before the sign-off -->
        <tr><td align="center" style="padding:20px 26px 32px;">
          <img src="${ASSETS}/confirmation-signature.png"
               alt="${AGENT_NAME}, ${BROKERAGE_NAME} — (609) 496-3330 — sf@stevenfrato.com"
               width="360"
               style="display:block;width:100%;max-width:360px;height:auto;border:0;margin:0 auto;" />
        </td></tr>

      </table>
      <!--[if mso]></td></tr></table><![endif]-->

      <!-- Compliance stays LIVE TEXT outside the card. The signature image carries
           the same licence and brokerage details, but an image-blocked client would
           show none of it, and 11:5-6.1 applies whether or not images load. -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
        <tr><td align="center" style="padding:16px 12px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:11px;line-height:1.6;color:#5D6B80;">
          ${BROKERAGE_NAME} &mdash; ${BROKERAGE_DESCRIPTOR}. NJ Real Estate License #${LICENSE_NUMBER}.<br />
          Equal Housing Opportunity.
        </td></tr>
      </table>

    </td></tr>
  </table>
</body></html>`;

  // The plain-text alternative keeps the full written signature, since it has no
  // images to carry the branding.
  const text = [
    greeting,
    "",
    ...paragraphs.flatMap((t) => [t, ""]),
    BROKERAGE_NAME,
    AGENT_NAME,
    "REALTOR(R)",
    "(609) 496-3330 | sf@stevenfrato.com",
    "",
    `${BROKERAGE_NAME} - ${BROKERAGE_DESCRIPTOR}. NJ Real Estate License #${LICENSE_NUMBER}.`,
    "Equal Housing Opportunity.",
  ].join("\n");

  return { subject: "We Received Your Property Information", html, text };
}


/** Steps after qualification: notify Steven, persist, confirm to the homeowner. */
async function deliver(payload: Payload): Promise<{ confirmationSent: boolean; confirmationMessageId?: string }> {
  // Defence in depth: this path's only output is a "NEW QUALIFIED SELLER LEAD"
  // email, so a non-qualified payload must be structurally unable to produce one.
  if (payload.lead_status !== "qualified") throw new Error(`refused non-qualified payload: ${payload.lead_status}`);
    const { subject, html, text } = buildEmail(payload);

    // Send FIRST, persist second. If SES fails we must not report success — the
    // caller uses a non-2xx to suppress the Meta Lead event and show the visitor
    // a real error. No try/catch here: the outer catch owns it.
    const sentMessageId = await sendEmail({
      subject,
      html,
      text,
      to: agentNotifyEmails(),
      audience: "agent",
      fromName: "Seller Leads",
      replyTo: payload.email,
    });

    // Persistence is best-effort and deliberately AFTER the send. leads.email is
    // UNIQUE, so a repeat submitter is an update, not a duplicate row — and a
    // conflict must never turn a delivered lead into a visitor-facing error.
    const s = payload.source ?? {};
    const row = {
      email: payload.email.toLowerCase().trim(),
      // Normalised for display everywhere this lead is shown. The raw values
      // as typed are preserved verbatim in seller_funnel below.
      name: `${toDisplayName(clean(payload.first_name, 80))} ${toDisplayName(clean(payload.last_name, 80))}`.trim() || "Seller",
      phone: clean(payload.phone, 20),
      address:
        formatPropertyAddress(
          clean(payload.street_address ?? "", 120),
          clean(payload.city ?? "", 80),
          clean(payload.zip ?? "", 10),
        ) || clean(payload.address, 250),
      interest_type: "selling",
      submission_type: "cash-offer",
      timeline: clean(payload.timeline, 50),
      property_type: clean(payload.property_type, 50),
      source_url: clean(s.landing_url, 500),
      utm_source: clean(s.utm_source, 100) || null,
      utm_medium: clean(s.utm_medium, 100) || null,
      utm_campaign: clean(s.utm_campaign, 100) || null,
      utm_content: clean(s.utm_content, 150) || null,
      utm_term: clean(s.utm_term, 150) || null,
      fbclid: clean(s.fbclid, 255) || null,
      agent_notified_at: new Date().toISOString(),
      seller_funnel: {
        // RAW as the homeowner typed it — records, debugging, audit. The
        // normalised forms live in leads.name / leads.address.
        street_address: payload.street_address ?? null,
        city: payload.city ?? null,
        zip: payload.zip ?? null,
        first_name_raw: payload.first_name ?? null,
        last_name_raw: payload.last_name ?? null,
        property_type: payload.property_type,
        authorized_owner: payload.authorized_owner,
        timeline: payload.timeline,
        condition: payload.condition,
        // See the FAIR HOUSING note on this column in migration 011.
        reason_for_selling: payload.reason_for_selling,
        reason_other: payload.reason_other ?? null,
        currently_listed: payload.currently_listed,
        lead_status: payload.lead_status,
      },
    };

    let persisted = false;
    let previousConfirmationAt: string | null = null;
    let leadId: string | null = null;
    try {
      // `row` deliberately does NOT include confirmation_sent_at. A
      // merge-duplicates upsert writes only the columns supplied, so any
      // existing value survives and comes back here — which is what makes the
      // idempotency check below correct across retries.
      const rows = await rest<{ id: string; confirmation_sent_at: string | null }[]>(
        "leads?on_conflict=email&select=id,confirmation_sent_at",
        {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=representation" },
          body: JSON.stringify(row),
        },
      );
      persisted = true;
      leadId = rows[0]?.id ?? null;
      previousConfirmationAt = rows[0]?.confirmation_sent_at ?? null;
    } catch (dbErr) {
      console.error("seller lead upsert threw:", dbErr);
    }

    // --- homeowner confirmation --------------------------------------------
    // Everything above is a precondition: the payload was qualified (checked at
    // the top), the internal notification went out (it throws otherwise), so by
    // here the lead genuinely exists and Steven genuinely knows about it.
    //
    // Wrapped in its own try/catch and NEVER allowed to fail the request. The
    // lead is saved and the agent notified; a transient SES error on a courtesy
    // email must not lose the lead, show the visitor an error, or suppress the
    // Meta Lead conversion.
    let confirmationSent = false;
    let confirmationMessageId: string | undefined;
    // Five minutes, not an hour. This exists to absorb a double-clicked submit
    // (milliseconds) or a network-timeout retry (seconds) — an hour buys nothing
    // extra and makes a genuine second enquiry, plus all iterative testing, look
    // exactly like a broken feature.
    const RESEND_AFTER_MS = 5 * 60 * 1000;
    const sinceLastMs =
      previousConfirmationAt === null
        ? null
        : Date.now() - new Date(previousConfirmationAt).getTime();
    const alreadySent = sinceLastMs !== null && sinceLastMs < RESEND_AFTER_MS;

    if (alreadySent) {
      // Say WHY, with the elapsed time — a bare "suppressed" reads as a failure
      // to the next person debugging a missing email.
      console.log(
        `homeowner confirmation suppressed — one was sent ${Math.round((sinceLastMs ?? 0) / 1000)}s ` +
          `ago at ${previousConfirmationAt}, inside the ${RESEND_AFTER_MS / 60000} minute window`,
      );
    } else {
      try {
        const c = buildConfirmation(payload);
        confirmationMessageId = await sendEmail({
          ...c,
          to: payload.email,
          audience: "lead",
          fromName: `${AGENT_NAME} | ${BROKERAGE_NAME}`,
          replyTo: agentNotifyEmails()[0],
        });
        confirmationSent = true;
        console.log(`homeowner confirmation sent (ses message id ${confirmationMessageId})`);

        if (leadId) {
          await updateRows("leads", `id=eq.${leadId}`, { confirmation_sent_at: new Date().toISOString() });
        }
      } catch (confErr) {
        // Logged for diagnosis; never surfaced to the homeowner.
        console.error("homeowner confirmation FAILED (lead is safe):", confErr);
      }
    }

    // Weekly series (idempotent, never throws, off unless DRIP_AUTO_ENROLL=true).
    if (leadId) await enrollWeekly(leadId);

    console.log(
      `seller lead emailed (ses ${sentMessageId}) status=${payload.lead_status} ` +
        `persisted=${persisted} confirmation=${confirmationSent}`,
    );

    // confirmationMessageId is returned so the Netlify caller can log the
    // provider's id. Netlify has no AWS credentials, so this is the only way to
    // see a message id without opening the SES console.
  return { confirmationSent, confirmationMessageId };
}

export const handler: Handler = async (event) => {
  const json = (status: number, body: unknown) => ({
    statusCode: status,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
  if (!event.body) return json(400, { error: "Missing form data" });

  try {
    const params = new URLSearchParams(event.body);
    const get = (k: string) => (params.get(k) ?? "").trim();

    // Honeypot first — before rate limiting, DNS, or any downstream call. Returns
    // a SUCCESS-shaped 200 so bots believe they succeeded and do not retry. This
    // is the pattern already used by handle-market-report.
    if (get("bot-field")) {
      return json(200, { success: true });
    }

    if (rateLimited(clientIp(event))) {
      return json(429, { error: "Too many submissions. Please wait a moment and try again." });
    }

    const answers = {
      address: get("address"),
      street_address: get("street_address"),
      city: get("city"),
      zip: get("zip"),
      property_type: get("property_type"),
      authorized_owner: get("authorized_owner"),
      timeline: get("timeline"),
      condition: get("condition"),
      reason_for_selling: get("reason_for_selling"),
      reason_other: get("reason_other"),
      currently_listed: get("currently_listed"),
      first_name: get("first_name"),
      last_name: get("last_name"),
      email: get("email"),
      phone: get("phone"),
    };

    // --- validation --------------------------------------------------------
    const missing = (
      ["street_address", "city", "zip", "property_type", "authorized_owner",
       "timeline", "condition", "reason_for_selling", "currently_listed",
       "first_name", "last_name", "email", "phone"] as const
    ).filter((k) => !answers[k]);
    if (missing.length) {
      return json(400, { error: "Some answers are missing. Please go back and complete the form." });
    }

    // Address is validated again here with the same rules as the client. A
    // browser can post anything, and an address that cannot be located is not a
    // lead worth emailing or paying Meta to find more of.
    const street = answers.street_address;
    if (street.length < 5 || !/\d/.test(street)) {
      return json(400, {
        error: "Please include the street number and name.",
        field: "street_address",
      });
    }
    if (answers.city.length < 2 || !/^[A-Za-z][A-Za-z\s'\-.]*$/.test(answers.city)) {
      return json(400, { error: "Please enter the town or city.", field: "city" });
    }
    if (!ZIP_RE.test(answers.zip)) {
      return json(400, { error: "Please enter a 5-digit ZIP code.", field: "zip" });
    }
    if (!isNjZip(answers.zip)) {
      return json(400, { error: "That ZIP code is outside New Jersey.", field: "zip" });
    }

    // Recompose server-side rather than trusting the hidden field the client
    // built, so the stored address always matches the validated parts.
    answers.address = `${street}, ${answers.city}, NJ ${answers.zip}`;

    if (get("consent") !== "1") {
      return json(400, { error: "Please agree to be contacted so I can follow up about your property." });
    }

    const d = digits(answers.phone);
    if (!(d.length === 10 || (d.length === 11 && d[0] === "1"))) {
      return json(400, { error: "Please enter a valid 10-digit phone number.", field: "phone" });
    }

    // Reuse the shared checker: syntax, typo suggestion, disposable domains, MX.
    // Fails open on DNS trouble by design.
    const emailCheck = await checkEmail(answers.email);
    console.log("cash-offer email check:", {
      ok: emailCheck.ok,
      code: emailCheck.code,
      ...emailCheck.trace,
    });
    if (!emailCheck.ok) {
      return json(400, {
        error: emailCheck.message,
        field: "email",
        code: emailCheck.code,
        suggestion: emailCheck.suggestion,
      });
    }
    answers.email = emailCheck.normalized;

    // --- the authoritative qualification decision --------------------------
    const { leadStatus, reason } = qualify(answers);

    // A disqualified visitor never reaches this endpoint in the normal flow — the
    // page ends their journey at the question that disqualified them. If one gets
    // here anyway (a replayed or hand-crafted POST), accept it politely and send
    // nothing, so no email and no conversion result from it.
    if (leadStatus === "disqualified") {
      console.log("cash-offer submission disqualified server-side:", reason);
      return json(200, { success: true, leadStatus: "disqualified" });
    }

    if (!supabaseConfigured()) {
      console.error("cash-offer: Supabase not configured — cannot deliver lead");
      return json(502, { error: FAILED });
    }

    const payload = {
      ...answers,
      lead_status: leadStatus,
      source: {
        landing_url: get("landing_url"),
        referrer: get("referrer") || event.headers.referer || "",
        user_agent: (event.headers["user-agent"] || "").slice(0, 200),
        utm_source: get("utm_source"),
        utm_medium: get("utm_medium"),
        utm_campaign: get("utm_campaign"),
        utm_content: get("utm_content"),
        utm_term: get("utm_term"),
        fbclid: get("fbclid"),
      },
    };

    if (process.env.INTAKE_IN_NODE === "1") {
      try {
        const delivery = await deliver(payload as Payload);
        console.log("cash-offer confirmation:", {
          sent: delivery.confirmationSent,
          messageId: delivery.confirmationMessageId ?? null,
        });
        return json(200, { success: true, leadStatus });
      } catch (err) {
        // Steven was NOT told. Never report success: the page uses a non-2xx to
        // show a real error AND to suppress the Meta Lead event.
        console.error("cash-offer delivery failed:", err);
        return json(502, { error: FAILED });
      }
    }

    // Rollback path: the edge function delivers.
    const res = await fetch(`${process.env.SUPABASE_URL}/functions/v1/send-seller-lead`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`cash-offer: send-seller-lead returned ${res.status}`, detail.slice(0, 300));
      return json(502, { error: FAILED });
    }
    return json(200, { success: true, leadStatus });
  } catch (err) {
    console.error("cash-offer handler failed:", err);
    return json(500, { error: FAILED });
  }
};
