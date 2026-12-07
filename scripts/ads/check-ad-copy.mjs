#!/usr/bin/env node
// Checks docs/marketing/google-ads-copy.md: reads every table row whose first cell is an ad
// line id, recounts the text, and enforces the copy rules for all three ads.
// Ids: Ad 1 (home value) H1 L1 D1 HA1 LA1 DA1; Ad 2 (seller checklist) the same with an S
// prefix (SH1, SDA2 ...); Ad 3 (buyer checklist) with a B prefix; DS1 is the shared
// 60-character description.
// Usage: node scripts/ads/check-ad-copy.mjs [path]
import { readFileSync } from 'node:fs';

const path = process.argv[2] ?? 'docs/marketing/google-ads-copy.md';
const doc = readFileSync(path, 'utf8');

const PREFIX = 'Real Broker, LLC, Licensed Real Estate Broker. ';
const LIMITS = { H: 30, L: 90, D: 90, DS: 60 };
const PER_AD = { H: 4, L: 5, D: 5, HA: 2, LA: 2, DA: 2 };
const ADS = { '': 'Ad 1 home value', S: 'Ad 2 seller checklist', B: 'Ad 3 buyer checklist' };

const BANNED = [
  [/\banalyst|\banalysis\b|data scientist|numbers guy/i, 'analyst wording'],
  [/commission|discount|flat fee|\bfee savings?\b/i, 'commission wording'],
  [/\b(top|best|expert|#1|number one|guarantee[ds]?|highest|lowest|award)/i, 'superlative'],
  [/\bCMA\b|valuation|apprais|home'?s? value|what.{0,10}worth/i, 'valuation offer'],
  [/seller'?s market|buyer'?s market|balanced market|hot market/i, 'market label'],
  [/\b(famil|kids|children|singles?|couples?|newlywed|retirees?|professionals|seniors?|students?|young|safe|quiet|schools?|church|exclusive)|starter home/i, 'people or demographic word'],
  [/\d+(\.\d+)?\s?%|down payment|\bAPR\b|\brates?\b|monthly payment/i, 'lending term (Regulation Z trigger)'],
  [/\btexts?\b|answers|same (person|agent)|call to close/i, 'claim Steven rejected (C1-C3)'],
  [/\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}/, 'phone number in ad text'],
  [/\brealty\b/i, '"realty"'],
];

// Rows look like: | H1 | text | 26 | ... |
const rows = [];
for (const line of doc.split('\n')) {
  const m = line.match(/^\|\s*((?:S|B)?(?:H|L|D)A?\d|DS\d)\s*\|\s*(.+?)\s*\|\s*(\d+)\s*\|/);
  if (m) rows.push({ id: m[1], text: m[2], stated: Number(m[3]) });
}

const errors = [];
const count = {};
let bangs = 0;
for (const { id, text, stated } of rows) {
  const isShort = id.startsWith('DS');
  const ad = isShort ? null : /^[SB]/.test(id) ? id[0] : '';
  const type = isShort ? 'DS' : id.slice(ad.length).replace(/\d+$/, '');
  const base = isShort ? 'DS' : type[0];
  const key = isShort ? 'DS' : `${ad}|${type}`;
  count[key] = (count[key] ?? 0) + 1;
  const n = [...text].length;
  if (n !== stated) errors.push(`${id}: stated ${stated} chars, actual ${n}`);
  if (n > LIMITS[base]) errors.push(`${id}: ${n} chars over the ${LIMITS[base]} limit`);
  bangs += (text.match(/!/g) ?? []).length;
  if (base === 'D' || base === 'DS') {
    if (!text.startsWith(PREFIX)) errors.push(`${id}: does not start with the brokerage prefix`);
    const b = text.indexOf('Real Broker, LLC'), s = text.indexOf('Steven Frato');
    if (s < 0) errors.push(`${id}: Steven Frato missing`);
    else if (s < b) errors.push(`${id}: Steven Frato before the brokerage`);
  } else if (/steven|frato/i.test(text)) {
    errors.push(`${id}: Steven's name in a headline`);
  }
  if (/realtor/i.test(text) && !/REALTOR®/.test(text)) errors.push(`${id}: "realtor" not as REALTOR®`);
  for (const [re, why] of BANNED) if (re.test(text)) errors.push(`${id}: ${why} (${text.match(re)[0]})`);
  console.log(`${id.padEnd(5)} ${String(n).padStart(3)}/${LIMITS[base]}  ${text}`);
}
for (const [ad, name] of Object.entries(ADS)) {
  for (const [type, want] of Object.entries(PER_AD)) {
    const got = count[`${ad}|${type}`] ?? 0;
    if (got !== want) errors.push(`${name} ${type}: expected ${want} lines, found ${got}`);
  }
}
if ((count.DS ?? 0) !== 1) errors.push(`shared short description: expected 1, found ${count.DS ?? 0}`);
if (bangs > 1) errors.push(`${bangs} exclamation marks across all ads (max 1)`);

console.log(`\n${rows.length} lines checked, ${bangs} "!"`);
if (errors.length) {
  console.error(errors.map((e) => `FAIL ${e}`).join('\n'));
  process.exit(1);
}
console.log('PASS: counts match, limits and rules hold');
