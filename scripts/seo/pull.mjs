#!/usr/bin/env node
// SEO audit pull for www.stevenfrato.com: Google Search Console + Bing Webmaster.
//
//   npm run seo:pull                 # writes data/seo/snapshots/<today>/
//   npm run seo:pull -- --no-inspect # skip the URL Inspection calls
//
// Credentials live OUTSIDE the repo and are never written to the snapshot:
//   ~/.config/stevenfrato/gsc-service-account.json  (chmod 600; GSC_KEY_FILE overrides)
//   ~/.config/stevenfrato/bing.env                  (BING_WEBMASTER_API_KEY=...; BING_ENV_FILE overrides)
// No dependencies: node:crypto signs the Google JWT, fetch does the rest.
// See docs/seo/README.md.

import { createSign } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const CONF = join(homedir(), ".config/stevenfrato");
const GSC_KEY_FILE = process.env.GSC_KEY_FILE ?? join(CONF, "gsc-service-account.json");
const BING_ENV_FILE = process.env.BING_ENV_FILE ?? join(CONF, "bing.env");
const GSC_SITE = process.env.GSC_SITE ?? "sc-domain:stevenfrato.com";
const BING_SITE = process.env.BING_SITE ?? "https://stevenfrato.com/"; // Bing registered the bare host
const ORIGIN = "https://www.stevenfrato.com";
const DAYS = 90;
const NO_INSPECT = process.argv.includes("--no-inspect");

const today = new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD
const OUT = join(ROOT, "data/seo/snapshots", today);
mkdirSync(OUT, { recursive: true });

const log = (...a) => console.log(...a);
const errors = []; // non-fatal problems, listed in summary.md
const write = (name, data) => {
  const file = join(OUT, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n");
};

function readPrivate(file) {
  const mode = statSync(file).mode & 0o777;
  if (mode & 0o077) throw new Error(`Refusing to use ${file}: permissions are ${mode.toString(8)}, expected 600.`);
  return readFileSync(file, "utf8");
}

// ---------------------------------------------------------------- Google

const gKey = JSON.parse(readPrivate(GSC_KEY_FILE));
const b64url = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");

async function googleToken() {
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64url({ alg: "RS256", typ: "JWT" })}.${b64url({
    iss: gKey.client_email,
    scope: "https://www.googleapis.com/auth/webmasters.readonly",
    aud: gKey.token_uri,
    iat: now,
    exp: now + 3600,
  })}`;
  const sig = createSign("RSA-SHA256").update(unsigned).sign(gKey.private_key, "base64url");
  const res = await fetch(gKey.token_uri, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${sig}` }),
  });
  if (!res.ok) throw new Error(`Google token request failed: ${res.status}`);
  return (await res.json()).access_token;
}

const gToken = await googleToken();
async function gApi(url, body) {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${gToken}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${res.status} ${text.slice(0, 300)}`);
  return JSON.parse(text);
}
const WM = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC_SITE)}`;

/** searchAnalytics.query with paging; returns rows flattened to objects. */
async function sa(range, dimensions, type = "web", extra = {}) {
  const rows = [];
  for (let startRow = 0; ; startRow += 25000) {
    const r = await gApi(`${WM}/searchAnalytics/query`, {
      ...range, dimensions, type, rowLimit: 25000, startRow, dataState: "final", ...extra,
    });
    for (const row of r.rows ?? []) {
      const o = {};
      dimensions.forEach((d, i) => (o[d] = row.keys[i]));
      rows.push({ ...o, clicks: row.clicks, impressions: row.impressions, ctr: round(row.ctr, 4), position: round(row.position, 2) });
    }
    if ((r.rows?.length ?? 0) < 25000) break;
  }
  return rows;
}

const round = (n, d = 2) => (n == null ? n : Math.round(n * 10 ** d) / 10 ** d);
const ymd = (d) => d.toISOString().slice(0, 10);
const shift = (d, days) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + days); return x; };
const end = shift(new Date(`${today}T00:00:00Z`), -3); // "final" data lags ~2-3 days
const cur = { startDate: ymd(shift(end, -(DAYS - 1))), endDate: ymd(end) };
const prev = { startDate: ymd(shift(end, -(2 * DAYS - 1))), endDate: ymd(shift(end, -DAYS)) };

log(`GSC ${GSC_SITE}: current ${cur.startDate}..${cur.endDate}, prior ${prev.startDate}..${prev.endDate}`);

