# SEO strategy and 90-day backlog

*Written 6 Dec 2026. Owner: Steven Frato (NJ real estate agent, Real Broker, LLC, Licensed Real Estate Broker).*

**One goal: leads.** That means calls and texts to the cell, plus contact, checklist and town-matcher form
submissions from people in Burlington, Mercer and Camden County. Rankings and traffic count only as steps toward
those leads.

Rules that bind every item below (from `AGENTS.md` / `CLAUDE.md`): describe Steven only as a real estate agent; the
brokerage appears first and more prominently on anything that advertises; no commission talk; describe places, not
the people who live there (no "good schools", "family-friendly", "safe"); no seller's/buyer's/balanced labels; www is
the canonical host.

---

## 1. Diagnosis: what the Search Console exports say

Sources: GSC exports in `~/Downloads/stevenfrato*` (Performance, last 3 months = 5 Sep to 4 Dec 2026; Page
indexing to 29 Nov 2026; 404 and Crawled-not-indexed tables; Generative AI report), plus the current build.

### 1.1 Headline numbers (3 months, web search)

| Metric | Value |
|---|---|
| Clicks | **23** |
| Impressions | **6,857** |
| CTR | 0.34% |
| Mobile | 17 clicks / 4,020 impressions, avg position 12.4 |
| Desktop | 4 clicks / 2,794 impressions, avg position 18.4 |
| Generative AI surfaces | 6 clicks / 757 impressions (595 of them on the retired affordability calculator) |
| Indexed pages (29 Nov) | **275** indexed / 420 not indexed (was 213 / 417 on 12 Oct) |

### 1.2 Most of the visibility came from pages that no longer exist

When the impressions in the Pages export are grouped by URL type:

| URL group | Clicks | Impressions | Share | Status now |
|---|---:|---:|---:|---|
| `/tools/*` (calculators, estimator) | 11 | 4,190 | 59% | **Retired**, 301 to `/market/`, `/home-value/`, `/nj-seller-closing-costs/` |
| Middlesex town pages | 2 | 747 | 11% | **Retired**, 301 to `/market/camden-county/` |
| `/home-value/<town>/` | 0 | 181 | 3% | **Retired**, folded into market town pages |
| Town pages (kept) | 0 | 984 | 14% | Live |
| Home, about, guides, PA vs NJ | 7 | 381 | 5% | Live |
| County hubs and `/market/` | 0 | 268 | 4% | Live |
| Moving guides | 3 | 149 | 2% | Live |
| Compare, ZIP, price, listings | 0 | 172 | 2% | Live |

**About 72% of impressions and 13 of the 23 clicks came from URLs that now redirect.** Expect total
impressions in GSC to fall over the next 4 to 8 weeks as Google drops those URLs. That drop does not mean the
site is losing ground. The real baseline is the pages that are still live: **about 1,950 impressions and 10 clicks
a quarter.** Measure against that number (section 8).

### 1.3 The live pages already rank on page 1 to 2 and get no clicks

Town pages earned 984 impressions at positions 7 to 13 and **0 clicks**. Striking-distance pages (positions 5 to 15) that are still live:

| Page | Impr. | Pos. | Note |
|---|---:|---:|---|
| `/market/camden-county/cherry-hill/` (was under burlington-county) | 322 | 11.3 | Local content added in ee6d32a |
| `/market/burlington-county/moorestown/` | 278 | 13.5 | Local content added in ee6d32a; also 136 impr of "how much house can I afford in Moorestown" queries (pos 36) |
| `/pa-vs-nj/` | 149 | 13.4 | "compare mortgage rates and closing costs in NJ vs PA" ranked at 5.5 |
| `/market/mercer-county/` | 146 | 9.5 | County hub |
| `/market/` | 122 | 25.0 | Hub; too generic to rank |
| `/market/mercer-county/princeton/` | 44 | 11.3 | |
| `/moving-to/east-windsor/` | 41 | 8.0 | |
| `/moving-to/bordentown/` | 35 | 11.2 | **2 clicks, 5.7% CTR**: the best-converting guide |
| `/market/burlington-county/mount-laurel/` | 35 | 11.2 | |
| Mount Holly, Ewing, Hamilton, Princeton Junction, Willingboro, East Windsor, Evesham | 17 to 34 each | 6.9 to 9.6 | Page 1 already, 0 clicks |
| `/market/burlington-county/compare/mount-laurel-vs-moorestown/` | 19 | 6.5 | |

