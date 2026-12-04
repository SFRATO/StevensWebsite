/**
 * Unsubscribe (/.netlify/functions/unsubscribe and /unsubscribe).
 *
 * Every email ever sent links here, including emails already in inboxes, so
 * this path must keep working and must accept the old unsigned tokens
 * (verifyToken allowLegacy). CAN-SPAM requires a working link.
 *
 * This used to proxy to the Supabase `unsubscribe` edge function. It now does
 * the same two writes itself (lead -> unsubscribed, pending drip emails ->
 * cancelled; see _shared/lifecycle.ts), so unsubscribing no longer depends on a
 * second platform being up.
 */
import type { Handler, HandlerEvent } from "@netlify/functions";
import { verifyToken } from "./_shared/tokens";
import { rest } from "./_shared/supabase";
import { suppressLead } from "./_shared/lifecycle";
import {
  AGENT_NAME,
  BROKERAGE_DESCRIPTOR,
  BROKERAGE_NAME,
  BROKERAGE_URL,
  EMAIL,
  LICENSE_TYPE,
} from "../../src/data/contact";

const SITE_URL = (process.env.URL || "https://stevenfrato.com").replace(/\/$/, "");

const INVALID = "That unsubscribe link is incomplete or has been changed. Please use the link from the email again.";

function page(title: string, message: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>${title} | ${AGENT_NAME}</title>
<style>
  body { margin: 0; padding: 24px; background: #F4F6FA; color: #0B1F3A;
         font: 16px/1.6 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 520px; margin: 10vh auto 0; background: #FFFFFF; border: 1px solid #D9DEE7; padding: 32px; }
  .brokerage { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; }
  .brokerage a { color: #0B1F3A; text-decoration: none; }
  .agent { margin: 4px 0 24px; font-size: 14px; color: #465063; }
  h1 { margin: 0 0 12px; font-size: 22px; text-transform: uppercase; }
  p { margin: 0 0 16px; color: #465063; }
  .button { display: inline-block; background: #1F5FD6; color: #FFFFFF; padding: 12px 24px;
            border-radius: 4px; text-decoration: none; font-weight: 600; }
  .fine { margin: 24px 0 0; font-size: 13px; color: #5B6676; }
  .fine a { color: #1F5FD6; }
</style>
</head>
<body>
<main>
  <p class="brokerage"><a href="${BROKERAGE_URL}">${BROKERAGE_NAME}</a></p>
  <p class="agent">${AGENT_NAME}, Real Estate ${LICENSE_TYPE} &middot; ${BROKERAGE_NAME}, ${BROKERAGE_DESCRIPTOR}</p>
  <h1>${title}</h1>
  <p>${message}</p>
  <a class="button" href="${SITE_URL}/">Go to the website</a>
  <p class="fine">Questions? Email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
</main>
</body>
</html>`;
}

const respond = (statusCode: number, title: string, message: string) => ({
  statusCode,
  headers: {
    "Content-Type": "text/html; charset=utf-8",
    // Never let a CDN or an inbox proxy cache an unsubscribe result.
    "Cache-Control": "no-store",
  },
  body: page(title, message),
});

const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== "GET" && event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method not allowed" };
  }

  const leadId = verifyToken("unsubscribe", event.queryStringParameters?.token ?? "", true);
  if (!leadId) return respond(400, "Link not recognised", INVALID);

  try {
    const [lead] = await rest<{ id: string; status: string }[]>(`leads?select=id,status&id=eq.${leadId}`);
    if (!lead) {
      return respond(404, "Already removed", "We couldn't find this address on our list. It may already have been removed.");
    }
    if (lead.status === "unsubscribed") {
      return respond(200, "You're unsubscribed", "You were already unsubscribed. You won't receive any more emails from us.");
    }
    await suppressLead(leadId, "unsubscribed", "Cancelled - user unsubscribed");
    console.log(`Lead ${leadId} unsubscribed`);
    return respond(
      200,
      "You're unsubscribed",
      "You won't receive any more marketing emails from us. If you'd like to hear from us again, just visit the website or get in touch.",
    );
  } catch (err) {
    console.error(`Unsubscribe failed for lead ${leadId}:`, err);
    return respond(
      500,
      "We couldn't finish that",
      `Something went wrong on our side. Please try the link again, or email <a href="mailto:${EMAIL}">${EMAIL}</a> and we'll remove you by hand.`,
    );
  }
};

export { handler };
