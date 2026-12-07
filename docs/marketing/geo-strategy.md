# Generative AI engine optimization (GEO) strategy

Reviewed December 6, 2026. Scope: Google AI Overviews/AI Mode, ChatGPT search,
Perplexity, Microsoft Copilot/Bing and Claude web search.

**Real Broker, LLC, Licensed Real Estate Broker. Steven Frato, Real Estate Salesperson,
NJ License #2567370**, serves Burlington, Mercer and Camden Counties, New Jersey.
Use this identity consistently in public copy, profiles and source attribution. Keep the
brokerage first and more prominent through `BrandLockup`. Describe Steven only as a New Jersey
real estate agent or by his license title. Never invent reviews, awards, experience or sales
counts. Describe places, not residents; avoid school-quality and demographic claims. Follow
`AGENTS.md` and `CLAUDE.md` for all website and advertising restrictions.

## Objective and evidence limits

Make useful local pages retrievable and accurately cited, and have Steven identified correctly.
A source link, a name mention, an agent recommendation and a lead are separate outcomes.
None guarantees the next. Prioritize reliable public answers over special files or speculative
ranking tricks. Google's [AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
says normal SEO remains applicable; no special AI markup or `llms.txt` is required or used by
Google Search. Schema should reflect visible facts, not promise AI citations.

The ai-seo skill informed this review, but its claims that Google has no dedicated AI report
and that training bots are necessary for search visibility are superseded by current official
documentation below. Do not reuse its percentage uplift claims as forecasts for this site.

Inputs reviewed: the five CSVs in `~/Downloads/stevenfrato-aiperformance/`, `public/llms.txt`,
`public/robots.txt`, `src/utils/schema.ts`, `src/data/contact.ts`, `src/data/dataSource.ts`,
`BaseLayout.astro`, about and market page templates, processed market JSON and `netlify.toml`.
No authenticated GBP, Bing, Matomo or live AI-answer audit was performed. Profile ownership,
external mentions and production crawler access remain unverified. Repository absence of a
profile URL is not evidence that the profile does not exist.

## Baseline: supplied GSC Generative AI export

`Chart.csv` covers September 5–December 4, 2026; `Filters.csv` says Web (text-based), last
3 months. The task identifies this as the Generative AI export; the CSV filter alone does
not prove that report context. Preserve the report title, property and filters with future
exports. There is no query export here, so **do not infer the actual prompts from page URLs**.

| Period | Impressions | Clicks |
|---|---:|---:|
| September 5–30 | 361 | 1 |
| October | 247 | 1 |
| November | 136 | 2 |
| December 1–4 | 13 | 2 |
| Total | 757 | 6 |

Computed by summing `Chart.csv` by month. `Pages.csv` totals 763 impressions and 6 clicks;
page and property aggregation differ, so use each table's denominator consistently:

- Affordability calculator: 595 page impressions and 2 clicks, **78.0% of page impressions**.
  The numerical ratio to the chart total is 78.6%, but is not an additive page share.
- All `/tools/` pages: 630/763 = **82.6%** of page impressions, 3 clicks.
- All `/market/` URLs: 42/763 = **5.5%**, 0 clicks, including obsolete routes.
- `/pa-vs-nj/`: 42 impressions, 1 click; Bordentown moving guide: 9, 1 click;
  East Windsor moving guide: 12, 0 clicks; Mercer county hub: 8, 0 clicks.
- Countries: US 735/757 impressions. Devices: mobile 374, desktop 380, tablet 3.

Visibility is concentrated on retired tools. `netlify.toml` redirects the affordability route
via `/tools/*` to `/market/`; the proceeds tool goes to `/nj-seller-closing-costs/`, and the
home-value estimator to `/home-value/`. Retirement can disrupt visibility, but its future
magnitude is unknown. September and December are partial months; use equal completed windows
for subsequent comparisons. The baseline includes Middlesex and incorrectly located Cherry
Hill URLs, now redirected; separate legacy demand from active Burlington/Mercer/Camden pages.

## Site assessment

