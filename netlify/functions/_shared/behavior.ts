/**
 * Behaviour-triggered follow-ups (Node). Port of
 * supabase/functions/send-behavior-triggers; run by process-behavior-triggers
 * when BEHAVIOR_IN_NODE=1.
 *
 * Rules live in `behavior_triggers` (migration 003). One trigger per lead per
 * run, highest value first. Four suppression rules, all checked before a send:
 *   1. lead.status must be 'active';
 *   2. at most one behaviour email TO THE LEAD per day. (The edge function
 *      allowed one per week, and counted alerts to Steven towards it. Steven
 *      asked for that limit to go, Dec 2026. The daily cap stays because runs
 *      are now hourly; daily was the edge function's effective rate.)
 *   3. never on a day the drip already has something queued or sent;
 *   4. per-trigger, per-subject cooldown (behavior_triggers.cooldown_days).
 * Rules 2 and 3 protect the lead's inbox and do not hold back alerts to Steven.
 * A suppressed rule falls through to the next one (see evaluate).
 *
 * Differences from the edge function:
 *   - Data is loaded in a handful of queries for all candidate leads instead of
 *     four per lead, so a run fits Netlify's 30 s limit. The edge function also
 *     read at most 1,000 activity rows (the PostgREST default) and capped the
 *     candidates at 200 BEFORE dropping inactive leads; both limits are gone.
 *   - Rule 3 also counts drip emails already opened or clicked today.
 *   - dormant_return works (see evaluate). In the edge function it could
 *     never fire.
 *   - Figures come from the bundled zipcodes.json, like the drip.
 *   - Emails are the React templates in src/emails/templates/behavior.tsx.
 *   - The home-value link goes to the town's market page
 *     (/market/[county]/[town]/, which carries the home-value figures; the old
 *     /home-value/[town]/ pages 301 there), and falls back to the /home-value/
 *     hub for a town the site has no page for, instead of a 404.
 */
import { createElement } from "react";
import { render } from "@react-email/components";
import { DormantReturnEmail, ToolFollowupEmail, TownRepeatEmail, type MarketSnapshot } from "../../../src/emails/templates/behavior";
import { getAllTowns, getTownSlug } from "../../../src/data/town-mappings";
import { createToken } from "./tokens";
import { formatCurrency, getZipFigures } from "./market";
import { insertRow, rest } from "./supabase";
import { sendEmail } from "./email/send";
import { agentNotifyEmails } from "./intake/common";

const SITE_URL = (process.env.URL || "https://stevenfrato.com").replace(/\/$/, "");

// Tuning (unchanged from the edge function)
const TOWN_REPEAT_MIN_VIEWS = 3;
const TOWN_REPEAT_WINDOW_DAYS = 14;
const HIGH_INTENT_MIN_VIEWS = 5;
const HIGH_INTENT_WINDOW_HOURS = 48;
const DORMANT_DAYS = 30;
/** A dormant lead's return must have started within this many days to count. */
const RETURN_WINDOW_DAYS = 7;
const LOOKBACK_DAYS = 30;
const PAGE = 1000;
const ID_CHUNK = 100;
const DAY = 24 * 60 * 60 * 1000;

export interface TriggerRule {
  slug: string;
  template_id: string;
  subject_template: string;
  cooldown_days: number;
  notify_agent_only: boolean;
}

export interface Lead {
  id: string;
  email: string;
  name: string | null;
  status: string;
  town: string | null;
  zipcode: string | null;
  lead_temperature: string | null;
}

export interface Activity {
  lead_id: string;
  event_type: string;
  path: string;
  town: string | null;
  zipcode: string | null;
  occurred_at: string;
}

export interface Match {
  rule: TriggerRule;
  lead: Lead;
  subjectKey: string;
  town: string | null;
  zipcode: string | null;
  vars: Record<string, string>;
}

export function toolNameFromPath(path: string): string {
  const names: Record<string, string> = {
    "proceeds-calculator": "net proceeds",
    "home-value-estimator": "home value estimate",
    "should-i-sell-now": "timing analysis",
    "affordability-calculator": "affordability estimate",
  };
  return names[path.split("/").filter(Boolean).pop() ?? ""] ?? "calculator";
}

