#!/usr/bin/env node
// Read-only Google Search Console check for sc-domain:stevenfrato.com.
//
// Uses a service account key stored OUTSIDE the repo (never commit it):
//   ~/.config/stevenfrato/gsc-service-account.json   (chmod 600)
// Override with GSC_KEY_FILE=/path/to/key.json. The account
// gsc-reader@stevenfrato-seo.iam.gserviceaccount.com has "Restricted" access
// on the property. No dependencies: signs the JWT with node:crypto.
//
//   npm run gsc:check            # sites + top queries, last 28 days
//   npm run gsc:check -- 90      # last 90 days

import { createSign } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const KEY_FILE =
  process.env.GSC_KEY_FILE ?? join(homedir(), ".config/stevenfrato/gsc-service-account.json");
const SITE = process.env.GSC_SITE ?? "sc-domain:stevenfrato.com";
const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const days = Number(process.argv[2] ?? 28);

const mode = statSync(KEY_FILE).mode & 0o777;
if (mode & 0o077) {
  console.error(`Refusing to use ${KEY_FILE}: permissions are ${mode.toString(8)}, expected 600.`);
  process.exit(1);
}
const key = JSON.parse(readFileSync(KEY_FILE, "utf8"));

const b64url = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");

async function accessToken() {
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64url({ alg: "RS256", typ: "JWT" })}.${b64url({
    iss: key.client_email,
    scope: SCOPE,
    aud: key.token_uri,
    iat: now,
    exp: now + 3600,
  })}`;
  const sig = createSign("RSA-SHA256").update(unsigned).sign(key.private_key, "base64url");
  const res = await fetch(key.token_uri, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${sig}`,
    }),
  });
  if (!res.ok) throw new Error(`token request failed: ${res.status} ${await res.text()}`);
  return (await res.json()).access_token;
}

async function api(token, path, body) {
  const res = await fetch(`https://searchconsole.googleapis.com/webmasters/v3${path}`, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

const ymd = (d) => d.toISOString().slice(0, 10);
const end = new Date();
end.setUTCDate(end.getUTCDate() - 2); // GSC data lags ~2 days
const start = new Date(end);
start.setUTCDate(start.getUTCDate() - (days - 1));

const token = await accessToken();
console.log(`Authenticated as ${key.client_email}`);

const { siteEntry = [] } = await api(token, "/sites");
console.log("\nSites:");
for (const s of siteEntry) console.log(`  ${s.siteUrl}  (${s.permissionLevel})`);

const site = encodeURIComponent(SITE);
const range = { startDate: ymd(start), endDate: ymd(end) };

const totals = await api(token, `/sites/${site}/searchAnalytics/query`, { ...range });
const t = totals.rows?.[0];
console.log(`\n${SITE}, ${range.startDate} to ${range.endDate}:`);
console.log(
  t
    ? `  clicks ${t.clicks}, impressions ${t.impressions}, CTR ${(t.ctr * 100).toFixed(2)}%, avg position ${t.position.toFixed(1)}`
    : "  no data",
);

const q = await api(token, `/sites/${site}/searchAnalytics/query`, {
  ...range,
  dimensions: ["query"],
  rowLimit: 10,
});
console.log(`\nTop queries (${q.rows?.length ?? 0} rows):`);
for (const r of q.rows ?? [])
  console.log(`  ${String(r.clicks).padStart(4)} clicks  ${String(r.impressions).padStart(6)} impr  pos ${r.position.toFixed(1).padStart(5)}  ${r.keys[0]}`);
