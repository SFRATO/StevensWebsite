/**
 * /api/town-matcher — the South Jersey Town Matcher.
 *
 * Validation (formerly netlify/functions/town-matcher-lead.ts) and storage,
 * notification and confirmation (formerly the send-town-matcher edge function)
 * in one place. The code below is moved, not rewritten; only the Supabase and
 * SES calls changed to the shared Node helpers.
 *
 * ORDER, and why it is the reverse of the seller funnel:
 *   1. PERSIST. If the write fails we return non-2xx, send nothing, and the page
 *      keeps every answer so the visitor can retry.
 *   2. NOTIFY Steven, with retry. A failure is written to leads.agent_notify_error.
 *   3. CONFIRM to the visitor, in its own try/catch, never able to fail the request.
 *   4. VOICE OF CUSTOMER insert, strictly secondary.
 *
 * INTAKE_IN_NODE=1 runs all of this here. Unset, the validated payload is
 * forwarded to the edge function as before (the rollback path).
 */
import type { Handler } from "@netlify/functions";
import { checkEmail } from "../emailCheck";
import { sendEmail } from "../email/send";
import { insertRow, rest, supabaseConfigured, updateRows } from "../supabase";
import { enrollWeekly } from "../drip/enroll";
import { toDisplayName } from "../../../../src/utils/textCase";
import {
  AGENT_NAME,
  BROKERAGE_DESCRIPTOR,
  BROKERAGE_NAME,
  LICENSE_NUMBER,
  PHONE,
} from "../../../../src/data/contact";
import { agentNotifyEmails, clientIp, json, notifyAgent, rateLimiter } from "./common";

const siteUrl = () => (process.env.URL || "https://www.stevenfrato.com").replace(/\/$/, "");
const FAILED = "We weren't able to submit your information. Please try again.";
const rateLimited = rateLimiter();

// Each set carries the CURRENT values the page renders, plus any LEGACY values
// already stored on real leads. Dropping the legacy ones would make historic
// town_matcher JSONB unreadable to the email label map; keeping them costs
// nothing, because a visitor can only submit what the page offers.
const BUDGETS = new Set([
  "under-350k", "350-450k", "450-550k", "550-650k", "650-750k", "750k-plus",
  /* legacy $50k bands */ "350-400k", "400-450k", "450-500k", "500-600k", "600-750k",
]);
const BEDROOMS = new Set([
  "2-or-less", "3", "4-or-more",
  /* legacy per-bedroom */ "1", "2", "4", "5-plus",
]);
const PROPERTY_TYPES = new Set(["detached", "townhouse", "condo", "open"]);
const TIMELINES = new Set([
  "0-3-months", "3-6-months", "6-12-months", "over-a-year",
  /* legacy */ "researching",
]);
const RENT_OWN = new Set(["rent", "own"]);
const YES_NO = new Set(["yes", "no"]);
const COMMUTE_FREQUENCY = new Set(["5-days", "3-4-days", "1-2-days", "rarely"]);

/** Place and property attributes only — see the Fair Housing note in 015. */
const PRIORITIES = new Set([
  "more-space", "walkable-downtown", "easy-commuting", "newer-homes", "best-value",
  /* legacy 12-option set */ "larger-yard", "more-square-footage", "restaurants",
  "public-transportation", "quieter", "affordability", "historic-character",
  "highway-access", "not-sure",
]);

const digits = (s: string) => s.replace(/\D/g, "");

/**
 * North American Numbering Plan validation, and E.164 normalisation.
 *
 * Replaces a bare `length === 10` check, which accepted 123-456-7890 and
 * 000-000-0000 as valid phone numbers. Deliberately hand-rolled rather than
 * pulling in libphonenumber-js: that library is ~145KB for one country's rules,
 * on a page whose entire script budget is under 6KB and whose traffic is mobile
 * social. The NANP invariants that actually matter are short:
 *
 *   - 10 digits, or 11 with a leading country code 1
 *   - area code and exchange must not begin with 0 or 1
 *   - N11 codes (411, 611, 911 ...) are services, not subscribers
 *   - 555-01xx is the reserved fictional range
 *
 * Returns E.164 ("+16094963330") so the same person typing "(609) 496-3330" one
 * day and "6094963330" the next is one record, not two. The SAME rules run in
 * the browser for instant feedback — this copy is the one that decides.
 */
