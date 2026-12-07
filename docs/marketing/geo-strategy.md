# Generative AI engine optimization (GEO) strategy

How to get Steven Frato and stevenfrato.com named and cited by AI answer engines: Google AI
Overviews and AI Mode, ChatGPT search, Perplexity, Microsoft Copilot (Bing) and Claude.

Written Dec 6, 2026. Re-check the baseline numbers monthly (see "Measuring AI visibility").

**Ground rules for everything below.** These come from `AGENTS.md` and `CLAUDE.md` and apply to
anything an AI engine might quote:

- Steven is a New Jersey real estate agent (license title: Real Estate Salesperson) with Real
  Broker, LLC, Licensed Real Estate Broker. Never "analyst" or anything like it.
- Never invent a fact: no reviews, awards, years in business, sales counts or client quotes.
  An AI engine will repeat whatever we publish, so a made-up claim spreads.
- No market-type labels (seller's/buyer's/balanced) and no commission talk. Fair Housing: describe
  places, not the people who live there.

---

## 1. Where we stand (baseline)

### Google Search Console, Generative AI report (Sep 5 to Dec 4, 2026)

Source: the export in `~/Downloads/stevenfrato-aiperformance/` (Search type: Web, last 3 months).

| Month | Impressions | Clicks |
|---|---:|---:|
| Sep 2026 (from Sep 5) | 361 | 1 |
| Oct 2026 | 247 | 1 |
| Nov 2026 | 136 | 2 |
| Dec 2026 (to Dec 4) | 13 | 2 |
| **Total** | **757** | **6** |

- 735 of the 757 impressions were in the US. Mobile and desktop split almost evenly (374 and 380).
- **630 of the 763 page-level impressions (83%) were on `/tools/` pages**: 595 on
  `/tools/affordability-calculator/` alone, plus 25 on the proceeds calculator. The tools were
  retired in Dec 2026 and now 301 to `/market/` and `/nj-seller-closing-costs/`.
- The rest is spread thin: `/pa-vs-nj/` 42, `/moving-to/east-windsor/` 12, a retired Middlesex
  town page 10, `/moving-to/bordentown/` 9, `/market/mercer-county/` 8. No town market page
  had more than 5.
- Impressions were falling before the tools came down (361, then 247, then 136), and they will
  now fall further: the page that earned most of them no longer exists.

**What this tells us.** Google's AI features picked the site up for one generic question type
("how much house can I afford in NJ") and almost never for what the site is actually about: town
prices in Burlington, Mercer and Camden, and Steven as a local agent. The goal is to move AI
visibility onto those pages and onto Steven's name.

### What the site already gets right

- **Crawler access.** `robots.txt` allows everything except `/api/`, so GPTBot, OAI-SearchBot,
  ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot, Google-Extended, Applebot and Bingbot
  can all read every public page. Pages are prerendered HTML, so no bot needs to run JavaScript.
  Keep it this way; do not add AI-bot blocks.
- **Canonical host** is consistently `https://www.stevenfrato.com`. IndexNow pings Bing (and so
  Copilot) after each data deploy.
- **`/llms.txt`** exists and is accurate.
- **Original, local data.** About 87 town pages, 84 ZIP pages and 3 county pages, each with
  Redfin figures and a FAQ with FAQPage schema. Few local agents publish this.
- **Entity basics are consistent.** Every page carries the same name, license number, brokerage
  and the three counties, through `BrandLockup` and the footer.

### Gaps found