The pattern is low impressions per page and long, truncated titles (80+ characters with "December 2026"
in the middle), so the brand and the town both got cut off on mobile. Those titles are fixed on this branch (section 2).

### 1.4 Query demand worth chasing

| Cluster | Queries | Impr. | Weighted pos. | Where it should land |
|---|---:|---:|---:|---|
| NJ exit tax ("nj exit tax calculator" alone: 141 impr, 2 clicks) | 10 | 207 | 15.7 | `/nj-seller-closing-costs/` |
| Realty transfer fee / transfer tax / mansion tax calculators | 24 | 216 | 49.4 | `/nj-seller-closing-costs/` |
| Affordability (Moorestown accounts for 136 of it) | 21 | 255 | 31.9 | Town pages / first-time buyer content |
| Generic "home value estimator" | 37 | 970 | 25.6 | **Don't chase.** These are national head terms and Zillow/Redfin own them |
| PA vs NJ / Bucks County | 8 | 47 | 32.4 | `/pa-vs-nj/` |
| Middlesex towns (South Brunswick, Edison, Piscataway) | 15 | 331 | 17.3 | Out of service area by Steven's choice; let it go |
| NJ median/average home price | ~8 | ~55 | ~35 | `/market/` hub |
| Bordentown ("is bordentown nj a good place to live" pos 10.5) | 11 | 19 | 13.7 | `/moving-to/bordentown/` |
| Seller intent ("need to sell my house mercer county nj") | 6 | 16 | 48 | County hubs / seller checklist |

Takeaway: the seller-cost topics (exit tax, transfer fee) are the strongest demand the site can realistically win,
and they come from sellers, the highest-value lead. The town pages are second, and a local agent can actually
compete there.

### 1.5 Indexing

- **Discovered, currently not indexed: 335.** Google knows these URLs but hasn't spent crawl on them. On a
  young, low-authority site that usually means too many similar templated URLs and too few links pointing in.
- **Crawled, currently not indexed: 34.** 12 are still live pages: four ZIP pages (08540, 08543, 08629, 08638),
  six town pages (Riverside, West Trenton, Pemberton, Hightstown, Hamilton Square, Trenton) and two moving guides
  (Marlton, Robbinsville). The rest now redirect.
- **404: 14.** All 14 now have redirects in `netlify.toml`. Checked live: `/market/Evesham/` returns 301.
- **Page with redirect: 36.** Expected after the www and Middlesex changes. Nothing to fix; start "Validate fix" so
  GSC re-checks them.
- The sitemap has **228 URLs** (current build), of which **80 are ZIP pages**. Every ZIP page is self-canonical,
  although `CLAUDE.md` says ZIP pages canonicalise to the town page when the mapping is 1:1. Many of them repeat the town
  page's figures. This is the biggest open technical issue (T1).

---

## 2. Changes made on this branch (small, safe, built)

`npm run build` passes. All titles now fit within about 70 characters including " | Steven Frato", and every description fits within the 160-character cut-off.