function normalizeUsPhone(raw: string): string | null {
  let d = digits(raw);
  if (d.length === 11 && d[0] === "1") d = d.slice(1);
  if (d.length !== 10) return null;

  const area = d.slice(0, 3);
  const exchange = d.slice(3, 6);

  if (area[0] === "0" || area[0] === "1") return null;
  if (exchange[0] === "0" || exchange[0] === "1") return null;
  // N11 service codes in either position.
  if (area[1] === "1" && area[2] === "1") return null;
  if (exchange[1] === "1" && exchange[2] === "1") return null;
  // 555-0100 through 555-0199 are reserved for fiction.
  if (exchange === "555" && d.slice(6, 8) === "01") return null;

  return `+1${d}`;
}


interface Payload {
  budget: string; bedrooms: string; property_type: string;
  current_town: string; current_state: string;
  commute_matters: string; commute_destination: string; commute_frequency: string;
  priorities: string[]; timeline: string;
  rent_or_own: string; needs_to_sell: string;
  reason_for_moving?: string; hoped_difference?: string;
  first_name: string; last_name: string; email: string; phone: string;
  source?: Record<string, string>;
}

// --- display labels --------------------------------------------------------
// The wire values are stable slugs; these are only for the two emails.
// Kept in step with the page's option arrays AND the Netlify allowlists — see
// the note at the top of src/pages/town-matcher.astro. LEGACY entries are
// retained so a lead stored under the old option set still renders a readable
// label in Steven's notification rather than a raw slug.
const LABEL: Record<string, string> = {
  // budget
  "under-350k": "Under $350,000", "350-450k": "$350,000 – $450,000",
  "450-550k": "$450,000 – $550,000", "550-650k": "$550,000 – $650,000",
  "650-750k": "$650,000 – $750,000", "750k-plus": "$750,000+",
  // budget — legacy $50k bands
  "350-400k": "$350,000 – $400,000", "400-450k": "$400,000 – $450,000",
  "450-500k": "$450,000 – $500,000", "500-600k": "$500,000 – $600,000",
  "600-750k": "$600,000 – $750,000",
  // bedrooms
  "2-or-less": "2 or fewer", "3": "3", "4-or-more": "4 or more",
  "5-plus": "5+", // legacy
  // property type
  detached: "Detached single-family", townhouse: "Townhouse", condo: "Condo",
  open: "Open to anything",
  // timeline
  "0-3-months": "Immediately (0–3 months)", "3-6-months": "3–6 months",
  "6-12-months": "6–12 months", "over-a-year": "More than a year",
  researching: "Just researching", // legacy
  // yes/no + tenure + commute cadence
  rent: "Rents", own: "Owns", yes: "Yes", no: "No",
  "5-days": "5 days a week", "3-4-days": "3–4 days a week",
  "1-2-days": "1–2 days a week", rarely: "Rarely",
  // priorities
  "more-space": "More space", "walkable-downtown": "Walkable downtown",
  "easy-commuting": "Easy commuting", "newer-homes": "Newer construction",
  "best-value": "Best value",
  // priorities — legacy 12-option set
  "larger-yard": "Larger yard", "more-square-footage": "More square footage",
  restaurants: "Restaurants and things to do",
  "public-transportation": "Public transportation",
  quieter: "Quieter neighborhood", affordability: "Affordability",
  "historic-character": "Historic character",
  "highway-access": "Close to major highways", "not-sure": "Not sure yet",
};
const label = (v: string) => LABEL[v] ?? v;