const gsc = { current: {}, prior: {}, totals: {} };
const WEB_DIMS = { query: ["query"], page: ["page"], query_page: ["query", "page"], device: ["device"], country: ["country"], date: ["date"], search_appearance: ["searchAppearance"] };

for (const [period, range] of [["current", cur], ["prior", prev]]) {
  for (const [name, dims] of Object.entries(WEB_DIMS)) {
    try {
      const rows = await sa(range, dims);
      gsc[period][name] = rows;
      write(`gsc/web/${period}/${name}.json`, { site: GSC_SITE, type: "web", ...range, dimensions: dims, rows });
    } catch (e) {
      errors.push(`GSC web ${period} ${name}: ${e.message}`);
    }
  }
  try {
    gsc.totals[period] = (await sa(range, []))[0] ?? null;
  } catch (e) {
    errors.push(`GSC totals ${period}: ${e.message}`);
  }
}

// Other search types (Discover and Google News don't accept the query dimension).
const otherTypes = {};
for (const type of ["discover", "googleNews", "news", "image", "video"]) {
  try {
    const dims = type === "discover" || type === "googleNews" ? ["page"] : ["query", "page"];
    const rows = await sa(cur, dims, type);
    const totals = (await sa(cur, [], type))[0] ?? null;
    otherTypes[type] = { totals, rows: rows.length };
    write(`gsc/${type}/current.json`, { site: GSC_SITE, type, ...cur, dimensions: dims, totals, rows });
  } catch (e) {
    otherTypes[type] = { error: e.message.slice(0, 160) };
    errors.push(`GSC type ${type}: ${e.message.slice(0, 160)}`);
  }
}

// Sitemaps.
let sitemaps = [];
try {
  sitemaps = (await gApi(`${WM}/sitemaps`)).sitemap ?? [];
  write("gsc/sitemaps.json", sitemaps);
} catch (e) {
  errors.push(`GSC sitemaps: ${e.message}`);
}

// Retired URLs: the 301/302 rules in netlify.toml (first match wins, as on Netlify).
const redirects = [];
for (const block of readFileSync(join(ROOT, "netlify.toml"), "utf8").split("[[redirects]]").slice(1)) {
  const get = (k) => block.match(new RegExp(`^\\s*${k}\\s*=\\s*"?([^"\\n]+)"?`, "m"))?.[1]?.trim();
  const status = Number(get("status") ?? 301);
  if ((status === 301 || status === 302) && get("from")?.startsWith("/")) redirects.push({ from: get("from"), to: get("to"), status });
}
const toPath = (u) => u.replace(/^https?:\/\/(www\.)?stevenfrato\.com/, "").split("#")[0] || "/";
function retiredTo(url) {
  const p = toPath(url);
  for (const r of redirects) {
    const re = new RegExp("^" + r.from.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/:[a-z]+/gi, "[^/]+") + "$");
    if (re.test(p) || re.test(p.replace(/\/$/, ""))) return r.to;
  }
  return null;
}

// URL Inspection for key URLs: fixed set + top live pages by impressions, 20 total,
// plus the 5 retired URLs with the most impressions (has Google followed the 301 yet?).
const FIXED = [
  "/", "/market/", "/market/burlington-county/", "/market/mercer-county/", "/market/camden-county/",
  "/nj-seller-closing-costs/", "/home-value/", "/moving-to/", "/about/", "/contact/",
];
const keyUrls = FIXED.map((p) => ORIGIN + p);
const byImpr = [...(gsc.current.page ?? [])].filter((r) => !r.page.includes("#")).sort((a, b) => b.impressions - a.impressions);
for (const pattern of [/\/market\/[^/]+-county\/[^/]+\/$/, /./]) {
  for (const r of byImpr) {
    if (keyUrls.length >= 20) break;
    const u = ORIGIN + toPath(r.page);
    if (!keyUrls.includes(u) && pattern.test(u) && !retiredTo(u)) keyUrls.push(u);
  }
}
const retiredSample = [...new Set(byImpr.filter((r) => retiredTo(r.page)).map((r) => ORIGIN + toPath(r.page)))].slice(0, 5);