| File | Change | Why |
|---|---|---|
| `src/pages/market/[county]/[townSlug].astro` | Title `Cherry Hill, NJ House Prices & Real Estate Market \| December 2026` (84 characters with brand) → `Cherry Hill, NJ Housing Market & Home Values (Dec 2026)` (70) | Town and brand were being cut off; puts "housing market" (the query wording, e.g. "cherry hill housing market") first. Affects all town pages |
| `src/pages/market/[county].astro` | Same pattern for county hubs (85 → 72) | Mercer County hub: 146 impr at 9.5, 0 clicks |
| `src/pages/moving-to/[townSlug].astro` | Title `Moving to X, NJ (2026): Living There & Buying a Home`; description no longer leads with "schools" | Matches "is X a good place to live" intent; keeps the description away from school-quality framing (Fair Housing) |
| `src/pages/nj-seller-closing-costs.astro` | Title leads with "NJ Exit Tax" | Exit tax is the largest query cluster (207 impr, the only queries with clicks besides Bordentown) |
| `src/pages/pa-vs-nj.astro` | `PA vs NJ: Taxes & Closing Costs When Buying a Home` | Matches "pa vs nj", "nj or pa", and the NJ-vs-PA closing costs query ranked at 5.5 |
| `src/pages/index.astro`, `about.astro`, `contact.astro` | "Realtor" → "real estate agent"; home title names all three counties (was Burlington only); descriptions name Real Broker, LLC and label the phone "Cell" | `AGENTS.md` lists the allowed descriptions and "Realtor" isn't one of them (it's also a NAR trademark). N.J.A.C. 11:5-6.1(d) requires each phone number to be identified; the description is what shows in search results |
| `src/components/Header.astro`, `Footer.astro`, `src/pages/listings.astro` | `/contact` → `/contact/`, `/privacy` → `/privacy/` | Every page linked to a 301. GSC even logged `/contact` as a separate URL |
| `src/data/town-guides.ts` | "Families are encouraged to review…" → "Current district data is available…"; removed "small district with strong community involvement" (Bordentown) | Fair Housing: addressing "families" and describing a community's people are the steering signals `AGENTS.md` bans |

---

## 3. Technical fixes still open (proposals)

Ordered by expected lead impact.

| # | Fix | Effort | Notes |
|---|---|---|---|
| **T1** | **Consolidate ZIP pages into town pages.** For each ZIP that maps to exactly one town, set `canonical` to the town URL and drop it from the sitemap, or 301 it. Keep ZIP pages only where a ZIP spans several towns and the page adds a comparison | M | Cuts the number of near-duplicate URLs Google has to evaluate (helps the 335 "discovered" pages), and concentrates signals on the town pages that actually rank. Update `CLAUDE.md`, which describes behaviour the code doesn't have |
| T2 | **Data check: five ZIPs share an identical median sale price of $449,769** (08520 East Windsor, 08077, 08002 and 08034 Cherry Hill, 08035 Haddonfield), even though their other fields differ. 08035 also shows −25% YoY on 22 sales | S | It may be a real artefact of the 3-month rolling median, or a pipeline bug in `data/scripts/update-market-data.ts`. Wrong figures on a page that claims to give "local sales data" undermine trust and helpful-content signals. Verify before deepening those pages |
| T3 | **Manahawkin (08050) is filed under `/market/burlington-county/`**, but it's in Ocean County (Stafford Twp) | S | **Done (S4, Dec 2026):** removed (town mapping and the 08050 row in `zipcodes.json`); its URLs 301 to `/market/burlington-county/`. Same check for thin military-base pages (Joint Base MDL, Fort Dix, Jobstown) |
| T4 | Add `lastmod` to the sitemap (the data update date for market pages, the git date for guides) | S | No URL has `lastmod` today. Bing and IndexNow use it, and it shows Google which pages actually changed |
| T5 | In GSC, start **Validate fix** on "Not found (404)" and "Page with redirect"; resubmit `sitemap-index.xml` | XS | Steven, in the GSC UI |
| T6 | The 12 live crawled-not-indexed pages: add a unique local paragraph and FAQ to each town page (see 4.2), or noindex the ones that are too small to have real data (fewer than 10 sales) | M | Thin pages hold back how Google rates the whole site |
| T7 | Run `npm run indexnow` after this branch deploys (titles changed on about 110 pages) | XS | Per `CLAUDE.md` |
| T8 | Contact page FAQ still says "find a good realtor" and "licensed NJ realtor" | XS | **Done (S4):** Steven is a NAR member; the FAQ now says "real estate agent" and uses "Steven Frato, REALTOR®" as his designation |

