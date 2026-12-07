#!/usr/bin/env node
// Checks docs/marketing/google-ads-copy.md: reads every table row whose first cell is an ad
// line id (H1, L2, D3, HA1, LA2, DA1 ...), recounts the text, and enforces the copy rules.
// Usage: node scripts/ads/check-ad-copy.mjs [path]
import { readFileSync } from 'node:fs';

const path = process.argv[2] ?? 'docs/marketing/google-ads-copy.md';
const doc = readFileSync(path, 'utf8');

const PREFIX = 'Real Broker, LLC, Licensed Real Estate Broker. ';
const LIMITS = { H: 30, L: 90, D: 90 };
const EXPECT = { H: 4, L: 5, D: 5, HA: 2, LA: 2, DA: 2 };

const BANNED = [
  [/\banalyst|\banalysis\b|data scientist|numbers guy/i, 'analyst wording'],
  [/commission|discount|flat fee|\bfee savings?\b/i, 'commission wording'],
  [/\b(top|best|expert|#1|number one|guarantee[ds]?|highest|lowest|award)/i, 'superlative'],
  [/\bCMA\b|valuation|apprais|home'?s? value|what.{0,10}worth/i, 'valuation offer'],
  [/seller'?s market|buyer'?s market|balanced market|hot market/i, 'market label'],
  [/\b(famil|kids|children|singles?|retirees?|professionals|seniors?|students?|young|safe|quiet|schools?|church|exclusive)/i, 'people or demographic word'],
  [/\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}/, 'phone number in ad text'],
  [/\brealty\b/i, '"realty"'],
];

// Rows look like: | H1 | text | 26 | ... |
const rows = [];
for (const line of doc.split('\n')) {
  const m = line.match(/^\|\s*((?:H|L|D)A?\d)\s*\|\s*(.+?)\s*\|\s*(\d+)\s*\|/);
  if (m) rows.push({ id: m[1], text: m[2], stated: Number(m[3]) });
}

const errors = [];
const count = {};
let bangs = 0;
for (const { id, text, stated } of rows) {
  const type = id.replace(/\d+$/, '');
  const base = type[0];
  count[type] = (count[type] ?? 0) + 1;
  const n = [...text].length;
  const ok = [];
  if (n !== stated) errors.push(`${id}: stated ${stated} chars, actual ${n}`);
  if (n > LIMITS[base]) errors.push(`${id}: ${n} chars over the ${LIMITS[base]} limit`);
  bangs += (text.match(/!/g) ?? []).length;
  if (base === 'D') {
    if (!text.startsWith(PREFIX)) errors.push(`${id}: does not start with the brokerage prefix`);
    const b = text.indexOf('Real Broker, LLC'), s = text.indexOf('Steven Frato');
    if (s < 0) errors.push(`${id}: Steven Frato missing`);
    else if (s < b) errors.push(`${id}: Steven Frato before the brokerage`);
  } else if (/steven|frato/i.test(text)) {
    errors.push(`${id}: Steven's name in a headline`);
  }
  if (/realtor/i.test(text) && !/REALTOR®/.test(text)) errors.push(`${id}: "realtor" not as REALTOR®`);
  for (const [re, why] of BANNED) if (re.test(text)) errors.push(`${id}: ${why} (${text.match(re)[0]})`);
  console.log(`${id.padEnd(4)} ${String(n).padStart(3)}/${LIMITS[base]}  ${text}`);
}
for (const [type, want] of Object.entries(EXPECT)) {
  if ((count[type] ?? 0) !== want) errors.push(`${type}: expected ${want} lines, found ${count[type] ?? 0}`);
}
if (bangs > 1) errors.push(`${bangs} exclamation marks (max 1)`);

console.log(`\n${rows.length} lines checked, ${bangs} "!"`);
if (errors.length) {
  console.error(errors.map((e) => `FAIL ${e}`).join('\n'));
  process.exit(1);
}
console.log('PASS: counts match, limits and rules hold');