| Area | Finding | Status |
|---|---|---|
| Schema bug | Town pages' Dataset `url` was built from the town name (`/market/Moorestown/`), a URL that does not exist. That is why `netlify.toml` carries 114 `/market/<Town>/` redirects. | **Fixed** in this change |
| Schema accuracy | LocalBusiness `geo` pointed at 40.0583, -74.4057, which is in Ocean County, outside all three counties served. Every Dataset carried the same central-NJ coordinate. | **Fixed**: removed (service-area agent, no office) |
| Schema accuracy | Counties were typed as `City` in `areaServed`. | **Fixed**: `AdministrativeArea`, inside New Jersey |
| Entity | No stable `@id`, no license credential in schema, `sameAs` listed only LinkedIn although the site links Steven's Instagram. | **Fixed** |
| Entity | WebSite schema still promised "free calculators". | **Fixed** |
| Answer shape | County FAQ questions were keyword fragments ("Home prices in Burlington County NJ?") and printed "N/A" when a figure was missing. | **Fixed**: real questions, missing figures left out, Redfin named |
| Answer shape | Town FAQ "Moorestown NJ houses for sale?" | **Fixed**: "How many homes are for sale in Moorestown, NJ?"; the price answer now names Redfin and the ZIP |
| Freshness | The site deliberately showed no data date (`src/data/dataSource.ts`). AI engines prefer dated figures and often skip undated ones. | **Done (Dec 2026):** Steven reversed the no-dates rule, see P1 #1 |
| Entity | No Google Business Profile linked; no third-party profiles in `sameAs`. | Proposal, P2 |
| Third-party mentions | None found in the repo. | Proposal, P3 |
| Lost demand | The affordability calculator earned 79% of AI impressions and is gone. | Proposal, P1 |

---

## 2. Changes made in this branch

All build cleanly (`npm run build`) and pass `npm run test:backend`.

1. **`src/utils/schema.ts`**
   - `generateMarketDataSchema()` takes an explicit `url`. Town pages pass their canonical
     `/market/<county>-county/<town>/` URL. After the build, no Dataset in `dist/` points at a
     capitalised or nonexistent `/market/` URL.
   - Dataset: dropped the fixed geo point; added `isBasedOn` Redfin Data Center; `creator`
     points at Steven's `@id`.
   - RealEstateAgent: `@id` `https://www.stevenfrato.com/#agent`, a one-line description in the
     approved wording, and `hasCredential` (NJ Real Estate Salesperson License #2567370,
     recognised by the NJ Real Estate Commission). These facts are already on every page.
   - `areaServed` (agent and LocalBusiness): the three counties as `AdministrativeArea`.
   - `sameAs`: LinkedIn plus the Instagram account the site already links
     (`first-time-seller-checklist`).
   - LocalBusiness: removed the wrong `geo`.
   - WebSite description: no longer mentions the retired calculators.
2. **`src/pages/market/[county]/[townSlug].astro`**: passes the Dataset URL; FAQ wording above.
3. **`src/pages/market/[county].astro`**: county FAQ rewritten as real questions; answers skip
   missing figures instead of printing "N/A" and name Redfin.
4. **`public/llms.txt`**: added "Key facts" (name, license title, brokerage, area, profiles) and
   "How the market figures work" (Redfin, monthly county figures, three-month ZIP figures, URL
   patterns, and a request to credit Redfin and link the page).

**Resolved (Dec 2026):** Steven works by appointment as a service-area agent, so the
`openingHoursSpecification` (Mon to Fri 9 to 6, Sat 10 to 4) and `priceRange: '$$'` were removed
from all schema, with no replacements.

---

## 3. Prioritized actions

Effort: S = under an hour, M = a day, L = several days. "Who" says whether it needs Steven.

### P1: do next