---

## 4. Content plan

Principle: deepen the pages that already rank on page 1 to 2 before writing new ones. Every new paragraph must
describe places, prices and process, never residents, and must not invent facts about Steven.

### 4.1 Seller-cost hub: `/nj-seller-closing-costs/` (highest priority)

Demand: 207 exit-tax impressions at position 15.7 plus 216 transfer-fee and mansion-tax impressions at position 49.

- Add an **"NJ exit tax" H2 section** that answers "how much is the NJ exit tax", "is it a tax or a prepayment", "who
  is exempt (primary residence, GIT/REP-3)". Cite the NJ Division of Taxation forms and verify every figure against them
  before publishing.
- Add a **realty transfer fee table by price band** and a short "mansion tax (1% buyer fee over $1M)" section,
  including a worked example at the county medians already on the site.
- **Proposal for Steven:** a small inline transfer-fee and exit-tax estimator on this page. 54 of the 204 queries
  include the word "calculator", and the retired proceeds calculator was the page that earned clicks. A
  calculator on the guide page is a different decision from bringing back `/tools/`. Steven retired the tools, so he decides.
- CTA: "Selling? Get a net-proceeds estimate for your address": contact form plus the seller checklist.

### 4.2 Town pages to deepen first

Use the Cherry Hill / Moorestown `town-local.ts` pattern (local housing stock, commute, what sold recently, an FAQ):

1. **Mount Laurel**: 35 impr at 11.2; also appears in two comparison pages
2. **Princeton**: 44 impr at 11.3; also has ZIP pages 08540 and 08543 competing with it (T1)
3. **Hamilton / Mercerville / Hamilton Square**: 24 impr at 8.3; Hamilton Square is crawled-not-indexed
4. **Ewing**: 32 at 9.2
5. **Mount Holly**: 34 at 8.9
6. **East Windsor / Hightstown**: 20 at 6.9 plus the moving guide (41 at 8.0); Hightstown is crawled-not-indexed
7. **Evesham / Marlton**: 17 at 7.5; the Marlton guide is crawled-not-indexed

For Moorestown specifically: the 136 impressions of "how much house can I afford in Moorestown" are worth one FAQ
entry that explains what a median-priced Moorestown home involves (price, NJ transfer fee, property tax as a
share of value) and points to a lender conversation. No invented rates or income rules.

Also: **Mercer County hub** (146 at 9.5). Add a short "towns in Mercer County at a glance" table that links to each
town page. That helps both rankings and internal linking.

### 4.3 New guides (search demand plus lead fit)

| Guide | Evidence | Lead magnet it feeds |
|---|---|---|
| **First-time home buyer in NJ**: who qualifies, NJHMFA programs, what closing costs look like | "what qualifies as a first time home buyer in nj" (pos 16), "buying a house in nj for the first time", "new jersey home buying process" | `/first-time-buyer-checklist/` |
| **Selling a house in NJ: step by step**, including attorney review, CO/smoke certificate by town, and timing | "need to sell my house mercer county nj", "best time to sell a house in nj" | `/first-time-seller-checklist/` |
| **PA vs NJ closing costs at the same price** (extend `/pa-vs-nj/` rather than adding a new page) | 149 impr at 13.4; the "same home price" query ranks at 5.5 | Contact |
| **Bordentown**: add an FAQ "What is it like to live in Bordentown?" to the guide, describing the place (river, downtown, commute, housing stock) | Best-CTR guide (5.7%); "is bordentown nj a good place to live" at 10.5 | Town matcher |

Don't do: generic "home value estimator" pages, Middlesex towns, North Jersey towns (Kinnelon showed up), or
"is X safe" content (Fair Housing).

---

## 5. Internal linking plan

Current state: every page links to the same eight footer town pages plus `/pa-vs-nj/` and
`/nj-seller-closing-costs/`. Town pages link to 2 or 3 neighbours and their moving guide. `/areas/` links to 91 market URLs.