const inspections = [];
if (!NO_INSPECT) {
  for (const url of [...keyUrls, ...retiredSample]) {
    try {
      const r = await gApi("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
        inspectionUrl: url, siteUrl: GSC_SITE, languageCode: "en-US",
      });
      const i = r.inspectionResult?.indexStatusResult ?? {};
      inspections.push({
        url,
        retiredTo: retiredTo(url),
        verdict: i.verdict,
        coverageState: i.coverageState,
        indexingState: i.indexingState,
        robotsTxtState: i.robotsTxtState,
        pageFetchState: i.pageFetchState,
        lastCrawlTime: i.lastCrawlTime,
        googleCanonical: i.googleCanonical,
        userCanonical: i.userCanonical,
        crawledAs: i.crawledAs,
        sitemap: i.sitemap,
        mobileVerdict: r.inspectionResult?.mobileUsabilityResult?.verdict,
        richResults: r.inspectionResult?.richResultsResult?.detectedItems?.map((d) => d.richResultType),
      });
    } catch (e) {
      inspections.push({ url, retiredTo: retiredTo(url), error: e.message.slice(0, 200) });
      errors.push(`URL inspection ${url}: ${e.message.slice(0, 120)}`);
    }
  }
  write("gsc/url-inspection.json", inspections);
}

// ---------------------------------------------------------------- Bing

const bingKey = readPrivate(BING_ENV_FILE).match(/^BING_WEBMASTER_API_KEY=(.+)$/m)?.[1]?.trim();
const scrub = (s) => (bingKey ? String(s).split(bingKey).join("<key>") : String(s));
const bingDate = (v) => {
  const m = typeof v === "string" && v.match(/\/Date\((-?\d+)/);
  return m ? new Date(Number(m[1])).toISOString().slice(0, 10) : v;
};
const normalise = (v) =>
  Array.isArray(v) ? v.map(normalise)
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== "__type").map(([k, x]) => [k, normalise(x)]))
  : bingDate(v);

async function bing(method, params = {}) {
  const qs = new URLSearchParams({ siteUrl: BING_SITE, ...params, apikey: bingKey });
  const res = await fetch(`https://ssl.bing.com/webmaster/api.svc/json/${method}?${qs}`);
  const text = await res.text();
  if (!res.ok) throw new Error(scrub(`${res.status} ${text.slice(0, 200)}`));
  return normalise(JSON.parse(text).d);
}

const bingData = {};
if (!bingKey) errors.push("Bing: no BING_WEBMASTER_API_KEY in " + BING_ENV_FILE);
else {
  for (const m of ["GetQueryStats", "GetPageStats", "GetRankAndTrafficStats", "GetCrawlStats", "GetCrawlIssues", "GetFeeds"]) {
    try {
      bingData[m] = await bing(m);
      write(`bing/${m}.json`, { siteUrl: BING_SITE, method: m, data: bingData[m] });
    } catch (e) {
      errors.push(`Bing ${m}: ${scrub(e.message)}`);
    }
  }
}

// ---------------------------------------------------------------- Summary

const fmt = (n) => (n == null ? "–" : Number(n).toLocaleString("en-US"));
const pct = (n) => (n == null ? "–" : `${(n * 100).toFixed(1)}%`);
const pos = (n) => (n == null ? "–" : n.toFixed(1));
const path = (u) => u.replace(/^https?:\/\/(www\.)?stevenfrato\.com/, "") || "/";
const delta = (a, b) => (b ? `${a - b >= 0 ? "+" : ""}${fmt(round(a - b, 1))} (${b ? `${(((a - b) / b) * 100).toFixed(0)}%` : "new"})` : a ? "new" : "–");
const table = (head, rows) =>
  rows.length
    ? [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n")
    : "_No rows._";

const q = gsc.current.query ?? [];
const pages = gsc.current.page ?? [];
const qPrior = new Map((gsc.prior.query ?? []).map((r) => [r.query, r]));
const T = gsc.totals.current ?? {}, TP = gsc.totals.prior ?? {};

// Expected CTR by rounded position (rough industry curve) for outlier detection.
const expectedCtr = (p) => [0, 0.28, 0.15, 0.10, 0.07, 0.05, 0.04, 0.03, 0.025, 0.02, 0.018][Math.min(Math.round(p), 10)] ?? 0.01;
const striking = q.filter((r) => r.position >= 8 && r.position <= 20 && r.impressions >= 5).sort((a, b) => b.impressions - a.impressions);
const ctrLow = q.filter((r) => r.impressions >= 30 && r.position <= 10 && r.ctr < expectedCtr(r.position) / 2).sort((a, b) => b.impressions - a.impressions);
const ctrHigh = q.filter((r) => r.impressions >= 10 && r.clicks >= 2 && r.ctr > expectedCtr(r.position) * 1.5).sort((a, b) => b.clicks - a.clicks);

// Week over week from the daily series (last 7 complete days vs the 7 before).
const days = [...(gsc.current.date ?? [])].sort((a, b) => a.date.localeCompare(b.date));
const sum = (rs, k) => rs.reduce((s, r) => s + r[k], 0);
const wkA = days.slice(-7), wkB = days.slice(-14, -7);
const wk = (rs) => ({ clicks: sum(rs, "clicks"), impressions: sum(rs, "impressions"), position: rs.length ? sum(rs.map((r) => ({ v: r.position * r.impressions })), "v") / (sum(rs, "impressions") || 1) : null });
const W1 = wk(wkA), W0 = wk(wkB);

// Previous snapshot, if any, for snapshot-over-snapshot deltas.
const snapDir = join(ROOT, "data/seo/snapshots");
const prevSnap = readdirSync(snapDir).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d < today).sort().pop();
let prevTotals = null;
if (prevSnap && existsSync(join(snapDir, prevSnap, "totals.json"))) prevTotals = JSON.parse(readFileSync(join(snapDir, prevSnap, "totals.json"), "utf8"));