const esc = (v: unknown) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// --- agent notification ----------------------------------------------------
function buildNotification(p: Payload, leadId: string) {
  const name = `${toDisplayName(p.first_name)} ${toDisplayName(p.last_name)}`.trim();
  const sells = p.rent_or_own === "own" && p.needs_to_sell === "yes";

  // A "needs to sell" answer turns a buyer lead into a probable listing too, so
  // it goes in the subject rather than being discovered three screens down.
  const subject = sells
    ? `Town Matcher + LISTING LEAD: ${name}, ${label(p.budget)}`
    : `Town Matcher: ${name}, ${label(p.budget)}`;

  const row = (k: string, v: string) =>
    v ? `<tr><td style="padding:5px 14px 5px 0;color:#5D6B80;white-space:nowrap">${esc(k)}</td><td style="padding:5px 0;color:#17202A">${esc(v)}</td></tr>` : "";

  const s = p.source ?? {};
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#F7F8FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;background:#fff;border:1px solid #DDE3EC;border-radius:10px">
    <tr><td style="padding:22px 24px">
      <h1 style="margin:0 0 4px;font-size:18px;color:#17202A">${esc(subject)}</h1>
      ${sells ? `<p style="margin:0 0 14px;padding:8px 11px;background:#FFF6E5;border:1px solid #F0D9A8;border-radius:6px;font-size:13px;color:#7A5A12"><strong>Owns and would need to sell first.</strong> Possible listing opportunity as well as a purchase.</p>` : ""}
      <table role="presentation" style="font-size:14px;border-collapse:collapse;width:100%">
        ${row("Name", name)}
        ${row("Email", p.email)}
        ${row("Phone", p.phone)}
        ${row("Lives now", [p.current_town, p.current_state].filter(Boolean).join(", "))}
      </table>
      <h2 style="margin:18px 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#5D6B80">What they want</h2>
      <table role="presentation" style="font-size:14px;border-collapse:collapse;width:100%">
        ${row("Budget", label(p.budget))}
        ${row("Bedrooms", label(p.bedrooms))}
        ${row("Property type", label(p.property_type))}
        ${row("Timeline", label(p.timeline))}
        ${row("Rent or own", label(p.rent_or_own))}
        ${row("Needs to sell first", p.needs_to_sell ? label(p.needs_to_sell) : "")}
        ${row("Commute matters", label(p.commute_matters))}
        ${row("Commute to", p.commute_destination)}
        ${row("Commute often", p.commute_frequency ? label(p.commute_frequency) : "")}
        ${row("Priorities", p.priorities.map(label).join(", "))}
      </table>
      <h2 style="margin:18px 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#5D6B80">Where they came from</h2>
      <table role="presentation" style="font-size:13px;border-collapse:collapse;width:100%">
        ${row("Landing URL", s.landing_url ?? "")}
        ${row("Referrer", s.referrer ?? "")}
        ${row("utm_source", s.utm_source ?? "")}
        ${row("utm_medium", s.utm_medium ?? "")}
        ${row("utm_campaign", s.utm_campaign ?? "")}
        ${row("utm_content", s.utm_content ?? "")}
        ${row("utm_term", s.utm_term ?? "")}
        ${row("fbclid", s.fbclid ?? "")}
        ${row("Lead ID", leadId)}
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = [
    subject, "",
    sells ? "OWNS AND WOULD NEED TO SELL FIRST. Possible listing opportunity.\n" : "",
    `Name:        ${name}`,
    `Email:       ${p.email}`,
    `Phone:       ${p.phone}`,
    `Lives now:   ${[p.current_town, p.current_state].filter(Boolean).join(", ")}`,
    "",
    `Budget:      ${label(p.budget)}`,
    `Bedrooms:    ${label(p.bedrooms)}`,
    `Type:        ${label(p.property_type)}`,
    `Timeline:    ${label(p.timeline)}`,
    `Rent/own:    ${label(p.rent_or_own)}`,
    p.needs_to_sell ? `Must sell:   ${label(p.needs_to_sell)}` : "",
    `Commute:     ${label(p.commute_matters)}${p.commute_destination ? `, ${p.commute_destination} (${label(p.commute_frequency)})` : ""}`,
    `Priorities:  ${p.priorities.map(label).join(", ")}`,
    "",
    `Source:      ${s.utm_source || "none"} / ${s.utm_campaign || "none"} / ${s.utm_content || "none"}`,
    `Landing:     ${s.landing_url || "none"}`,
    `Lead ID:     ${leadId}`,
  ].filter(Boolean).join("\n");

  return { subject, html, text };
}