1. **Guides → towns:** `/nj-seller-closing-costs/` and `/pa-vs-nj/` link to the three county hubs and the top
   eight town pages in body copy ("what homes sell for in Cherry Hill"), not only in the footer.
2. **Town → guides:** each town page's seller FAQ links to the exit-tax section with an anchor
   (`/nj-seller-closing-costs/#exit-tax`) and to the seller checklist.
3. **County hub → every town** via the at-a-glance table (4.2).
4. **Moving guide ↔ town page:** already linked both ways; keep it that way.
5. **Rotate the footer town list** toward the striking-distance towns from 1.3 (Mount Holly, Ewing, Hamilton,
   East Windsor) instead of only the highest-priced towns. Site-wide links are the strongest internal signal
   available.
6. Once T1 lands, ZIP pages link up to their town page and are no longer link targets themselves.

---

## 6. Local SEO

### 6.1 Google Business Profile (none yet; the single biggest local lever)

1. Create the profile at business.google.com as a **service-area business**. Hide the address; Steven publishes no
   office address. Verification still needs a mailing address. Set service areas to Burlington County, Mercer County and Camden County.
2. **Primary category:** Real estate agent.
3. **Name:** Google requires the real-world name with no keywords. Use the name exactly as on his license and
   business card (see Q2 on how the brokerage must appear).
4. **Description:** open with "Real Broker, LLC, Licensed Real Estate Broker" and Steven's licensed name, the counties
   served, buyers and sellers. Nothing about commission, no market labels, nothing about residents.
5. **Phone:** the cell, the same number as `src/data/contact.ts`. Website: `https://www.stevenfrato.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp`
   so GBP leads show up separately in Matomo.
6. Photos: the headshot (unretouched, as on the site) and closed listings Steven has the rights to.
7. **Reviews:** after every closing, send the review link. Reply to every review. Never offer anything in exchange.
8. Post weekly: a new listing, a sold result, or a link to the newest guide.

### 6.2 NAP and citations

One identical record everywhere: **name, "Real Broker, LLC", phone with its label (Cell), website (www), no street address.**
Brokerage first wherever the platform allows.

Priority list: Google Business Profile, Bing Places (can import from GBP), Apple Business Connect, Zillow agent profile, Realtor.com
agent profile, Homes.com, the Real Broker agent directory page (ask Real to link to the www site), Facebook business page,
LinkedIn, Nextdoor business page, Yelp. Check each existing profile for an old brokerage name or the bare
`stevenfrato.com` host and correct it.

---

## 7. Link earning (realistic for a solo agent)

1. **Quarterly local market notes to local press**, using the site's own monthly county figures. Send a short email
   with three numbers and a quote to Burlington County Times, TAPinto, Patch and NJ.com local desks, and link the county
   page as the source. Many outlets credit the source with a link.
2. **Journalist query services** (Qwoted, Featured, Help a B2B Writer). Answer NJ real estate questions about exit tax,
   transfer fee, and PA vs NJ. 15 minutes a week.
3. **Local sponsorships and memberships Steven actually has or takes on** (youth sports, a town event, a regional chamber):
   the sponsor page usually links out. Only list ones that are real.
4. **Professional partner resource pages**: a real estate attorney, lender or inspector he works with links to the
   exit-tax guide as a client resource, and Steven's guide credits them. One link each, relevant, no link schemes.
5. **Answer local questions in public**, under his own name, where it's allowed: town Facebook groups and r/newjersey.
   Link only when the guide directly answers the question.

---

## 8. Measurement

### 8.1 Weekly (Mondays, about 15 minutes)

**GSC**, Performance, last 7 days compared with the previous 7:
- **Live-pages segment:** add the page filter "Custom (regex)" and exclude
  `/tools/|/middlesex-county/|/home-value/[a-z]` to see the baseline from 1.2 (about 1,950 impressions and 10 clicks a quarter).
- Clicks and CTR for the five pages whose titles changed: Cherry Hill, Moorestown, Mercer County, `/nj-seller-closing-costs/`, `/pa-vs-nj/`.
- Queries containing `exit tax` and `transfer`: position trend.
- Page indexing: indexed count (275 on 29 Nov) and "Discovered, not indexed" (335).