// Bing vs Google.
const bq = Array.isArray(bingData.GetQueryStats) ? bingData.GetQueryStats : [];
const bingByQuery = new Map();
for (const r of bq) {
  const k = String(r.Query).toLowerCase();
  const o = bingByQuery.get(k) ?? { impressions: 0, clicks: 0, posW: 0, last: "" };
  o.impressions += r.Impressions ?? 0; o.clicks += r.Clicks ?? 0; o.posW += (r.AvgImpressionPosition ?? 0) * (r.Impressions ?? 0);
  if ((r.Date ?? "") > o.last) o.last = r.Date;
  bingByQuery.set(k, o);
}
const rt = Array.isArray(bingData.GetRankAndTrafficStats) ? bingData.GetRankAndTrafficStats : [];
const rtCur = rt.filter((r) => r.Date >= cur.startDate);
const bingTot = { clicks: sum(rtCur, "Clicks"), impressions: sum(rtCur, "Impressions") };
const bingLastQuery = bq.map((r) => r.Date).sort().pop();
const bingLastTraffic = rt.filter((r) => r.Impressions > 0).map((r) => r.Date).sort().pop();
const crawl = Array.isArray(bingData.GetCrawlStats) ? [...bingData.GetCrawlStats].sort((a, b) => String(a.Date).localeCompare(String(b.Date))) : [];
const lastCrawl = crawl.at(-1);
const issues = Array.isArray(bingData.GetCrawlIssues) ? bingData.GetCrawlIssues : [];
const feeds = Array.isArray(bingData.GetFeeds) ? bingData.GetFeeds : [];
const bingPages = Array.isArray(bingData.GetPageStats) ? bingData.GetPageStats : [];

const totals = {
  generated: today, gsc_site: GSC_SITE, bing_site: BING_SITE, current: cur, prior: prev,
  gsc: { current: T, prior: TP, week: { last7: W1, prev7: W0, days: wkA.map((r) => r.date) } },
  bing: { ...bingTot, last_query_date: bingLastQuery ?? null, last_traffic_date: bingLastTraffic ?? null },
};
write("totals.json", totals);

const liveInspections = inspections.filter((i) => !i.retiredTo);
const retiredInspections = inspections.filter((i) => i.retiredTo);
const indexed = liveInspections.filter((i) => i.verdict === "PASS");
const notIndexed = liveInspections.filter((i) => !i.error && i.verdict !== "PASS");
const retiredPages = pages.filter((r) => retiredTo(r.page));
const bingPageCount = new Set(bingPages.map((r) => r.Query)).size;
const appearance = gsc.current.search_appearance ?? [];
const aiAppearance = appearance.filter((r) => /ai|generative|overview/i.test(r.searchAppearance));

const md = [];
md.push(`# SEO snapshot ${today}`, "");
md.push(`Google Search Console \`${GSC_SITE}\`, web search, final data. Current window **${cur.startDate} to ${cur.endDate}** (${DAYS} days); prior window ${prev.startDate} to ${prev.endDate}. Bing site \`${BING_SITE}\`. Generated by \`npm run seo:pull\`.`, "");

