# SEO audit pull (`npm run seo:pull`)

One command pulls Google Search Console and Bing Webmaster data for www.stevenfrato.com and writes
a dated snapshot to `data/seo/snapshots/<YYYY-MM-DD>/`, with a readable `summary.md`. Snapshots hold
only aggregate search data (queries, pages, counts), no personal data and no credentials, so they
are committed. Run it every week or two and before and after any SEO change.

```bash
npm run seo:pull                  # about 30 seconds
npm run seo:pull -- --no-inspect  # skip URL Inspection (saves quota)
```

Running it twice on the same day overwrites that day's folder. The script has no dependencies
(Node 22+, `fetch` and `node:crypto`).

## Credentials (outside the repo, never committed)

| File | What | Set up in |
|---|---|---|
| `~/.config/stevenfrato/gsc-service-account.json` | Service account key for `gsc-reader@stevenfrato-seo.iam.gserviceaccount.com` ("Restricted" user on `sc-domain:stevenfrato.com`) | Google Cloud project `stevenfrato-seo` (no billing) |
| `~/.config/stevenfrato/bing.env` | `BING_WEBMASTER_API_KEY=...` | Bing Webmaster Tools > Settings (gear) > API access |

Both files must be mode 600 (the folder 700); the script refuses a key file other users can read.
Override the paths with `GSC_KEY_FILE` and `BING_ENV_FILE`, and the properties with `GSC_SITE`
(default `sc-domain:stevenfrato.com`) and `BING_SITE` (default `https://stevenfrato.com/`, the bare
host Bing registered; Bing returns the same data for the www URL).

The Bing key travels only in the request URL. Errors are scrubbed of it, and before finishing the
script scans the snapshot for the Bing key and the Google private key and fails if it finds either.

If a key leaks: Google, Cloud Console > IAM > Service accounts > gsc-reader > Keys, delete it and
create a new one; Bing, regenerate it under API access.

## What it pulls

**Google Search Console** (`gsc/`), web search, `dataState: final` (ends 3 days ago):

- Search analytics for the last 90 days (`web/current/`) and the 90 before (`web/prior/`), by
  query, page, query+page, device, country, date and search appearance.
- Discover, Google News, News, Image and Video totals and rows for the current window.
- Sitemaps and their status (`sitemaps.json`).
- URL Inspection (`url-inspection.json`) for 20 live URLs: home, `/market/`, the three county hubs,
  `/nj-seller-closing-costs/`, `/home-value/`, `/moving-to/`, `/about/`, `/contact/`, and the town
  pages with the most impressions. Also the 5 retired URLs with the most impressions, to see whether
  Google has followed their 301s. The API allows 2,000 inspections a day.
- AI features: the API has no AI Overviews or AI Mode appearance type. The script records every
  `searchAppearance` value and says in the summary if an AI-related one ever shows up.

**Bing Webmaster** (`bing/`): GetQueryStats, GetPageStats, GetRankAndTrafficStats, GetCrawlStats,
GetCrawlIssues and GetFeeds (sitemaps). Bing's `/Date(...)/` values are converted to `YYYY-MM-DD`.

**`totals.json`** holds the headline figures; the next run reads it for snapshot-over-snapshot deltas.

## Reading `summary.md`

- **Headline**: Google current vs prior 90 days, and Bing over the same 90 days.
- **Week over week**: last 7 days of final data against the 7 before.
- **Top queries / top pages**.
- **Striking-distance queries**: average position 8 to 20 with 5+ impressions, with the page that
  ranks. These are the cheapest wins: tighten the title and H1, answer the query on the page, link
  to it from related pages.
- **Retired URLs still earning impressions**: pages that 301 in `netlify.toml` but Google still
  shows. The redirect list is read from `netlify.toml`, so it stays current.
- **CTR outliers**: queries well below (or above) a rough CTR-by-position curve.
- **Indexing**: URL Inspection verdicts and Google's chosen canonical, plus sitemap status.
- **Bing vs Google**: totals, the date of Bing's latest data, crawl stats and issues, sitemaps, and
  the top Google queries with their Bing figures.

The canonical host is `https://www.stevenfrato.com`; the script normalises page URLs to it.
