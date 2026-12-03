/**
 * N.J.A.C. 11:5-6.1 disclosure for LEGACY hand-written email HTML (Node twin of
 * supabase/functions/_shared/compliance.ts; the two must produce identical
 * output, which the parity test checks).
 *
 * Only for emails still built as hand-written HTML strings (today: the market
 * report welcome email in intake/form-submission.ts). React Email templates get
 * the disclosure from Header and Footer and need none of this. Delete this file
 * once the welcome email moves to src/emails/templates/1-welcome-report.tsx.
 *
 * Original notes follow.
 *
 * N.J.A.C. 11:5-6.1 disclosure for outgoing email (Deno edge functions).
 *
 * Every advertisement, "including E-mail", must name the salesperson AND the
 * broker's registered business name followed by "Licensed Real Estate Broker".
 * The hand-written drip and behaviour templates carried neither, so instead of
 * patching 28 footers this is applied once, at the point of sending:
 *
 *   withDisclosure(email)   rewrites the legacy "Steven Frato" <h1> header so
 *                           the brokerage leads and is larger ((b)1), inserts
 *                           the disclosure block before </body>, and appends it
 *                           to the plain-text part
 *   assertDisclosed(email)  throws if either part still lacks it; call it
 *                           immediately before handing the message to SES
 *
 * The Node sender (netlify/functions/_shared/email/) does the same in its
 * layout. This file goes when the last Deno sender is retired.
 */
import {
  AGENT_NAME,
  BROKERAGE_DESCRIPTOR,
  BROKERAGE_NAME,
  BROKERAGE_URL,
  LICENSE_LINE,
  MAILING_ADDRESS,
  PHONE,
  PHONE_LABEL,
} from "../../../../src/data/contact";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

const MARKER = "data-disclosure";

// (b)1: the brokerage is set larger and heavier than the salesperson's name.
const HTML_BLOCK = `
<div ${MARKER} style="max-width:600px;margin:0 auto;padding:16px 20px;font-family:Arial,Helvetica,sans-serif;color:#465063;text-align:center;">
  <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#0B1F3A;"><a href="${BROKERAGE_URL}" style="color:#0B1F3A;text-decoration:none;">${BROKERAGE_NAME}</a> &middot; ${BROKERAGE_DESCRIPTOR}</p>
  <p style="margin:0 0 4px;font-size:12px;">${AGENT_NAME}, NJ Licensed Real Estate Salesperson &middot; ${PHONE_LABEL} ${PHONE}</p>
  ${MAILING_ADDRESS ? `<p style="margin:0 0 4px;font-size:12px;">${MAILING_ADDRESS}</p>` : ""}
</div>`;

const TEXT_BLOCK = [
  `${BROKERAGE_NAME}, ${BROKERAGE_DESCRIPTOR}`,
  `${AGENT_NAME}, NJ Licensed Real Estate Salesperson. ${PHONE_LABEL}: ${PHONE}`,
  LICENSE_LINE,
  ...(MAILING_ADDRESS ? [MAILING_ADDRESS] : []),
].join("\n");

// The hand-written templates open with Steven's name as an <h1> and a small
// "NJ Real Estate" tagline, which makes the salesperson the most prominent name.
const LEGACY_HEADER =
  /<h1([^>]*)>\s*Steven Frato\s*<\/h1>(\s*<p[^>]*>\s*NJ Real Estate\s*<\/p>)?/i;
const BROKERAGE_FIRST_HEADER =
  `<h1 style="margin:0;font-size:24px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#0B1F3A;">` +
  `<a href="${BROKERAGE_URL}" style="color:#0B1F3A;text-decoration:none;">${BROKERAGE_NAME}</a></h1>` +
  `<p style="margin:6px 0 0;font-size:15px;font-weight:600;color:#465063;">${AGENT_NAME}, Real Estate Salesperson</p>`;

export function withDisclosure(email: RenderedEmail): RenderedEmail {
  let html = email.html.replace(LEGACY_HEADER, BROKERAGE_FIRST_HEADER);
  if (!html.includes(MARKER)) {
    html = /<\/body>/i.test(html)
      ? html.replace(/<\/body>/i, `${HTML_BLOCK}\n</body>`)
      : `${html}${HTML_BLOCK}`;
  }
  const text = email.text.toLowerCase().includes(BROKERAGE_NAME.toLowerCase())
    ? email.text
    : `${email.text.trimEnd()}\n\n${TEXT_BLOCK}\n`;
  return { ...email, html, text };
}

export function assertDisclosed(email: RenderedEmail): void {
  for (const [part, body] of [["html", email.html], ["text", email.text]] as const) {
    const b = body.toLowerCase();
    if (![BROKERAGE_NAME, BROKERAGE_DESCRIPTOR, AGENT_NAME].every((r) => b.includes(r.toLowerCase()))) {
      throw new Error(`Refusing to send: ${part} part lacks the N.J.A.C. 11:5-6.1 disclosure`);
    }
  }
  // (b)1: the salesperson's name must not be the headline.
  if (/<h1[^>]*>\s*Steven Frato\s*<\/h1>/i.test(email.html)) {
    throw new Error("Refusing to send: Steven's name is the headline; the brokerage must be more prominent");
  }
}
