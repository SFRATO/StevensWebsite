/**
 * Update market data from the Redfin Data Center.
 *
 * Source: https://www.redfin.com/news/data-center/downloads/
 * File index: <BASE>/index.json (check it first if a download starts failing).
 *
 * Counties are monthly figures. ZIP codes are Redfin's rolling 3-month figures.
 * The files are several GB, so they are filtered while they stream and are
 * never held in memory or written to disk.
 *
 * Nothing is written unless every sanity check passes: a failed run must leave
 * last month's data in place rather than publish a broken or partial set.
 */

import { readFile, writeFile } from 'fs/promises';
import path from 'path';
import { createInterface } from 'readline';
import { Readable } from 'stream';
import { marketTypeFor } from '../../src/utils/marketType';

const BASE = 'https://redfin-public-data.s3.us-west-2.amazonaws.com/redfin_data_center';
const OUT = path.join(process.cwd(), 'data', 'processed');

const COUNTIES = ['Burlington County', 'Mercer County', 'Middlesex County'];

/**
 * Below this many sales, price changes and sale percentages are mostly noise
 * (one sale over asking would read as "100% sold above asking").
 */
const MIN_SALES_FOR_RATES = 10;
/** Redfin publishes mid-month for the month before, so older than this is broken. */
const MAX_AGE_DAYS = 75;
/** The share of tracked ZIP codes that must have current figures. */
const MIN_CURRENT_ZIP_SHARE = 0.75;

type Row = Record<string, string>;