md.push("## Headline", "");
md.push(table(["Metric", "Google, current 90d", "Google, prior 90d", "Change", "Bing, same 90d"], [
  ["Clicks", fmt(T.clicks), fmt(TP.clicks), delta(T.clicks ?? 0, TP.clicks ?? 0), fmt(bingTot.clicks)],
  ["Impressions", fmt(T.impressions), fmt(TP.impressions), delta(T.impressions ?? 0, TP.impressions ?? 0), fmt(bingTot.impressions)],
  ["CTR", pct(T.ctr), pct(TP.ctr), "", bingTot.impressions ? pct(bingTot.clicks / bingTot.impressions) : "–"],
  ["Avg position", pos(T.position), pos(TP.position), T.position && TP.position ? (T.position - TP.position).toFixed(1) : "", "–"],
  ["Queries with impressions", fmt(q.length), fmt(gsc.prior.query?.length), "", fmt(bingByQuery.size)],
  ["Pages with impressions", fmt(pages.length), fmt(gsc.prior.page?.length), "", fmt(bingPageCount)],
]), "");

md.push("## Week over week (Google)", "");
md.push(`Last 7 days of final data (${wkA[0]?.date ?? "–"} to ${wkA.at(-1)?.date ?? "–"}) against the 7 before.`, "");
md.push(table(["Metric", "Last 7 days", "Previous 7", "Change"], [
  ["Clicks", fmt(W1.clicks), fmt(W0.clicks), delta(W1.clicks, W0.clicks)],
  ["Impressions", fmt(W1.impressions), fmt(W0.impressions), delta(W1.impressions, W0.impressions)],
  ["Avg position", pos(W1.position), pos(W0.position), W1.position && W0.position ? (W1.position - W0.position).toFixed(1) : ""],
]), "");
if (prevTotals) {
  const p = prevTotals.gsc?.current ?? {};
  md.push(`Against the previous snapshot (${prevSnap}): clicks ${delta(T.clicks ?? 0, p.clicks ?? 0)}, impressions ${delta(T.impressions ?? 0, p.impressions ?? 0)} over the rolling 90 days.`, "");
} else md.push("_No earlier snapshot to compare with; the next run will add snapshot-over-snapshot deltas._", "");

md.push("## Top queries (Google)", "");
md.push(table(["Query", "Clicks", "Impr", "CTR", "Pos", "Impr prior 90d"],
  [...q].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 25)
    .map((r) => [r.query, fmt(r.clicks), fmt(r.impressions), pct(r.ctr), pos(r.position), fmt(qPrior.get(r.query)?.impressions ?? 0)])), "");

md.push("## Top pages (Google)", "");
md.push(table(["Page", "Clicks", "Impr", "CTR", "Pos"],
  [...pages].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 25)
    .map((r) => [path(r.page), fmt(r.clicks), fmt(r.impressions), pct(r.ctr), pos(r.position)])), "");

md.push("## Striking-distance queries", "");
md.push("Average position 8 to 20 with at least 5 impressions in the current window: page one or two, where a better title, more on-page detail or an internal link can move the query up. Best page is the page with the most impressions for that query.", "");
const qp = gsc.current.query_page ?? [];
const bestPage = (query) => qp.filter((r) => r.query === query).sort((a, b) => b.impressions - a.impressions)[0]?.page;
md.push(table(["Query", "Impr", "Clicks", "Pos", "Best page"],
  striking.slice(0, 40).map((r) => {
    const b = bestPage(r.query);
    return [r.query, fmt(r.impressions), fmt(r.clicks), pos(r.position), b ? path(b) + (retiredTo(b) ? ` (retired, now ${retiredTo(b)})` : "") : "–"];
  })), "");
if (striking.length > 40) md.push(`_${striking.length - 40} more in \`gsc/web/current/query.json\`._`, "");

md.push("## Retired URLs still earning impressions", "");
md.push(`Pages that now 301 in \`netlify.toml\` but still showed in Google results during the window: **${fmt(retiredPages.length)} URLs, ${fmt(sum(retiredPages, "impressions"))} impressions, ${fmt(sum(retiredPages, "clicks"))} clicks** (of ${fmt(T.impressions)} impressions in total). Google drops them as it recrawls; check that each target page answers the same query.`, "");
md.push(table(["Retired URL", "Now redirects to", "Clicks", "Impr", "Pos"],
  [...retiredPages].sort((a, b) => b.impressions - a.impressions).slice(0, 15).map((r) => [path(r.page), retiredTo(r.page), fmt(r.clicks), fmt(r.impressions), pos(r.position)])), "");