const fill = (template: string, vars: Record<string, string>) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? "");

/**
 * The single highest-value match for one lead, or null. `activities` is the
 * lookback window, newest first. `previousVisitAt` is the lead's latest
 * activity BEFORE the window (null if none or not looked up); only
 * dormant_return uses it. `allowed` rejects a match that is suppressed (cooling
 * down, or the lead already had one today); evaluation then falls through to
 * the next rule. The edge function stopped at the first match, so a lead whose
 * alert to Steven was cooling down could never get a follow-up of their own.
 */
export function evaluate(
  lead: Lead,
  activities: Activity[],
  rules: Map<string, TriggerRule>,
  now = Date.now(),
  previousVisitAt: string | null = null,
  allowed: (m: Match) => boolean = () => true,
): Match | null {
  if (activities.length === 0) return null;
  const name = lead.name ?? "";
  const base = { lead, town: lead.town, zipcode: lead.zipcode };

  // 1. high_intent_return: agent alert, highest value.
  const highIntent = rules.get("high_intent_return");
  if (highIntent) {
    const cutoff = now - HIGH_INTENT_WINDOW_HOURS * 60 * 60 * 1000;
    const recent = activities.filter((a) => new Date(a.occurred_at).getTime() >= cutoff);
    if (recent.length >= HIGH_INTENT_MIN_VIEWS || recent.some((a) => a.path.startsWith("/home-value/"))) {
      const town = recent.find((a) => a.town)?.town ?? lead.town;
      const m: Match = {
        ...base,
        rule: highIntent,
        subjectKey: "",
        town,
        zipcode: recent.find((a) => a.zipcode)?.zipcode ?? lead.zipcode,
        vars: { name, town: town ?? "their area" },
      };
      if (allowed(m)) return m;
    }
  }

  // 2. tool_completed: they did real work; offer the real numbers.
  const tool = rules.get("tool_completed");
  if (tool) {
    const use = activities.find((a) => a.event_type === "tool_use");
    if (use) {
      const m: Match = {
        ...base,
        rule: tool,
        subjectKey: use.path,
        town: use.town ?? lead.town,
        zipcode: use.zipcode ?? lead.zipcode,
        vars: { name, tool_name: toolNameFromPath(use.path), town: use.town ?? lead.town ?? "your area" },
      };
      if (allowed(m)) return m;
    }
  }

  // 3. town_repeat: same town three or more times in the last fortnight.
  const townRule = rules.get("town_repeat");
  if (townRule) {
    const cutoff = now - TOWN_REPEAT_WINDOW_DAYS * DAY;
    const counts = new Map<string, { count: number; zipcode: string | null }>();
    for (const a of activities) {
      if (!a.town || a.event_type !== "page_view" || new Date(a.occurred_at).getTime() < cutoff) continue;
      const entry = counts.get(a.town) ?? { count: 0, zipcode: a.zipcode };
      entry.count += 1;
      entry.zipcode = entry.zipcode ?? a.zipcode;
      counts.set(a.town, entry);
    }
    let best: { town: string; count: number; zipcode: string | null } | null = null;
    for (const [town, entry] of counts) {
      if (entry.count >= TOWN_REPEAT_MIN_VIEWS && (!best || entry.count > best.count)) best = { town, ...entry };
    }
    if (best) {
      const m: Match = {
        ...base,
        rule: townRule,
        subjectKey: best.town,
        town: best.town,
        zipcode: best.zipcode ?? lead.zipcode,
        vars: { name, town: best.town },
      };
      if (allowed(m)) return m;
    }
  }

  // 4. dormant_return: back after 30+ days away.
  //
  // The edge function compared the two most recent events, both inside the
  // 30-day lookback, so the gap could never reach 30 days, and a returning
  // visitor's second page view in the same visit reset it anyway. The gap that
  // matters is between the START of the current return and the visit before
  // it. With no activity in between, the return starts at the oldest event in
  // the window, and the visit before it is older than the window.
  const dormant = rules.get("dormant_return");
  if (dormant && previousVisitAt) {
    const returnedAt = activities[activities.length - 1];
    const returned = new Date(returnedAt.occurred_at).getTime();
    if (now - returned <= RETURN_WINDOW_DAYS * DAY && returned - new Date(previousVisitAt).getTime() >= DORMANT_DAYS * DAY) {
      const town = activities.find((a) => a.town)?.town ?? lead.town;
      const m: Match = {
        ...base,
        rule: dormant,
        // One email per return, however the town changes during it.
        subjectKey: `return:${returnedAt.occurred_at.slice(0, 10)}`,
        town,
        zipcode: activities.find((a) => a.zipcode)?.zipcode ?? lead.zipcode,
        vars: { name, town: town ?? "your area" },
      };
      if (allowed(m)) return m;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

export interface Rendered {
  subject: string;
  html: string;
  text: string;
}

function snapshot(zipcode: string | null): MarketSnapshot | undefined {
  const z = getZipFigures(zipcode);
  if (!z) return undefined;
  // Same guard as the site: a YoY outside [-100, 300] is a data artefact.
  const yoy = z.medianSalePriceYoy;
  return {
    medianPrice: formatCurrency(z.medianSalePrice),
    priceChange: yoy == null || yoy < -100 || yoy > 300 ? undefined : `${yoy > 0 ? "+" : ""}${yoy.toFixed(1)}%`,
    daysOnMarket: z.medianDom == null ? undefined : String(Math.round(z.medianDom)),
    inventory: z.inventory ?? undefined,
  };
}

// Town name (lowercased) -> market page path. First county wins, as on the site.
const townPaths = new Map<string, string>();
for (const t of getAllTowns()) {
  const key = t.name.toLowerCase();
  if (!townPaths.has(key)) townPaths.set(key, `/market/${t.county.toLowerCase().replace(/\s+/g, "-")}/${getTownSlug(t.name)}/`);
}
export const homeValueUrl = (town: string | null) => {
  const path = town ? townPaths.get(town.toLowerCase()) : undefined;
  return path ? `${SITE_URL}${path}` : `${SITE_URL}/home-value/`;
};

export async function renderLeadEmail(match: Match, unsubscribeUrl: string): Promise<Rendered | null> {
  const props = {
    name: match.lead.name?.trim() || "there",
    town: match.town ?? undefined,
    market: snapshot(match.zipcode),
    unsubscribeUrl,
  };
  let element;
  switch (match.rule.template_id) {
    case "behavior-town-repeat":
      element = createElement(TownRepeatEmail, { ...props, ctaUrl: homeValueUrl(match.town) });
      break;
    case "behavior-tool-followup":
      element = createElement(ToolFollowupEmail, {
        ...props,
        toolName: match.vars.tool_name ?? "calculator",
        contactUrl: `${SITE_URL}/contact/`,
      });
      break;
    case "behavior-dormant-return":
      element = createElement(DormantReturnEmail, props);
      break;
    default:
      return null;
  }
  const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
  return { subject: fill(match.rule.subject_template, match.vars), html, text };
}

const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Internal alert to Steven. Not advertising, so no disclosure or unsubscribe. */
export function renderAgentAlert(match: Match, activities: Activity[]): Rendered {
  const recent = activities.slice(0, 12);
  const when = (iso: string) => new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York" });
  const name = match.lead.name ?? "(no name)";
  return {
    subject: fill(match.rule.subject_template, match.vars),
    html: `<div style="font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#0B1F3A;">
      <h2 style="font-size:18px;margin:0 0 12px;">High-intent activity</h2>
      <p><strong>${escapeHtml(name)}</strong> &lt;${escapeHtml(match.lead.email)}&gt;</p>
      <p>Area: ${escapeHtml(match.town ?? "unknown")} ${escapeHtml(match.lead.zipcode ?? "")}<br>
         Temperature: ${escapeHtml(match.lead.lead_temperature ?? "unknown")}</p>
      <p><strong>Recent activity:</strong></p>
      <ul>${recent.map((a) => `<li>${escapeHtml(a.path)} (${when(a.occurred_at)})</li>`).join("")}</ul>
      <p><a href="mailto:${encodeURIComponent(match.lead.email)}" style="color:#1F5FD6;">Reply to this lead</a></p>
    </div>`,
    text: `High-intent activity\n\n${name} <${match.lead.email}>\nArea: ${match.town ?? "unknown"}\nTemperature: ${
      match.lead.lead_temperature ?? "unknown"
    }\n\nRecent:\n${recent.map((a) => `- ${a.path} (${when(a.occurred_at)})`).join("\n")}`,
  };
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const chunks = <T,>(xs: T[], n: number) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

/** Every row, newest first, across PostgREST's page limit. */
async function allActivity(since: string): Promise<Activity[]> {
  const out: Activity[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const page = await rest<Activity[]>(
      `lead_activity?select=lead_id,event_type,path,town,zipcode,occurred_at` +
        `&occurred_at=gte.${encodeURIComponent(since)}&order=occurred_at.desc,id.desc&limit=${PAGE}&offset=${offset}`,
    );
    out.push(...page);
    if (page.length < PAGE) return out;
  }
}

/** GET a filtered table for many lead ids, in URL-safe chunks. */
async function forLeads<T>(table: string, select: string, ids: string[], extra = ""): Promise<T[]> {
  const out: T[] = [];
  for (const part of chunks(ids, ID_CHUNK)) {
    out.push(...(await rest<T[]>(`${table}?select=${select}&lead_id=in.(${part.join(",")})${extra}`)));
  }
  return out;
}

export interface RunStats {
  leads_considered: number;
  matched: number;
  sent: number;
  suppressed: number;
  failed: number;
  deferred: number;
  errors: string[];
}

/** One run. Stops starting new sends once `deadline` is near; the rest go next run. */
export async function runBehaviorTriggers(deadline: number): Promise<RunStats & { message?: string }> {
  const stats: RunStats = { leads_considered: 0, matched: 0, sent: 0, suppressed: 0, failed: 0, deferred: 0, errors: [] };
  const rateMs = Number(process.env.SES_RATE_LIMIT_MS ?? 1100);

  const ruleRows = await rest<TriggerRule[]>(
    "behavior_triggers?select=slug,template_id,subject_template,cooldown_days,notify_agent_only&is_active=eq.true",
  );
  const rules = new Map(ruleRows.map((r) => [r.slug, r]));
  if (!rules.size) return { ...stats, message: "No active triggers" };

  const activity = await allActivity(daysAgo(LOOKBACK_DAYS));
  const byLead = new Map<string, Activity[]>();
  for (const a of activity) (byLead.get(a.lead_id) ?? byLead.set(a.lead_id, []).get(a.lead_id)!).push(a);
  if (!byLead.size) return { ...stats, message: "No recent activity" };

  // Rule 1: only active leads are ever considered.
  const leads: Lead[] = [];
  for (const part of chunks([...byLead.keys()], ID_CHUNK)) {
    leads.push(
      ...(await rest<Lead[]>(
        `leads?select=id,email,name,status,town,zipcode,lead_temperature&status=eq.active&id=in.(${part.join(",")})`,
      )),
    );
  }
  const ids = leads.map((l) => l.id);

  const longestCooldown = Math.max(1, ...ruleRows.map((r) => r.cooldown_days));
  const sends = await forLeads<{ lead_id: string; trigger_slug: string; subject_key: string; sent_at: string }>(
    "behavior_sends",
    "lead_id,trigger_slug,subject_key,sent_at",
    ids,
    `&sent_at=gte.${encodeURIComponent(daysAgo(longestCooldown))}`,
  );
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  const agentOnly = new Set(ruleRows.filter((r) => r.notify_agent_only).map((r) => r.slug));

  // dormant_return needs the visit before the window, for leads whose window
  // activity all falls inside the return window (anyone else has visited in
  // the last 30 days, so is not returning from a 30-day absence).
  const windowStart = daysAgo(LOOKBACK_DAYS);
  const previousVisit = new Map<string, string>();
  if (rules.has("dormant_return")) {
    const returning = leads.filter((l) => {
      const acts = byLead.get(l.id)!;
      return acts[acts.length - 1].occurred_at >= daysAgo(RETURN_WINDOW_DAYS);
    });
    for (const part of chunks(returning, 10)) {
      await Promise.all(
        part.map(async (l) => {
          const [prev] = await rest<{ occurred_at: string }[]>(
            `lead_activity?select=occurred_at&lead_id=eq.${l.id}&occurred_at=lt.${encodeURIComponent(windowStart)}` +
              `&order=occurred_at.desc&limit=1`,
          );
          if (prev) previousVisit.set(l.id, prev.occurred_at);
        }),
      );
    }
  }
  const dripToday = new Set(
    (
      await forLeads<{ lead_id: string }>(
        "scheduled_emails",
        "lead_id",
        ids,
        `&scheduled_for=gte.${encodeURIComponent(todayStart.toISOString())}` +
          `&status=in.(pending,sending,sent,delivered,opened,clicked)`,
      )
    ).map((r) => r.lead_id),
  );

  for (const lead of leads) {
    stats.leads_considered++;
    const leadSends = sends.filter((s) => s.lead_id === lead.id);

    // Rule 2: at most one behaviour email to the lead per day. Rule 3: never
    // on a day the drip has mail for them. Both protect the lead's inbox, so
    // neither holds back an alert to Steven. Rule 4: per-trigger, per-subject
    // cooldown, for alerts too.
    const leadMailedToday = leadSends.some((s) => !agentOnly.has(s.trigger_slug) && s.sent_at >= todayStart.toISOString());
    const allowed = (m: Match) => {
      if (!m.rule.notify_agent_only && (leadMailedToday || dripToday.has(lead.id))) return false;
      const since = daysAgo(m.rule.cooldown_days);
      return !leadSends.some((s) => s.trigger_slug === m.rule.slug && s.subject_key === m.subjectKey && s.sent_at >= since);
    };
    const activities = byLead.get(lead.id) ?? [];
    const match = evaluate(lead, activities, rules, Date.now(), previousVisit.get(lead.id) ?? null, allowed);
    if (!match) {
      // Report whether something would have fired but for a suppression rule.
      if (evaluate(lead, activities, rules, Date.now(), previousVisit.get(lead.id) ?? null)) stats.suppressed++;
      continue;
    }

    // A send plus the rate-limit pause; leave the rest for the next run.
    if (Date.now() > deadline - 3_000 - rateMs) {
      stats.deferred++;
      continue;
    }
    stats.matched++;

    try {
      let messageId: string;
      if (match.rule.notify_agent_only) {
        const alert = renderAgentAlert(match, activities);
        messageId = await sendEmail({ ...alert, to: agentNotifyEmails(), audience: "agent", replyTo: lead.email });
      } else {
        const unsubscribeUrl = `${SITE_URL}/.netlify/functions/unsubscribe?token=${createToken("unsubscribe", lead.id)}`;
        const email = await renderLeadEmail(match, unsubscribeUrl);
        if (!email) {
          console.error(`No template for '${match.rule.template_id}'; skipping.`);
          continue;
        }
        messageId = await sendEmail({ ...email, to: lead.email, audience: "lead" });
      }
      stats.sent++;
      // Written after the send, so a failed write can mean one repeat email
      // next run, never a lost one. Logged loudly so it is noticed.
      await insertRow("behavior_sends", {
        lead_id: lead.id,
        trigger_slug: match.rule.slug,
        subject_key: match.subjectKey,
        ses_message_id: messageId,
      }).catch((err) => console.error(`ALERT: behaviour email ${messageId} sent but not recorded for lead ${lead.id}:`, err));
      await sleep(rateMs);
    } catch (err) {
      stats.failed++;
      const message = err instanceof Error ? err.message : String(err);
      stats.errors.push(`${lead.id}: ${message}`);
      console.error(`Behaviour trigger failed for lead ${lead.id}:`, err);
    }
  }
  return stats;
}