/** Split one CSV line. Redfin quotes text fields, and metro names contain commas. */
function splitCsv(line: string): string[] {
  const out: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (quoted && line[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (c === ',' && !quoted) {
      out.push(field);
      field = '';
    } else field += c;
  }
  out.push(field);
  return out;
}

/** The newest row for every region that `keyFor` recognises. */
async function latestRows(
  file: string,
  keyFor: (regionName: string) => string | null,
  required: string[],
): Promise<Map<string, Row>> {
  console.log(`Streaming ${file} ...`);
  const response = await fetch(`${BASE}/${file}`);
  if (!response.ok || !response.body) {
    throw new Error(`${file}: HTTP ${response.status}. Check ${BASE}/index.json for a new path.`);
  }
  const lines = createInterface({
    input: Readable.fromWeb(response.body as Parameters<typeof Readable.fromWeb>[0]),
    crlfDelay: Infinity,
  });

  let headers: string[] = [];
  let nameAt = -1;
  const latest = new Map<string, Row>();

  for await (const line of lines) {
    if (!headers.length) {
      headers = splitCsv(line);
      nameAt = headers.indexOf('REGION NAME');
      const missing = ['REGION NAME', 'PERIOD END', ...required].filter((h) => !headers.includes(h));
      if (missing.length) throw new Error(`${file}: columns changed, missing ${missing.join(', ')}`);
      continue;
    }
    // Cheap pre-filter before the full parse; nearly every row is out of area.
    if (!line.includes('NJ') && !line.includes('"Zip"')) continue;
    const values = splitCsv(line);
    if (values.length !== headers.length) continue;
    const key = keyFor(values[nameAt]);
    if (!key) continue;
    const row = Object.fromEntries(headers.map((h, i) => [h, values[i]])) as Row;
    if (row['IS SEASONALLY ADJUSTED'] === 'true') continue;
    const current = latest.get(key);
    if (!current || row['PERIOD END'] > current['PERIOD END']) latest.set(key, row);
  }
  return latest;
}

const num = (row: Row | undefined, column: string): number | null => {
  const raw = row?.[column];
  if (raw === undefined || raw === '' || raw === 'NA') return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
};

const trend = (yoy: number | null): 'up' | 'down' | 'stable' =>
  yoy === null ? 'stable' : yoy > 2 ? 'up' : yoy < -2 ? 'down' : 'stable';

/**
 * Redfin's percentages arrive as percentages. Day and month changes arrive as
 * days and months, so none of these are rescaled.
 */
function metrics(row: Row | undefined, drops: Row | undefined) {
  const homesSold = num(row, 'HOMES SOLD');
  const supply = num(row, 'MONTHS OF SUPPLY');
  const enoughSales = homesSold !== null && homesSold >= MIN_SALES_FOR_RATES;
  const rate = (column: string) => (enoughSales ? num(row, column) : null);
  const priceYoY = enoughSales ? num(row, 'MEDIAN SALE PRICE NSA YOY (%)') : null;
  return {
    median_sale_price: num(row, 'MEDIAN SALE PRICE NSA ($)'),
    median_sale_price_yoy: priceYoY,
    median_list_price: num(row, 'MEDIAN NEW LISTING PRICE ($)'),
    median_list_price_yoy: enoughSales ? num(row, 'MEDIAN NEW LISTING PRICE YOY (%)') : null,
    inventory: num(row, 'INVENTORY'),
    inventory_yoy: num(row, 'INVENTORY YOY (%)'),
    months_of_supply: supply,
    months_of_supply_yoy: num(row, 'MONTHS OF SUPPLY YOY (MONTHS)'),
    median_dom: num(row, 'MEDIAN DAYS ON MARKET (DAYS)'),
    median_dom_yoy: num(row, 'MEDIAN DAYS ON MARKET YOY (DAYS)'),
    homes_sold: homesSold,
    homes_sold_yoy: num(row, 'HOMES SOLD YOY (%)'),
    sale_to_list_pct: rate('AVERAGE SALE TO LIST RATIO (%)'),
    sold_above_list_pct: rate('SHARE SOLD ABOVE LIST (%)'),
    sold_above_list_yoy: rate('SHARE SOLD ABOVE LIST YOY (PPTS)'),
    price_drops_pct: num(drops, 'PERCENT ACTIVE WITH PRICE DROPS (%)'),
    price_drops_yoy: num(drops, 'PERCENT ACTIVE WITH PRICE DROPS YOY (PPTS)'),
    market_type: marketTypeFor(supply, homesSold),
    trend_direction: trend(priceYoY),
  };
}

async function readExisting<T>(name: string): Promise<T[]> {
  return JSON.parse(await readFile(path.join(OUT, name), 'utf-8')) as T[];
}

interface KnownZip {
  zipcode: string;
  city: string;
  county: string;
  nearby_zips: string[];
}

async function main(): Promise<void> {
  // The tracked ZIP list is whatever the site already publishes. Each one has a
  // live URL, so a ZIP that Redfin stops reporting stays, marked as limited.
  const known = await readExisting<KnownZip>('zipcodes.json');
  const zips = new Set(known.map((z) => z.zipcode));

  const countyKey = (name: string) =>
    COUNTIES.find((c) => name === `${c}, NJ`) ?? null;
  const zipKey = (name: string) => {
    const zip = name.match(/\b\d{5}\b/)?.[0];
    return zip && zips.has(zip) ? zip : null;
  };

  const marketColumns = ['HOMES SOLD', 'MONTHS OF SUPPLY', 'INVENTORY', 'MEDIAN SALE PRICE NSA ($)'];
  const dropColumns = ['PERCENT ACTIVE WITH PRICE DROPS (%)'];
  // One at a time: parallel multi-GB streams are likelier to be cut off.
  const countyRows = await latestRows('housing_market/monthly/all_counties.csv', countyKey, marketColumns);
  const countyDrops = await latestRows('price_drops/monthly/all_counties.csv', countyKey, dropColumns);
  const zipRows = await latestRows('housing_market/monthly/all_zips.csv', zipKey, marketColumns);
  const zipDrops = await latestRows('price_drops/monthly/all_zips.csv', zipKey, dropColumns);

  // ---- checks ------------------------------------------------------------
  const fail = (why: string): never => {
    throw new Error(`Refusing to write market data: ${why}`);
  };
  if (countyRows.size !== COUNTIES.length) fail(`found ${countyRows.size} of ${COUNTIES.length} counties`);

  const periodEnds = new Set([...countyRows.values()].map((r) => r['PERIOD END']));
  if (periodEnds.size !== 1) fail(`counties disagree on period: ${[...periodEnds].join(', ')}`);
  const periodEnd = [...periodEnds][0];
  const ageDays = (Date.now() - Date.parse(periodEnd)) / 86_400_000;
  if (ageDays > MAX_AGE_DAYS) fail(`newest period ${periodEnd} is ${Math.round(ageDays)} days old`);

  const published = (await readExisting<{ period_end: string }>('counties.json'))[0]?.period_end;
  if (published && periodEnd < published) fail(`${periodEnd} is older than published ${published}`);

  const updated = [...countyRows.values()][0]['LAST UPDATED'];

  // ---- build -------------------------------------------------------------
  const counties = COUNTIES.map((name) => {
    const row = countyRows.get(name)!;
    const drops = countyDrops.get(name);
    const m = metrics(row, drops?.['PERIOD END'] === periodEnd ? drops : undefined);
    if (!m.median_sale_price || m.months_of_supply === null || !m.inventory || !m.homes_sold) {
      fail(`${name} is missing core figures`);
    }
    return {
      region: name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      state: 'New Jersey',
      state_code: 'NJ',
      period_end: periodEnd,
      period_months: 1,
      last_updated: updated,
      ...m,
    };
  });

  let currentZips = 0;
  const zipcodes = known.map((z) => {
    const found = zipRows.get(z.zipcode);
    // Old rows are dropped rather than shown as if they were current.
    const row = found?.['PERIOD END'] === periodEnd ? found : undefined;
    if (row) currentZips++;
    const drops = zipDrops.get(z.zipcode);
    return {
      zipcode: z.zipcode,
      region: z.zipcode,
      city: z.city,
      county: z.county,
      state: 'New Jersey',
      state_code: 'NJ',
      period_end: periodEnd,
      period_months: 3,
      last_updated: updated,
      ...metrics(row, row && drops?.['PERIOD END'] === periodEnd ? drops : undefined),
      nearby_zips: z.nearby_zips,
    };
  });

  if (currentZips < zips.size * MIN_CURRENT_ZIP_SHARE) {
    fail(`only ${currentZips} of ${zips.size} ZIP codes have current figures`);
  }

  await writeFile(path.join(OUT, 'counties.json'), JSON.stringify(counties, null, 2) + '\n');
  await writeFile(path.join(OUT, 'zipcodes.json'), JSON.stringify(zipcodes, null, 2) + '\n');

  const tally = zipcodes.reduce<Record<string, number>>((t, z) => {
    t[z.market_type] = (t[z.market_type] ?? 0) + 1;
    return t;
  }, {});
  console.log(`\nData through ${periodEnd} (Redfin file dated ${updated}).`);
  counties.forEach((c) => console.log(`  ${c.region}: ${c.months_of_supply} months, ${c.market_type}`));
  console.log(`  ZIP codes with current figures: ${currentZips} of ${zips.size}`, tally);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