| Area | Repository evidence | Next step |
|---|---|---|
| Entity clarity | Shared contact constants, brokerage lockup and county list. Agent schema has stable `#agent`, license credential, LinkedIn and Instagram `sameAs`; counties are `AdministrativeArea`. | Audit actual external profiles against these facts. Do not add guessed GBP/profile links. |
| Entity modeling | Global schema emits both RealEstateAgent and LocalBusiness with different IDs; `worksFor` is attached to a business type; brokerage uses `RealEstateOrganization`. LocalBusiness declares hours and `$$` without supporting evidence in the reviewed inputs. | Validate Schema.org types/properties; consider a separate Person with `jobTitle: Real Estate Salesperson` and `worksFor` Organization, retaining a distinct service business only if appropriate. Connect publisher/author references consistently. Confirm or remove unverified hours and price range. |
| Market schema | Dataset URLs accept the canonical town URL, use Redfin `isBasedOn`, and point creator at `#agent`; erroneous fixed coordinates have been removed. | Keep canonical URLs aligned with rendered pages. Clarify who republishes versus originates the figures. |
| Geography | Town figures are sourced from a primary ZIP's rolling three-month data, not necessarily municipal boundaries. | Make the ZIP proxy explicit in every extractable answer; never label it a town-wide census or live listing count. |
| Answer shape | County and town FAQs render from the same answers as FAQPage JSON-LD and name Redfin in price answers. | Replace “average” questions answered with medians; distinguish sale-price changes from individual home appreciation. Clarify inventory is reported data and days on market is not total closing time. |
| Freshness | `period_end` and `last_updated` exist in JSON. `dataSource.ts` deliberately omits specific dates; Dataset intentionally has no `dateModified`. Some titles use a current calendar month. | Preserve existing policy in this change. Propose evidence-based dates below; never use build time to imply fresh observations. |
| Access | Robots wildcard allows public pages and `/_astro/`, excludes `/api/`. Public market content is prerendered HTML; BaseLayout supplies canonical/robots/schema. | Verify deployed responses, headers, WAF and logs separately. Source permission does not establish successful crawling. |
| llms.txt | Useful canonical links, brokerage identity, source and methodology. No retired tool links. | Keep it concise and maintained; clarify ZIP proxies and reporting limitations. Treat as an optional context file, not a ranking mechanism. |
| External authority | No verified GBP or agent-directory URL supplied for `sameAs`. | Owner checks existing profiles and legitimate local mentions before expanding schema. |

The branch already contained implementation commit `2225f44` when this review began: schema
URL/area/identity/source corrections, county and town FAQ edits, and richer `llms.txt`.
This revision corrects the strategy's unsupported claims and measurement instructions, and
clarifies `llms.txt` attribution and geography. It does not change date policy, robots rules,
redirects or market templates. Build receipts belong to the final branch validation.

## Prioritized work plan

Effort estimates are planning estimates: S = hours, M = roughly a day, L = several days.
Owners describe future work, not work already published. Targets are internal goals, not forecasts.