// --- visitor confirmation --------------------------------------------------
function buildConfirmation(firstName: string) {
  const greeting = firstName ? `Hi ${firstName},` : "Hi,";
  const paragraphs = [
    "Thanks for reaching out and completing the South Jersey Town Matcher.",
    "I received your information and I'm going to review your budget, housing needs, commute, and the things that matter most to you.",
    "From there, I'll narrow things down to a few South Jersey towns I think make the most sense for what you're looking for and pull some current homes so you can see what your budget actually looks like in those areas.",
    "I'll be in touch with you soon.",
    `If you'd like to get started sooner, feel free to call or text me directly at ${PHONE}.`,
  ];
  const P = (t: string) =>
    `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#17202A;">${esc(t)}</p>`;

  const html = `<!doctype html>
<html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#F7F8FA;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F7F8FA;">
    <tr><td align="center" style="padding:28px 12px;">
      <!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
             style="width:100%;max-width:600px;background:#ffffff;border:1px solid #DDE3EC;border-radius:10px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
        <tr><td style="padding:28px 26px 6px;">
          ${P(greeting)}
          ${paragraphs.map(P).join("")}
        </td></tr>
        <tr><td align="center" style="padding:6px 26px 30px;">
          <div style="font-size:13px;line-height:1.45;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#17202A;">${esc(BROKERAGE_NAME)}</div>
          <div style="font-size:14px;line-height:1.5;color:#17202A;padding:3px 0 0;">${esc(AGENT_NAME)}</div>
          <div style="font-size:14px;line-height:1.5;padding:1px 0 0;">
            <a href="tel:+16094963330" style="color:#1E4A73;text-decoration:none;">${esc(PHONE)}</a>
          </div>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
      <!-- Compliance as LIVE TEXT outside the card: an image-blocked client must
           still show it, and 11:5-6.1 applies either way. -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
        <tr><td align="center" style="padding:16px 12px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:11px;line-height:1.6;color:#5D6B80;">
          ${esc(BROKERAGE_NAME)} &mdash; ${esc(BROKERAGE_DESCRIPTOR)}. NJ Real Estate License #${esc(LICENSE_NUMBER)}.<br />
          Equal Housing Opportunity.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = [
    greeting, "",
    ...paragraphs.flatMap((t) => [t, ""]),
    BROKERAGE_NAME, AGENT_NAME, PHONE, "",
    `${BROKERAGE_NAME} - ${BROKERAGE_DESCRIPTOR}. NJ Real Estate License #${LICENSE_NUMBER}.`,
    "Equal Housing Opportunity.",
  ].join("\n");

  return { subject: "Your South Jersey Town Matcher request", html, text };
}


