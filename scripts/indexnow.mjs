#!/usr/bin/env node
// Submits every URL in the live sitemap to IndexNow (Bing, Yandex, Seznam, ...).
//
//   node scripts/indexnow.mjs            submit
//   node scripts/indexnow.mjs --dry-run  list what would be sent, no POST
//
// Env: INDEXNOW_KEY (otherwise the 32-hex key file in public/ is used),
//      SITEMAP_URL  (default https://www.stevenfrato.com/sitemap-index.xml).
// The key is public by design: IndexNow verifies it by fetching
// https://www.stevenfrato.com/<key>.txt, so that file must be deployed first.

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = 'www.stevenfrato.com';
const ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH = 10_000;
const DRY_RUN = process.argv.includes('--dry-run');
const SITEMAP_URL = process.env.SITEMAP_URL || `${ORIGIN}/sitemap-index.xml`;
const PUBLIC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');

function findKey() {
  const fromEnv = process.env.INDEXNOW_KEY?.trim();
  if (fromEnv) return fromEnv;
  const files = readdirSync(PUBLIC_DIR).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (files.length === 0) throw new Error('No INDEXNOW_KEY and no <32-hex>.txt key file in public/');
  if (files.length > 1) console.warn(`Several key files in public/, using ${files[0]}`);
  const key = files[0].slice(0, -4);
  const body = readFileSync(join(PUBLIC_DIR, files[0]), 'utf8').trim();
  if (body !== key) throw new Error(`public/${files[0]} must contain exactly its own key`);
  return key;
}

// The bare host 301s to www; read either, but only ever submit www URLs.
function toWww(url) {
  return url.replace(/^https?:\/\/stevenfrato\.com(?=\/|$)/i, ORIGIN);
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'indexnow-submit/1.0' } });
  if (!res.ok) throw new Error(`GET ${url} -> HTTP ${res.status}`);
  return res.text();
}

function locs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) =>
    m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'"),
  );
}

async function collectUrls(sitemapUrl, seen = new Set()) {
  if (seen.has(sitemapUrl)) return [];
  seen.add(sitemapUrl);
  const xml = await fetchText(sitemapUrl);
  const entries = locs(xml);
  if (/<sitemapindex[\s>]/.test(xml)) {
    const nested = [];
    for (const child of entries) nested.push(...(await collectUrls(toWww(child), seen)));
    return nested;
  }
  return entries;
}

async function main() {
  const key = findKey();
  const raw = await collectUrls(SITEMAP_URL);
  const urls = [...new Set(raw.map(toWww))].filter((u) => u === ORIGIN || u.startsWith(`${ORIGIN}/`));
  const dropped = raw.length - urls.length;

  console.log(`Sitemap: ${SITEMAP_URL}`);
  console.log(`URLs: ${urls.length}${dropped > 0 ? ` (${dropped} duplicate or off-host dropped)` : ''}`);
  if (urls.length === 0) throw new Error('Sitemap yielded no URLs');

  if (DRY_RUN) {
    console.log(`Key: ${key} (keyLocation ${ORIGIN}/${key}.txt)`);
    console.log('First 5:');
    for (const u of urls.slice(0, 5)) console.log(`  ${u}`);
    console.log('Dry run: nothing submitted.');
    return;
  }

  let failed = false;
  for (let i = 0; i < urls.length; i += BATCH) {
    const urlList = urls.slice(i, i + BATCH);
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key, keyLocation: `${ORIGIN}/${key}.txt`, urlList }),
    });
    const text = (await res.text()).trim();
    const ok = res.status === 200 || res.status === 202;
    console.log(`Batch ${i / BATCH + 1}: ${urlList.length} URLs -> HTTP ${res.status}${ok ? ' (accepted)' : ''}${text ? ` ${text.slice(0, 300)}` : ''}`);
    if (!ok) failed = true;
  }
  if (failed) process.exit(1);
}

main().catch((err) => {
  console.error(`indexnow: ${err.message}`);
  process.exit(1);
});