| Priority / when | Action and owner | Effort | Done when / measurement |
|---|---|---|---|
| P0 / week 1 | Steven or account owner saves GSC report context, opens Bing AI Performance and starts the prompt log below. Developer verifies production access on homepage, about, three county hubs and three town pages. | S | Baseline exports dated; unavailable reports marked unavailable; public pages return indexable HTML with correct canonical and no crawler challenge. |
| P1 / weeks 1–2 | Developer tightens existing town/county answers before creating pages: question headings, direct opening, source link and geography caveat; missing fields omitted. Pilot Moorestown, Hamilton and Cherry Hill with their actual mapped ZIPs. | M | Visible FAQ and schema agree; median is labeled median; proxy geography and period policy are respected; compare citation counts for the fixed pilot prompts. |
| P1 / weeks 1–2 | Steven decides whether to replace the no-specific-dates policy. Developer then distinguishes observation period, ingestion date and substantive page modification. | M | If adopted: visible “Redfin figures through [period end]”, county monthly vs ZIP rolling window; truthful schema and sitemap dates. If declined: log the limitation, no hidden freshness stamps. |
| P1 / weeks 1–2 | Developer reviews about-page identity and entity graph. Owner verifies current brokerage and actual external profile URLs. | M | About opening names role, brokerage and three counties; Person/ProfilePage modeling validated; no invented credentials/address/hours; manual branded answers checked. |
| P2 / weeks 3–4 | Steven checks GBP eligibility and existing service-area profile; claim or correct genuine Real, Zillow, Realtor.com or Homes.com profiles where available. | M | Same licensed name, affiliation, phone and canonical site URL; hide residential address where service-area rules apply; add only verified personal URLs to `sameAs`. |
| P2 / weeks 3–4 | Developer drafts an NJ affordability guide only if current prompts/GSC query groups support it. Use explicit illustrative assumptions and verified sources; distinguish affordability from area median prices. | M | Human review of facts and calculations; public answer is useful without a form. Consider a specific old-tool redirect only after the guide exists and intent matches; no calculator restoration assumed. |
| P2 / month 2 | Developer improves existing comparison and moving guides with sourced tables, factual answers and named authorship. Steven reviews factual content. | M | Three pilot guides reviewed; authoritative links work; dates reflect actual review, not deployment. Track each URL's AI visibility and referral leads. |
| P3 / ongoing | Steven pursues authentic local press/chamber mentions, useful market notes and disclosed participation in local discussions. Request reviews only from real clients. | L | Log verified mention URLs, profile corrections and referral/citation evidence monthly. No paid-link schemes, fabricated reviews or outreach sent without authorization. |
| P3 / each release | Developer checks `llms.txt`, sitemap/canonical alignment, existing redirects and IndexNow workflow receipts. | S | No dead discovery links; no API/private links; successful submission recorded after an actual deploy. Keep useful permanent redirects; do not remove on an arbitrary six-month timer. |

### Answer and data publication contract

Use question headings and concise, self-contained answers where useful; 40–60 words can be an
editing target, not an engine requirement. Example structure (placeholders, never publish literally):

> Redfin reports a median sale price of [value] for ZIP [ZIP], used here as a proxy for
> [town], New Jersey. The figure covers [documented reporting window]. ZIP and municipal
> boundaries differ, and this median is not an estimate of an individual home's value.

The period placeholder is conditional on adopting the date-policy proposal. Until then, describe
the rolling window honestly without adding hidden date markup. County figures use monthly county
geography; ZIP inventory is a reported metric, not a promise of listings available today. Include
sales count and sparse-data warnings only if present in the source. Link Redfin beside the answer,
not solely in a distant footer. Retain public facts outside lead forms. Credit Redfin as source
and Steven as the local agent presenting them; these are republished figures, not original research.

If dates are adopted, use Dataset `temporalCoverage` for the actual observation window.
`period_end` is **not** `dateModified`. Use a persisted, genuine substantive update timestamp for
`dateModified`, and align it with visible information; `last_updated` needs a semantics check
before use. Do not stamp every build with today's date or advance titles while the data is older.
Validate rendered JSON-LD and missing-data cases after any implementation.

For guide facts involving taxes or legal processes, verify against current NJ or municipal
primary sources and retain a review date and source links. Do not add unsourced rates. Preserve
brokerage prominence and all repository advertising restrictions in any proposed public copy.

## Crawler access by purpose

All tokens below currently inherit public access under `User-agent: *`; no redundant groups are
needed. Explicit bot groups added later must repeat intended exclusions because they can change
which wildcard rules apply. Preserve `/api/` exclusion and crawlable rendering assets.

| Engine / token | Purpose and control implication |
|---|---|
| Googlebot | Search crawling for Google AI Overviews/AI Mode as well as conventional Search; inspect indexing and snippet controls too. |
| Google-Extended | A product-control token, not a separate HTTP crawler identity. It governs training and non-Search grounding in covered Google AI products, not eligibility in Google Search. |
| OAI-SearchBot | Search discovery for ChatGPT; keep permitted for search visibility. |
| GPTBot | Potential model-training collection; training permission is independent of OAI-SearchBot. |
| ChatGPT-User | User-triggered visits; not the search eligibility crawler, and robots rules may not apply. |
| PerplexityBot | Search discovery, not foundation-model training. |
| Perplexity-User | User-triggered retrieval; generally ignores robots rules. |
| Claude-SearchBot / Claude-User | Search indexing and user-triggered access respectively. |
| ClaudeBot | Model-training collection, separate from Claude search crawlers. |
| Bingbot | Bing indexing supporting search/Copilot discovery; IndexNow submission helps discovery but guarantees neither indexing nor citation. |