async function runInNode(p: Payload): Promise<void> {
    const s = p.source ?? {};

    // ---- 1. PERSIST FIRST -------------------------------------------------
    // leads.email is UNIQUE, so a repeat submitter is an update, not a
    // duplicate row. A failure here is fatal to the request by design.
    const row = {
      email: p.email.toLowerCase(),
      name: `${toDisplayName(p.first_name)} ${toDisplayName(p.last_name)}`.trim(),
      phone: p.phone,
      town: p.current_town || null,
      interest_type: "buying",
      submission_type: "town-matcher",
      timeline: p.timeline,
      property_type: p.property_type,
      source_url: s.landing_url || `${siteUrl()}/town-matcher/`,
      utm_source: s.utm_source || null,
      utm_medium: s.utm_medium || null,
      utm_campaign: s.utm_campaign || null,
      utm_content: s.utm_content || null,
      utm_term: s.utm_term || null,
      fbclid: s.fbclid || null,
      town_matcher: {
        budget: p.budget,
        bedrooms: p.bedrooms,
        property_type: p.property_type,
        current_town: p.current_town,
        current_state: p.current_state,
        commute_matters: p.commute_matters,
        commute_destination: p.commute_destination || null,
        commute_frequency: p.commute_frequency || null,
        priorities: p.priorities,
        timeline: p.timeline,
        rent_or_own: p.rent_or_own,
        needs_to_sell: p.needs_to_sell || null,
        first_name_raw: p.first_name,
        last_name_raw: p.last_name,
        // Duplicated into the lead as well as voice_of_customer: if the VOC
        // insert below ever fails, the customer's own words are not lost.
        reason_for_moving: p.reason_for_moving || null,
        hoped_difference: p.hoped_difference || null,
      },
    };

    // Upsert on email: a repeat submitter is an update, not a duplicate row.
    const saved = await rest<{ id: string }[]>("leads?on_conflict=email&select=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(row),
    });
    if (!saved?.[0]?.id) throw new Error("town-matcher: lead NOT stored");
    const leadId = saved[0].id;
    console.log("town-matcher lead stored:", leadId);
    // Weekly series (idempotent, never throws, off unless DRIP_AUTO_ENROLL=true).
    await enrollWeekly(leadId);

    // ---- 2. NOTIFY STEVEN, with retry ------------------------------------
    const n = buildNotification(p, leadId);
    const notifyError = await notifyAgent({ ...n, fromName: "Town Matcher", replyTo: p.email });
    const notified = notifyError === null;
    // Record the outcome either way. A stored-but-unnotified lead must be
    // recoverable, not silent.
    await updateRows(
      "leads",
      `id=eq.${leadId}`,
      notified
        ? { agent_notified_at: new Date().toISOString(), agent_notify_error: null }
        : { agent_notify_error: notifyError },
    ).catch((e) => console.error("town-matcher: could not record notification:", e));

    // ---- 3. CONFIRM TO THE VISITOR ---------------------------------------
    // Own try/catch: the lead is stored and Steven knows. A courtesy email
    // failing must not turn that into a visitor-facing error.
    let confirmationSent = false;
    try {
      const c = buildConfirmation(toDisplayName(p.first_name));
      const messageId = await sendEmail({
        ...c,
        to: p.email,
        audience: "lead",
        fromName: `${AGENT_NAME} | ${BROKERAGE_NAME}`,
        replyTo: agentNotifyEmails()[0],
      });
      confirmationSent = true;
      console.log(`town-matcher confirmation sent (ses ${messageId})`);
      await updateRows("leads", `id=eq.${leadId}`, { confirmation_sent_at: new Date().toISOString() });
    } catch (err) {
      console.error("town-matcher confirmation failed:", err);
    }

    // ---- 4. VOICE OF CUSTOMER (research, strictly secondary) --------------
    // Runs last and swallows its own errors. The lead is stored, Steven has been
    // notified and the visitor has been emailed by this point — losing any of
    // that over a research insert would be the wrong trade every time.
    let vocStored = false;
    try {
      await insertRow("voice_of_customer", {
        lead_id: leadId,
        source: "town-matcher",
        source_detail: s.utm_campaign || s.utm_source || null,
        source_url: s.landing_url || null,
        // VERBATIM. Nothing above or below this line rewrites these strings.
        reason_for_moving: p.reason_for_moving || null,
        hoped_difference: p.hoped_difference || null,
        first_name: p.first_name,
        last_name: p.last_name,
        email: p.email,
        phone: p.phone,
        current_town: p.current_town || null,
        current_state: p.current_state || null,
        budget: p.budget,
        bedrooms: p.bedrooms,
        property_type: p.property_type,
        commute_matters: p.commute_matters,
        commute_destination: p.commute_destination || null,
        commute_frequency: p.commute_frequency || null,
        priorities: p.priorities ?? [],
        timeline: p.timeline,
        rent_or_own: p.rent_or_own,
        needs_to_sell: p.needs_to_sell || null,
        utm_source: s.utm_source || null,
        utm_medium: s.utm_medium || null,
        utm_campaign: s.utm_campaign || null,
        utm_content: s.utm_content || null,
        utm_term: s.utm_term || null,
        fbclid: s.fbclid || null,
        referrer: s.referrer || null,
        landing_url: s.landing_url || null,
      });
      vocStored = true;
      console.log("voice_of_customer row stored for lead", leadId);
    } catch (err) {
      // Logged, never rethrown. The answers also live on the lead's
      // town_matcher JSONB, so the words survive this failing.
      console.error("voice_of_customer insert failed (lead is unaffected):", err);
    }

}

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
  if (!event.body) return json(400, { error: "Missing form data" });

  try {
    const params = new URLSearchParams(event.body);
    const get = (k: string) => (params.get(k) ?? "").trim();

    // Honeypot first — before rate limiting or any downstream call. Returns a
    // success-shaped 200 so bots believe they succeeded and do not retry.
    if (get("bot-field")) return json(200, { success: true });

    if (rateLimited(clientIp(event))) {
      return json(429, { error: "Too many submissions. Please wait a moment and try again." });
    }

    const a = {
      budget: get("budget"),
      bedrooms: get("bedrooms"),
      property_type: get("property_type"),
      current_town: get("current_town"),
      current_state: get("current_state"),
      commute_matters: get("commute_matters"),
      commute_destination: get("commute_destination"),
      commute_frequency: get("commute_frequency"),
      priorities: params.getAll("priorities").map((s) => s.trim()).filter(Boolean),
      timeline: get("timeline"),
      rent_or_own: get("rent_or_own"),
      needs_to_sell: get("needs_to_sell"),
      // Voice of Customer, optional and free-form. Capped for length ONLY —
      // never trimmed of content, re-cased, punctuation-normalised or cleaned
      // up. The exact wording is the research asset.
      reason_for_moving: (params.get("reason_for_moving") ?? "").trim().slice(0, 2000),
      hoped_difference: (params.get("hoped_difference") ?? "").trim().slice(0, 2000),
      first_name: get("first_name"),
      last_name: get("last_name"),
      email: get("email"),
      phone: get("phone"),
    };

    // --- validation --------------------------------------------------------
    const bad = (error: string, field?: string) => json(400, { error, field });

    if (!BUDGETS.has(a.budget)) return bad("Please choose a budget range.", "budget");
    if (!BEDROOMS.has(a.bedrooms)) return bad("Please choose how many bedrooms you need.", "bedrooms");
    if (!PROPERTY_TYPES.has(a.property_type)) return bad("Please choose a property type.", "property_type");

    if (a.current_town.length < 2) return bad("Please tell me the town or city you live in now.", "current_town");
    if (a.current_state.length < 2) return bad("Please tell me your state.", "current_state");

    if (!YES_NO.has(a.commute_matters)) return bad("Please let me know whether commuting matters.", "commute_matters");
    if (a.commute_matters === "yes") {
      if (a.commute_destination.length < 2) {
        return bad("Where do you need to commute to?", "commute_destination");
      }
      if (!COMMUTE_FREQUENCY.has(a.commute_frequency)) {
        return bad("How often would you make that commute?", "commute_frequency");
      }
    } else {
      // Do not carry stale answers from a "yes" the visitor changed their mind about.
      a.commute_destination = "";
      a.commute_frequency = "";
    }

    a.priorities = a.priorities.filter((p) => PRIORITIES.has(p));
    if (!a.priorities.length) return bad("Please choose at least one thing that matters to you.", "priorities");

    if (!TIMELINES.has(a.timeline)) return bad("Please choose a timeline.", "timeline");
    if (!RENT_OWN.has(a.rent_or_own)) return bad("Please let me know if you rent or own.", "rent_or_own");
    if (a.rent_or_own === "own") {
      if (!YES_NO.has(a.needs_to_sell)) {
        return bad("Would you need to sell before buying?", "needs_to_sell");
      }
    } else {
      a.needs_to_sell = "";
    }

    if (a.first_name.length < 1) return bad("Please enter your first name.", "first_name");
    if (a.last_name.length < 1) return bad("Please enter your last name.", "last_name");

    if (get("consent") !== "1") {
      return bad("Please agree to be contacted so I can send you your matches.");
    }

    const e164 = normalizeUsPhone(a.phone);
    if (!e164) {
      return bad("Please enter a valid U.S. phone number.", "phone");
    }
    // Store the normalised form; the visitor still sees whatever they typed.
    a.phone = e164;

    // Shared checker: syntax, typo suggestion, disposable domains, MX.
    // Fails open on DNS trouble by design.
    const emailCheck = await checkEmail(a.email, {
      allowOverride: get("email-confirmed") === "1",
    });
    if (!emailCheck.ok) {
      return json(400, {
        error: emailCheck.message,
        field: "email",
        code: emailCheck.code,
        suggestion: emailCheck.suggestion,
      });
    }
    a.email = emailCheck.normalized;

    if (!supabaseConfigured()) {
      console.error("town-matcher: Supabase not configured, cannot store lead");
      return json(502, { error: FAILED });
    }

    const payload: Payload = {
      ...a,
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
        await runInNode(payload);
        return json(200, { success: true });
      } catch (err) {
        // The lead was NOT stored. Never report success.
        console.error("town-matcher failed:", err);
        return json(502, { error: FAILED });
      }
    }

    // Rollback path: the edge function stores, notifies and confirms.
    const res = await fetch(`${process.env.SUPABASE_URL}/functions/v1/send-town-matcher`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`town-matcher: send-town-matcher returned ${res.status}`, detail.slice(0, 300));
      return json(502, { error: FAILED });
    }
    return json(200, { success: true });
  } catch (err) {
    console.error("town-matcher handler failed:", err);
    return json(500, { error: FAILED });
  }
};