**Bing Webmaster Tools**: clicks and impressions, plus the IndexNow submission status after each deploy.

**Matomo (idSite 27), the number that matters:** lead events (form submits per form, `tel:`/`mailto:` clicks) **by landing page
and channel = organic search**. Track it in a simple sheet with columns week, organic sessions, organic leads,
and top landing page per lead.

### 8.2 Monthly
- Top 20 queries by impressions at positions 5 to 20, which become next month's page to deepen.
- GBP Insights once the profile exists: calls, website clicks, direction requests (expect zero on the last one for a service-area business).
- Review count.

### 8.3 Targets (90 days, by 6 Mar 2027)

| Metric | Baseline | 90-day target |
|---|---|---|
| Indexed pages | 275 of about 700 known URLs | At least 80% of sitemap URLs indexed (sitemap shrinks after T1) |
| Live-pages clicks | about 10 per quarter | 60+ per quarter |
| Live-pages CTR | about 0.5% | 1.5% |
| Exit-tax cluster average position | 15.7 | Top 10 |
| GBP | none | Verified, 5+ reviews |
| Organic leads (Matomo) | not measured | Measured weekly, at least 1 a month |

---

## 9. 30/60/90-day roadmap

### Days 1 to 30 (to 5 Jan 2027): fix and measure
- [x] Title/meta fixes, Fair Housing copy fixes, nav links without a redirect (this branch)
- [ ] Deploy, run `npm run indexnow`, resubmit the sitemap, Validate fix on 404 and redirects (T5, T7)
- [ ] Set up the GSC live-pages filter and the Matomo organic-leads sheet (8.1)
- [ ] **Create and verify the Google Business Profile** (6.1); Bing Places import
- [ ] Clean up citations on Zillow, Realtor.com and Homes.com, plus the Real Broker directory link (6.2)
- [ ] T2 data check on the shared $449,769 median; T3 Manahawkin decision
- [ ] Exit-tax and transfer-fee sections on `/nj-seller-closing-costs/` (4.1)

### Days 31 to 60 (to 4 Feb 2027): consolidate and deepen
- [ ] T1: ZIP pages canonicalise or redirect to their town pages; update `CLAUDE.md`
- [ ] T4: sitemap `lastmod`
- [ ] Local content and FAQ for Mount Laurel, Princeton, Hamilton and Ewing (4.2); Mercer County at-a-glance table
- [ ] Internal linking 1 to 3 (section 5)
- [ ] First quarterly market note to local press (7.1); start journalist queries (7.2)
- [ ] Ask the first 5 past clients for GBP reviews

### Days 61 to 90 (to 6 Mar 2027): expand
- [ ] First-time buyer NJ guide and NJ selling process guide, each tied to its checklist (4.3)
- [ ] Extend `/pa-vs-nj/` with closing costs at the same price
- [ ] Local content for Mount Holly, East Windsor/Hightstown and Evesham/Marlton
- [ ] Rotate the footer town list (5.5)
- [ ] Decision on the inline estimator for the closing-costs page (4.1)
- [ ] 90-day review against 8.3; pick the next 5 pages from the striking-distance report

---

## 10. Questions for Steven

- **Q1.** Is Steven a NAR member (allowed to use "REALTOR®")? **Answered: yes (Dec 2026); used as his designation in S4.** The site no longer uses "Realtor" to describe
  him in titles. The contact FAQ still uses it as a search phrase.
- **Q2.** How does Real Broker want the brokerage shown on Google Business Profile and other citation sites, given
  11:5-6.1(b)1 (brokerage more prominent than the salesperson)? Ask Real's compliance team before creating the profile.
- **Q3.** Manahawkin page: keep (does he serve Ocean County?) or remove? **Answered: remove (done in S4).**
- **Q4.** An inline transfer-fee / exit-tax estimator on the closing-costs guide: yes or no? **Answered: yes, one (done in S4).**