These distinctions are documented by [OpenAI](https://developers.openai.com/api/docs/bots),
[Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers),
[Anthropic](https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)
and [Google's Google-Extended documentation](https://developers.google.com/crawling/docs/google-extended).
Google also documents a separate Search generative AI control in Search Console; have the owner
check that setting during the access audit. Its account state was not inspected here.
Training opt-outs are an owner policy choice, not a prerequisite for search inclusion. No
crawler-policy change is made here.

Production verification: inspect final 200/301 status, canonical, robots meta, X-Robots-Tag,
readable body and source links; check hosting security does not challenge verified search bots.
A spoofed user-agent test only tests that request, not genuine vendor access. Confirm legitimate
requests using vendor IP verification and logs where available; do not bypass security solely
on a claimed user-agent. Crawl activity is not proof of citations.

## Measuring AI visibility

### Google Search Console: Generative AI report

Owner exports the dedicated Search generative AI performance report monthly, retaining the
property, report title, date range, country/device filters and export date. Keep Search and
Discover separate. Record impressions, clicks and CTR where available. Export Pages, Chart,
Countries and Devices and retain the originals outside the public site. Use completed 28-day
windows with a previous 28-day comparison, plus monthly totals and release annotations.

Google's [December 1 reporting update](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights)
adds clicks/CTR and semantically grouped AI queries with impression share in Insights. Capture
those groups when available; they are not individual prompts. The supplied export contains no
query groups, so its topic-level baseline is unknown. Report unavailable fields as unavailable,
not zero. Do not claim a separate AI Overview/AI Mode breakdown unless the actual UI provides it.

Track active county/town/guide page impressions and their share using **page-total impressions**,
with retired routes and noncanonical URLs in separate buckets. Chart totals are the site trend;
do not force page totals to equal them. Compare normal Web indexing/performance as a diagnostic,
not proof that a particular passage caused a citation change.

### Bing Webmaster Tools: AI Performance

Owner verifies access and exports the selected completed window monthly: total citations,
average cited pages, page-level citations, grounding queries and trend. Record missing access
as “not measured”; no Bing baseline was supplied. The [official Bing announcement](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/)
explains that this aggregates supported Microsoft Copilot, Bing AI summaries and partner surfaces.
Grounding queries are retrieval phrases, **not verbatim user prompts**; they can inform content
review but cannot be treated as exact demand. Citation counts do not measure clicks, position,
recommendation or all ChatGPT/Claude/Perplexity visibility. Check IndexNow acknowledgments after
data deploys separately from AI citation counts.

### Manual prompt checks: fixed panel, monthly

Run the following exact panel in fresh conversations with search enabled in ChatGPT, Perplexity,
Copilot and Claude; test Google Search for AI Overviews and Google AI Mode separately. Record
“no AI answer” when appropriate. Never count an unavailable engine as a failed citation. Use
consistent US/NJ locale, language and account state; record model, date and search mode.

| Intent | Fixed prompts |
|---|---|
| Branded identity | Who is Steven Frato real estate?; Steven Frato Real Broker NJ |
| Agent discovery | Real estate agent in Burlington County NJ; Real estate agent in Mercer County NJ; Real estate agent in Camden County NJ |
| Town data | What is the median home price in Moorestown NJ?; How long does it take to sell a house in Hamilton NJ?; How many homes are for sale in Cherry Hill NJ?; Bordentown NJ housing market |
| Comparisons | Robbinsville vs East Windsor for buying a house |
| Guides | How much are seller closing costs in New Jersey?; What is the NJ realty transfer fee?; Moving from Pennsylvania to New Jersey, what costs more?; How much house can I afford in Burlington County NJ?; What is it like living in Bordentown NJ? |

Keep these 15 prompts stable for trend comparison; log additional discovery prompts separately.
Fifteen prompts across six surfaces gives 90 scheduled observations per monthly round, not a
30-minute guarantee. Repeat citation wins/losses in a second fresh session to check volatility;
store those separately from the primary panel. Do not paste our URLs or ask the engine to cite
Steven during the primary test. Direct URL-fetch tests belong in the access diagnostics.

Log one row per observation: `date | engine | model/mode | locale/account state | exact prompt |
AI answer present | site cited? | cited URL(s) | Steven mentioned? | explicitly recommended? |
role/brokerage correct? | geography/source/date accurate? | other cited domains | evidence path`.
Save screenshots or answer text and clickable citations. A correct mention without a source link
is not a citation. Inspect whether the cited page actually supports the statement. Note competitors
from observed answers rather than inventing a competitor list.

Compute citation rate as primary runs citing our domain / completed primary runs, per engine and
intent. Also show AI-answer availability and citation rate conditional on an AI answer. Compute
identity accuracy among runs mentioning Steven; report zero denominator as N/A. Keep mention and
recommendation rates separate. Any incorrect role, brokerage, county or fabricated figure triggers
a source audit and a logged correction/recheck, not a claim that source edits instantly fix models.

### Referral visits and leads

In Matomo site 27, review referring hosts such as `chatgpt.com`, `perplexity.ai`,
`copilot.microsoft.com` and `claude.ai`; inspect actual referrer paths before grouping `bing.com`
as AI. Host-level Bing and Google traffic includes ordinary search. Use existing Lead/Contact
tracking to connect observable visits to inquiries; inspect goal configuration before reporting
conversions. Do not add tracking that bypasses consent. Referrer stripping, apps, consent and
cross-device visits cause undercounting; direct traffic is not proof of AI attribution. Google AI
clicks generally cannot be separated reliably through Matomo referrers alone; use GSC reporting.

### Scorecard and review decisions

| Metric | Baseline | Review cadence / success criterion |
|---|---|---|
| GSC AI site impressions/clicks | 757 / 6 over supplied 3-month window | Monthly, equal windows; annotate retirements and releases. |
| Market URL page-impression share | 42/763 = 5.5%, includes legacy routes | Split active/legacy first. Proposed March 2027 goal: active local pages exceed their first full post-retirement month. |
| Bing citations / cited pages / query phrases | Not measured | Monthly export, then compare matching windows and pilot URLs. |
| Prompt citation / mention / recommendation rates | Not run | Establish first panel before edits; compare engine-by-engine over three monthly rounds. |
| Identity accuracy | Not measured | Goal: every observed mention uses correct role, brokerage and area; audit every error. |
| Observable AI referral visits / qualified inquiries | Not measured | Monthly, with consent/attribution limitations and lead-quality notes. |

At 30 days, resolve access and identity issues and publish the pilot improvements that are approved.
At 60 days, compare pilot URLs and unchanged comparable pages, noting query mix and data updates;
this is observational, not causal proof. At 90 days, extend useful patterns if citations are accurate
and local visibility/inquiries improve. If not, inspect indexed content and observed competing
sources before producing more pages. Do not buy a monitoring platform until this repeatable free
baseline exposes a real coverage gap.

## Validation of this branch

- `npm run build`: passed December 6, 2026, Node v24.13.0.
- Parsed JSON-LD in all 231 built HTML files; all 170 Dataset URLs resolve to built market
  pages and name Redfin Data Center through `isBasedOn`.
- All 14 `llms.txt` Markdown discovery links resolve to built HTML pages.
- `git diff --check`: passed. No backend behavior changed in this revision; backend tests
  were not rerun. These checks establish build integrity, not production indexability or AI citations.

---

## Decisions since this plan was written (Dec 2026)

- Market pages now show the period the figures cover and the Dataset schema carries `temporalCoverage` and `dateModified` (S5). Steven reversed the old no-data-date rule.
- Schema no longer claims opening hours or a price range (S5).
- REALTOR® is used as Steven's designation (active NAR member, S4).