md.push("## CTR outliers", "");
md.push("Measured against a rough click-through curve by position (28% at 1, 15% at 2, 10% at 3, about 2% at 10).", "");
md.push("**Low CTR** (top-10 position, 30+ impressions, under half the expected CTR): the title or description is not earning the click.", "");
md.push(table(["Query", "Impr", "CTR", "Pos", "Expected"], ctrLow.slice(0, 15).map((r) => [r.query, fmt(r.impressions), pct(r.ctr), pos(r.position), pct(expectedCtr(r.position))])), "");
md.push("**High CTR** (2+ clicks, over 1.5x the expected CTR): wording worth reusing.", "");
md.push(table(["Query", "Clicks", "Impr", "CTR", "Pos"], ctrHigh.slice(0, 15).map((r) => [r.query, fmt(r.clicks), fmt(r.impressions), pct(r.ctr), pos(r.position)])), "");

md.push("## Indexing (Google)", "");
if (NO_INSPECT) md.push("_URL Inspection skipped (--no-inspect)._", "");
else {
  md.push(`URL Inspection on ${liveInspections.length} key live URLs: **${indexed.length} indexed**, **${notIndexed.length} not indexed**${liveInspections.some((i) => i.error) ? `, ${liveInspections.filter((i) => i.error).length} errors` : ""}.`, "");
  md.push(table(["URL", "Verdict", "Coverage", "Last crawl", "Google canonical"],
    liveInspections.map((i) => [path(i.url), i.error ? "error" : i.verdict ?? "–", i.error ? i.error.slice(0, 60) : i.coverageState ?? "–", i.lastCrawlTime?.slice(0, 10) ?? "–",
      i.googleCanonical ? (i.googleCanonical === i.url ? "same" : path(i.googleCanonical)) : "–"])), "");
}
if (retiredInspections.length) {
  md.push(`Retired URLs with the most impressions (Google still lists a URL until it recrawls it and sees the 301):`, "");
  md.push(table(["Retired URL", "Redirects to", "Verdict", "Coverage", "Last crawl"],
    retiredInspections.map((i) => [path(i.url), i.retiredTo, i.error ? "error" : i.verdict ?? "–", i.error ? i.error.slice(0, 60) : i.coverageState ?? "–", i.lastCrawlTime?.slice(0, 10) ?? "–"])), "");
}
md.push("**Sitemaps in Search Console**", "");
md.push(table(["Sitemap", "Last submitted", "Last downloaded", "Errors", "Warnings", "Submitted URLs"],
  sitemaps.map((s) => [s.path, s.lastSubmitted?.slice(0, 10) ?? "–", s.lastDownloaded?.slice(0, 10) ?? "–", s.errors ?? 0, s.warnings ?? 0,
    fmt((s.contents ?? []).reduce((n, c) => n + Number(c.submitted ?? 0), 0))])), "");

md.push("## Devices and countries (Google, current window)", "");
md.push(table(["Device", "Clicks", "Impr", "CTR", "Pos"], (gsc.current.device ?? []).map((r) => [r.device, fmt(r.clicks), fmt(r.impressions), pct(r.ctr), pos(r.position)])), "");
md.push(table(["Country", "Clicks", "Impr", "Pos"], [...(gsc.current.country ?? [])].sort((a, b) => b.impressions - a.impressions).slice(0, 5).map((r) => [r.country.toUpperCase(), fmt(r.clicks), fmt(r.impressions), pos(r.position)])), "");

md.push("## Search appearance and other search types", "");
md.push(appearance.length
  ? table(["Appearance", "Clicks", "Impr", "Pos"], appearance.map((r) => [r.searchAppearance, fmt(r.clicks), fmt(r.impressions), pos(r.position)]))
  : "_No search-appearance rows (the site earned no rich results or special features in the window)._", "");
md.push(aiAppearance.length
  ? `AI-related appearance types found: ${aiAppearance.map((r) => r.searchAppearance).join(", ")}.`
  : "The Search Console API exposes no AI Overviews / AI Mode appearance type for this property: none appeared in the `searchAppearance` dimension. AI Overview impressions, if any, are counted inside ordinary web results.", "");