| # | Action | Why | Effort | Who |
|---|---|---|---|---|
| 1 | **Done (Dec 2026): Option A chosen.** Steven reversed the no-dates rule. Market pages (county, town, ZIP, price-range, compare, `/market/`, `/home-value/`) show the period in a caption from `period_end`/`period_months`, and the Dataset schema carries `temporalCoverage` and `dateModified` (Redfin's `last_updated`); helpers in `src/data/dataSource.ts`. ~~**Decide on a data date.** Option A (recommended): show "Redfin figures through <Month YYYY>" on market pages and add `dateModified` / `temporalCoverage` to the Dataset schema, driven by `period_end` in the processed JSON. Option B: keep the no-dates rule and accept the cost.~~ | AI engines and Google weigh recency; "median sale price is $X" with no period is harder to cite than "$X for the three months through October 2026". The original worry (looking stale when a refresh slips) is handled by showing the period the data *covers*, which is never wrong, rather than a "last updated" stamp. | S once decided | Steven decides |
| 2 | **Build an NJ affordability guide** (`/nj-home-affordability/` or similar): a static, answer-shaped page, "How much house can I afford in Burlington, Mercer or Camden County?", using only figures the site already has (county and town median sale prices) and clearly sourced public facts (NJ property tax is set locally and published by the NJ Division of Taxation). No calculator, no invented rates. Point the `/tools/affordability-calculator/*` redirect at it. | Recovers the one query family where Google's AI already chose us (595 impressions in 3 months). | M | Agent drafts, Steven reviews |
| 3 | **Put a 40 to 60 word answer at the top of each town page** in plain prose, for example: "The median sale price in Moorestown, NJ (ZIP 08057) was $X over the latest three months, according to Redfin. Homes sold in a median of N days. Steven Frato, a real estate agent with Real Broker, LLC, serves Moorestown and the rest of Burlington County." Generated from the data, skipped field by field when missing. | This is the passage AI engines lift. Today the figures sit in cards that read poorly as text. | M | Agent |
| 4 | **Check the `/about/` page for entity clarity**: the first paragraph should say, in one sentence, who Steven is, his license title, brokerage and counties, and link the LinkedIn and Instagram profiles. Add `ProfilePage` schema with `mainEntity` → `#agent`. | AI answers to "who is Steven Frato" draw from the about page and profiles. | S | Agent, Steven approves copy |

### P2: next month

| # | Action | Why | Effort | Who |
|---|---|---|---|---|
| 5 | **Google Business Profile** (service-area, no address shown) under Steven's name with the Real Broker, LLC affiliation, the three counties as service areas, and the site URL. Then add its URL to `SAME_AS` in `schema.ts`. Real reviews only, requested from real clients. | Gemini, AI Mode and local AI answers lean on the Business Profile and Knowledge Graph. | S to set up | Steven (account owner) |
| 6 | **Claim the agent profiles that already exist** on Zillow, Realtor.com, Homes.com and Real's own agent directory, with the same name, license title, brokerage, phone and site URL. Add each to `SAME_AS` once claimed. | AI engines cite third-party profiles far more than an agent's own site; consistent details let them join the profiles into one entity. | S each | Steven |
| 7 | **Bing Webmaster Tools**: confirm the site is verified (the verification file is in the repo), submit the sitemap, and turn on the AI Performance report. | Copilot answers come from Bing's index. | S | Steven or agent with access |
| 8 | **Tighten comparison pages** (`/market/<county>/compare/<pair>/`): open with a one-paragraph verdict-free summary and a side-by-side table (median price, days on market, inventory) with the source named. | "X vs Y" questions are among the most-cited formats, and the site has 14 of these pages. | M | Agent |
| 9 | **Add `Article` schema with `author` → `#agent` and `dateModified`** to the guides (`/nj-seller-closing-costs/`, `/pa-vs-nj/`, moving guides), with a visible "Reviewed <Month YYYY>" line. The closing-costs page states legal fee figures, so a review date matters. | Authorship and dates are what AI engines check before citing a cost figure. | S | Agent |

### P3: ongoing

| # | Action | Why | Effort | Who |
|---|---|---|---|---|
| 10 | **Local third-party mentions, earned honestly**: a monthly short market note (figures plus source) offered to local outlets and town Facebook groups, answers in r/newjersey and town subreddits when someone asks about a town Steven serves (disclose he is an agent), a chamber of commerce listing. | Third-party mentions drive most brand citations in ChatGPT and Perplexity. Never post fake reviews or sock-puppet comments. | Ongoing | Steven |
| 11 | **YouTube or Instagram Reels on town figures**, with the town name and "Redfin" spoken and in the caption, linking the town page. | Google AI Overviews often cite YouTube; captions are indexable text. | Ongoing | Steven |
| 12 | **Retire the `/market/<Town>/` redirects** in `netlify.toml` after about 6 months, once GSC shows no traffic to them. The schema no longer generates those URLs. | Housekeeping. | S | Agent |
| 13 | **Keep `llms.txt` current** whenever a page type is added or retired (it is not generated). | Stale links waste an AI crawler's visit. | S | Agent |

### Things not to do

- Do not write separate "AI versions" of pages or mass-produce thin pages. Google treats that as
  scaled content abuse, and it does not help other engines either.
- Do not block AI crawlers. If Steven ever wants to opt out of model *training*, block only
  training crawlers (`CCBot`, `Google-Extended` for Gemini training) and keep the search crawlers
  (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, `Bingbot`, `Googlebot`).
  Note that blocking `Google-Extended` does not remove the site from AI Overviews, which use
  Googlebot.
- Do not feed AI ad or listing tools the old "analyst" wording, and remove it from any output
  (see `AGENTS.md`).

---

## 4. Measuring AI visibility

Track these monthly, in one sheet, starting from the baseline in section 1.

### Google Search Console: Generative AI report

- Where: Search Console → Performance → the Generative AI search type (the report the baseline
  export came from). Export Chart, Pages, Countries and Devices for the last 3 months.
- Watch: total impressions and clicks; **share of impressions on `/market/` town and county pages**
  (baseline: about 5%, roughly 40 of 763); share on guides; new pages appearing.
- Target for Mar 2027: impressions back above the Nov 2026 level (136 a month) with most of them
  on market and guide pages rather than one retired tool.
- Also compare against the normal Web performance report for the same pages. If a page ranks
  but never shows in the AI report, its opening passage is the first thing to rewrite.

### Bing Webmaster Tools: AI Performance

- Where: Bing Webmaster Tools → AI Performance. It reports how often the site's pages are cited
  in Copilot and Bing AI answers, which pages, and the queries that led to the citation.
- Watch: citations per month, cited pages, and the query list (it shows which questions Copilot
  thinks we answer). Use those queries in the manual checks below.
- After each data deploy the IndexNow step already tells Bing about the change; confirm the
  submissions are accepted in Webmaster Tools → IndexNow.

### Manual prompt checks (monthly, about 30 minutes)

Run each prompt in ChatGPT (search on), Perplexity, Google (AI Overview or AI Mode), Copilot and
Claude (web search on), in a logged-out or fresh session. Record for each: was stevenfrato.com
cited (which URL), was Steven named, was he described correctly (real estate agent, Real Broker,
LLC), and who was cited instead.

Entity:
1. Who is Steven Frato real estate?
2. Steven Frato Real Broker NJ
3. Real estate agent in Burlington County NJ
4. Real estate agent in Mercer County NJ
5. Real estate agent in Camden County NJ

Town figures (rotate towns each month):
6. What is the median home price in Moorestown NJ?
7. How long does it take to sell a house in Hamilton NJ?
8. How many homes are for sale in Cherry Hill NJ?
9. Bordentown NJ housing market
10. Robbinsville vs East Windsor for buying a house

Guides:
11. How much are seller closing costs in New Jersey?
12. What is the NJ realty transfer fee?
13. Moving from Pennsylvania to New Jersey, what costs more?
14. How much house can I afford in Burlington County NJ?
15. What is it like living in Bordentown NJ?

**Red flags to fix immediately:** Steven described as an analyst or with any past career; the
brokerage missing or wrong; a figure attributed to the site that the site does not publish.
Correct the source (site copy, profile, `llms.txt`) and note the date.

### AI referral traffic (Matomo)

In Matomo (idSite 27) → Acquisition → Websites, filter referrers for `chatgpt.com`,
`perplexity.ai`, `copilot.microsoft.com`, `bing.com/chat`, `gemini.google.com` and `claude.ai`.
Count visits and leads (form submissions) from each. Google AI Overview clicks are not separable
from normal Google traffic in Matomo; use the GSC report for those.

### Monthly log template

| Month | GSC AI impressions | GSC AI clicks | % on market pages | Bing AI citations | Prompts where cited (of 15) | Prompts where Steven named correctly | AI referral visits | Leads from AI referrals | Notes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Sep 5 to Dec 4, 2026 (baseline) | 757 | 6 | ~5% | not yet set up | not yet run | not yet run | not yet measured | not yet measured | 79% on the retired affordability calculator |