md.push(table(["Search type", "Clicks", "Impr", "Note"], Object.entries(otherTypes).map(([t, v]) =>
  [t, v.error ? "–" : fmt(v.totals?.clicks ?? 0), v.error ? "–" : fmt(v.totals?.impressions ?? 0), v.error ? v.error.slice(0, 80) : v.totals ? "" : "no data"])), "");

md.push("## Bing vs Google", "");
md.push(`Bing query stats: ${fmt(bq.length)} rows, last dated **${bingLastQuery ?? "none"}**. Bing traffic: ${fmt(bingTot.impressions)} impressions and ${fmt(bingTot.clicks)} clicks in the current window (last day with any impression: ${bingLastTraffic ?? "none"}). Google over the same window: ${fmt(T.impressions)} impressions, ${fmt(T.clicks)} clicks.`, "");
if (!crawl.length) md.push("Bing returned **no crawl stats** (GetCrawlStats is empty) for this site.", "");
if (lastCrawl) md.push(`Bing crawl (${lastCrawl.Date}): ${fmt(lastCrawl.InIndex)} pages in index, ${fmt(lastCrawl.CrawledPages)} crawled that day, ${fmt(lastCrawl.CrawlErrors)} crawl errors, ${fmt(lastCrawl.BlockedByRobotsTxt)} blocked by robots.txt, ${fmt(lastCrawl.InLinks)} inbound links.`, "");
md.push(`Bing crawl issues: ${issues.length ? issues.length + " URLs (see `bing/GetCrawlIssues.json`)" : "none reported"}. Bing sitemaps: ${feeds.length ? feeds.map((f) => `${f.Url} (status ${f.Status ?? "–"}, ${fmt(f.UrlCount)} URLs, last crawled ${f.LastCrawled ?? "–"})`).join("; ") : "none submitted"}.`, "");
const gTop = [...q].sort((a, b) => b.impressions - a.impressions).slice(0, 15);
md.push("Top Google queries and their Bing figures (Bing columns cover all the query history Bing returns):", "");
md.push(table(["Query", "Google impr", "Google pos", "Bing impr", "Bing pos"], gTop.map((r) => {
  const b = bingByQuery.get(r.query.toLowerCase());
  return [r.query, fmt(r.impressions), pos(r.position), b ? fmt(b.impressions) : "0", b?.impressions ? pos(b.posW / b.impressions) : "–"];
})), "");
const bingOnly = [...bingByQuery.entries()].filter(([k]) => !q.some((r) => r.query.toLowerCase() === k)).sort((a, b) => b[1].impressions - a[1].impressions).slice(0, 10);
if (bingOnly.length) md.push("Queries Bing shows that Google did not in the current window:", "", table(["Query", "Bing impr", "Bing pos", "Last seen"], bingOnly.map(([k, b]) => [k, fmt(b.impressions), b.impressions ? pos(b.posW / b.impressions) : "–", b.last])), "");

if (errors.length) md.push("## Pull warnings", "", ...errors.map((e) => `- ${scrub(e)}`), "");
md.push("## Files", "", "- `totals.json` headline figures (read by the next snapshot)", "- `gsc/web/{current,prior}/*.json` search analytics by query, page, query+page, device, country, date, search appearance", "- `gsc/<type>/current.json` Discover, Google News, News, Image, Video", "- `gsc/sitemaps.json`, `gsc/url-inspection.json`", "- `bing/*.json` GetQueryStats, GetPageStats, GetRankAndTrafficStats, GetCrawlStats, GetCrawlIssues, GetFeeds", "");

write("summary.md", scrub(md.join("\n")));

// Last guard: no credential material may land in the snapshot.
const needles = [bingKey, gKey.private_key_id, gKey.private_key?.split("\n")[1]].filter(Boolean);
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
for (const f of walk(OUT)) {
  const s = readFileSync(f, "utf8");
  if (needles.some((n) => s.includes(n))) throw new Error(`Credential material found in ${f}; delete the snapshot.`);
}

log(`Wrote ${OUT}`);
log(`  Google: ${fmt(T.clicks)} clicks, ${fmt(T.impressions)} impressions; ${q.length} queries, ${pages.length} pages; ${striking.length} striking-distance queries`);
log(`  Inspected ${inspections.length} URLs (${indexed.length} indexed); Bing: ${Object.keys(bingData).length}/6 endpoints`);
if (errors.length) log(`  ${errors.length} warnings (see summary.md)`);
