# SEO strategy and prioritized 30/60/90-day backlog

Updated 6 December 2026. Business: **Real Broker, LLC, Licensed Real Estate Broker**; Steven Frato, New Jersey Real Estate Salesperson, NJ License #2567370. Service area: Burlington, Mercer and Camden Counties.

## Goal and recommendation

The single goal is qualified leads: actual calls and texts, and successful contact, checklist and town-matcher submissions. Search clicks, rankings, indexing and AI citations are diagnostic measures. None of the supplied exports establishes a lead baseline.

Spend the next 90 days recovering relevant seller-cost demand, improving the town pages already earning impressions, and establishing a compliant local presence. Do not expand the programmatic page inventory until the priority pages are useful, internally linked, and measurable. A small number of county/town pages producing conversations matters more than indexing every generated URL.

All implementation and publication must follow `AGENTS.md` and `CLAUDE.md`: use the approved real estate agent/license descriptions; brokerage first and more prominent, with its full descriptor; label the cell number; preserve the brokerage link and BrandLockup. Describe places and housing, never residents or school quality. No market-type labels or unsupported claims about Steven. Use `https://www.stevenfrato.com` throughout. No new claims about clients, transactions, reviews, memberships or partnerships without Steven's evidence.

## Evidence and diagnosis

### Sources and calculation rules

Local inputs are the CSVs in `~/Downloads/stevenfrato*/`, read on 6 December 2026:

| Folder | Files used | Scope |
|---|---|---|
| `stevenfrato-4` | Chart, Pages, Queries, Devices, Countries, Search appearance, Filters | Web performance, 5 September–4 December 2026, 91 daily rows; 183 page rows; 201 query rows |
| `stevenfrato` | Chart, Critical issues, Non-critical issues, Metadata | Page indexing; latest chart row 29 November 2026 |
| `stevenfrato-2` | Table, Chart, Metadata | 14 historical 404 examples |
| `stevenfrato-3` | Table, Chart, Metadata | 34 crawled-not-indexed examples, some last crawled months ago |
| `stevenfrato-aiperformance` | Chart, Pages, Devices, Countries, Filters | Supplied as Generative AI performance; same 91 days, 40 page rows |

Totals below are sums of Chart rows. The AI folder's Filters file only says Web (text-based), last 3 months: preserve its supplied label but confirm its actual UI filter before comparing it with Web. Do not add the two reports together as unique traffic.

The Pages table sums to **7,072 impressions**, versus **6,857** in Chart. The Queries table sums to **2,150 impressions and 4 clicks**, versus **23 clicks** in Chart. Different aggregation and omitted queries mean these exports do not reconcile row-for-row. Page shares below use 7,072; headline CTR uses 6,857. Do not infer page/query associations without a fresh GSC page-plus-query export. Query positions are not the same as page-wide positions.

### Baseline

| Measure | Export value | Interpretation |
|---|---:|---|
| Web clicks / impressions | 23 / 6,857 | 0.335% CTR; too few clicks for strong conversion or title-effect conclusions |
| Mobile | 17 clicks / 4,020 impressions; position 12.44 | Prioritize phone usability and mobile contact paths |
| Desktop | 4 / 2,794; position 18.39 | Retain desktop verification; not the main click source |
| Tablet | 2 / 43 | Too small to generalize |
| United States | 22 / 6,461 | Not evidence of county-level qualified demand |
| Supplied AI report | 6 / 757; 0.793% CTR | 595 page-level impressions belong to the retired affordability calculator; filter scope unconfirmed |
| Indexed / not indexed, 29 November | 275 / 420 | Historical inventory across old URLs and hosts; not today's indexable-page denominator |
| Exclusions | 335 discovered, 34 crawled-not-indexed, 36 redirects, 14 404s, 1 alternate canonical | Total 420. Correct redirects and alternate canonicals can be expected outcomes |

The historical page cohort is especially important:

| Mutually exclusive Pages.csv cohort | Rows | Clicks | Impressions |
|---|---:|---:|---:|
| Path starts `/tools/` | 5 | 11 | 4,190 |
| Path contains `/middlesex-county/` | 20 | 2 | 747 |
| Path matches `/home-value/<town>/` | 56 | 0 | 181 |
| All remaining rows | 102 | 10 | 1,954 |

Those first three cohorts represent **5,118 / 7,072 = 72.37% of page-level impressions**, and 13 / 23 clicks. Their routes have been retired or consolidated. The remainder is a historical cohort, **not a verified set of live URLs**: it includes old county paths, bare-host URLs and potentially other redirects. Expect reporting to move between URLs after consolidation; no fixed recovery period or traffic gain is promised. Track both the exact surviving URLs and the old-to-new URL families. A redirected click may become a relevant lead; a lost irrelevant impression is not automatically a loss of business.

### Demand signals to act on

Cluster rules below are case-insensitive substring matches on Queries.csv; weighted position = sum(impressions × position) / sum(impressions). These are observed site impressions, not estimated monthly search volume.

| Signal | Export evidence | Decision |
|---|---|---|
| Exit tax | 10 queries containing `exit tax`: 207 impressions, 2 clicks, weighted position 15.71. `nj exit tax calculator`: 141 impressions, 2 clicks, position 13.51 | Highest seller-topic priority; send relevant old demand to the existing closing-cost guide |
| Transfer fees | 24 queries containing `transfer`, `rtf` or `mansion tax`: 216 impressions, 0 clicks, weighted position 49.37 | Useful seller-intent cluster, but not striking distance. Improve the same guide; do not promise quick rankings |
| Moorestown affordability | 9 queries containing both `moorestown` and `afford`: 136 impressions, 0 clicks, weighted position 35.55. `how much home can we afford in moorestown`: 13 impressions, position 16.23 | Add a sourced budgeting answer on Moorestown, with lender referral as appropriate; not a reason to recreate a tools directory |
| PA/NJ costs | `compare mortgage rates and closing costs in new jersey vs pennsylvania for the same home price`: 12 impressions, position 5.50, 0 clicks | Extend the existing PA/NJ comparison, with equivalent assumptions and dated sources |
| Bordentown | `is bordentown nj a good place to live`: 6 impressions, position 10.50, 0 clicks | Answer through neutral housing, roads and place facts; avoid a quality verdict |
| First-time buyer | `what qualifies as a first time home buyer in nj`: 1 impression, position 16; `buying a house in nj for the first time`: 1, position 57 | Relevant lead fit, weak observed demand. Improve the existing checklist before creating another guide |
| Mercer seller | `need to sell my house mercer county nj`: 6 impressions, position 26.50 | County hub seller pathway and checklist link |

The national `home value estimator` query has 772 impressions and no clicks at position 25.91. Do not chase it at the expense of local seller intent. South Brunswick and other retired service areas have visibility but are outside this brief.

## Verified state: fixed, awaiting release, and unknown

Reviewed source: `src/pages`, `src/data/town-mappings.ts`, `town-guides.ts`, `town-local.ts`, `contact.ts`, processed market data, `astro.config.mjs`, `BaseLayout.astro`, `netlify.toml`, analytics helper and form success handlers.

- **b616343:** www host in canonicals/schema/sitemap, sitemap filtering, capitalized-town redirects and llms.txt. Do not schedule these as new work.
- **85f325d:** town home-value consolidation, existing sourced `/nj-seller-closing-costs/`, IndexNow script/workflow. The guide already has `#exit-tax`, `#realty-transfer-fee`, worked examples and an over-$1M section. Improve these; do not commission duplicate sections.
- **ee6d32a:** Cherry Hill and Moorestown local housing content and neutral town FAQ. Review and enhance these entries before adding another template.
- **eb2de30, already present at the start of this attempt:** shorter town/county/moving-guide titles, PA/NJ and closing-cost titles, agent wording in key pages, direct slash links and town-guide copy edits. These are branch changes, not verified production improvements. This attempt corrects the strategy and the remaining contact FAQ wording.

Fresh HTTP GETs on 6 December confirmed the www homepage and closing-cost guide return 200 with www self-canonicals. `/market/Evesham/` resolves to the Evesham town page, and `/market/burlington-county/cherry-hill/` resolves to Camden County's Cherry Hill page. These were sampled with redirect following; not a complete redirect audit. The live homepage still contains obsolete career wording, and its title and the town/closing-cost titles predate eb2de30. **Release and verify the compliant branch copy before promoting it externally.** Cached web retrieval also showed older geography; fresh HTTP checks take precedence.

The live sitemap contained **236 URL entries**; `npm run build` here produces **228**, including **80 ZIP pages**. Neither the approximate 240-page brief nor the stale page count in CLAUDE.md should be used as a current inventory. The ZIP template presently relies on BaseLayout's self-canonical; the documented conditional town canonical is not implemented. No authenticated GSC inspection, Bing account, analytics conversion report, GBP account or field Core Web Vitals report was accessed. Indexing cause, lead count and performance gains remain unproven.

## Prioritized technical and conversion backlog

Effort: XS = under 1 hour; S = half-day; M = 1–2 days; L = separate scoped project. Estimates exclude account verification delays. Owner “implementation” means a future authorized code task; Steven owns account access, publication and factual decisions.

| ID / priority | Action and lead impact | Evidence / dependencies | Effort / owner | Acceptance check |
|---|---|---|---|---|
| T0 / P0 | Release compliant copy and title updates; prevent obsolete positioning reaching prospects | Production differs from branch; lead-review/merge/deployment required | S / Steven + implementation | Fresh homepage/about/contact/town GETs show approved role, current counties, brokerage identity and www canonical; inspect rendered brokerage prominence on mobile |
| T1 / P0 | Establish successful lead measurement, including texts | No lead baseline supplied; delegated helper tracks tel/mailto but not sms | M / implementation + Steven | One accepted submission per supported form records success once; validation/API failures record no conversion; sms clicks captured once; approved test leads excluded from reporting |
| T2 / P1 | Reconcile every exported 404 and priority legacy redirect against live targets | 14 404 examples; existing rules do not prove every final page works | S / implementation | Record source status, each hop, final 200 and canonical for all 14, both hosts; update internal links to final routes; no chains/loops or irrelevant destinations |
| T3 / P1 | Review ZIP/town overlap before consolidation | 80 built ZIP URLs self-canonical despite documentation; 4 current ZIP examples in CNI table | M / implementation, Steven approves removals | Map ZIP → all served towns and distinct content; for true duplicates choose one relevant town target, align canonical/redirect, sitemap and links; retain useful multi-town ZIP pages; no blanket redirects |
| T4 / P1 | Resolve geographic/data reliability issues before content expansion | `town-mappings.ts` lists Manahawkin under Burlington; town pages use first matching ZIP figures | M / implementation + Steven | Confirm municipal county against official records; remove out-of-area entries or scope separately; label ZIP proxy geography and rolling period; never imply a ZIP median is a measured town median |
| T5 / P1 | Inspect and improve useful crawled-not-indexed pages | Historical examples below; duplicates/staleness are hypotheses, not a proven penalty | M / implementation + Steven | URL Inspection on priority survivors: fetchable 200, intended canonical, rendered unique content and internal path; request indexing only after meaningful changes |
| T6 / P2 | Add truthful sitemap lastmod and reconcile inventory | Build has no lastmod; 228 build versus 236 live URLs | S / implementation | Dates reflect substantive content/data updates, never every build; sitemap URLs are 200 canonical indexable pages; resubmit sitemap after deployment |
| T7 / P2 | Check mobile contact flow and field performance | Mobile supplies 17/23 clicks; no CWV evidence collected | S / implementation | Call/text links and forms usable at phone width; check GSC CWV/PSI, then scope only demonstrated speed/layout issues |

T2 must evaluate the historical Middlesex-to-Camden redirects for relevance. Where no equivalent exists, discuss a useful retirement response with Steven rather than treating an unrelated county redirect as success. Intentional redirects do not need “fixing” simply to reduce GSC's excluded count. Validate corrected 404s after deployment; do not seek a zero-exclusions report.

T5's 12 current-route candidates from the 34-row CNI export are Riverside, West Trenton, Pemberton, Hightstown, Hamilton Square, Trenton (old bare host), moving guides for Marlton and Robbinsville, and ZIPs 08540, 08543, 08629, 08638. Recheck live status/canonical before counting them as current problems. Request canonical town indexing after T3 where appropriate. Low transaction counts alone do not justify noindex: explain limited data, deepen useful content, and consolidate only when intent/content actually overlaps. Do not assume the 335 discovered URLs are 335 missing business opportunities.

## Content priorities and lead paths

### Towns and county hubs

Start with the first three rows together, then work down. Positions and impressions are page-wide historical values, not named-query rankings. All rows below have zero web clicks except PA/NJ (1) and Bordentown guide (2).

| Priority destination | Impressions / average position | Next content action | Primary lead path |
|---|---|---|---|
| `/market/camden-county/cherry-hill/` | 322 / 11.32 on the old Burlington path | Confirm redirect and new canonical signals; refine existing housing-by-area entry with sourced local facts and clearly labeled ZIP coverage | Address-specific pricing conversation → contact / seller checklist |
| `/market/burlington-county/moorestown/` | 278 / 13.49 | Enhance existing local entry; explain monthly ownership cost components without invented rates, income rules or guaranteed affordability | Buyer checklist or contact based on visitor intent |
| `/market/mercer-county/` | 146 / 9.49 | Add useful town comparison context and explicit buying/selling next steps; inspect existing town grid before adding another table | Seller checklist / contact |
| `/market/mercer-county/princeton/` | 44 / 11.30 | Differentiate town information from 08540/08543; use verified housing stock, property types and transit sources | Contact / town matcher |
| `/market/burlington-county/mount-laurel/` | 35 / 11.20 | Add local housing sections and contextual link to existing Moorestown comparison | Contact / seller checklist |
| Mount Holly, Ewing, Hamilton | 34 / 8.94; 32 / 9.19; 24 / 8.29 | One sourced local entry each, useful transaction process FAQs; distinguish Hamilton/Hamilton Square ZIP coverage | Contact / appropriate checklist |
| East Windsor market and moving guide | 20 / 6.85; 41 / 8.02 | Link the two intents; address Hightstown overlap without duplicating text | Town matcher / buyer checklist |
| `/moving-to/bordentown/` | 35 / 11.20; 2 clicks (5.71% CTR) | Expand factual housing/transport answers and show next step | Town matcher / contact |
| Evesham market; Marlton guide | 17 / 7.47 for Evesham; Marlton in CNI | Clarify township/place naming and strengthen complementary content | Town matcher / checklist |

Bordentown is a clicked guide, not a demonstrated converting guide. Camden County's broader hub needs accurate town coverage and a strong path to Cherry Hill; its expansion follows this evidence-led queue rather than invented demand estimates. Burlington's hub should surface Moorestown/Mount Laurel first; Mercer's hub should surface Princeton, Ewing and Hamilton. Retain access to all served towns.

Use `town-local.ts` for unique market-oriented additions: housing types/eras, municipal process, roads/transit and carefully sourced facts. Explain data period, ZIP proxy, missing values and limitations. Use official municipality, transit and district boundary sources, with visible source links where helpful. Steven may add first-hand observations only when he supplies them. Do not mechanically add the same FAQ under every town name.

### Topic plan

1. **Seller costs first: extend `/nj-seller-closing-costs/`.** Existing fee tables and exit-tax explanation already answer much of the observed demand. Check the answer near the top, section links and the CTA to `/contact/` and `/first-time-seller-checklist/`. Offer a property-specific closing-cost conversation; do not advertise an instant calculator when the page is a guide. Check fee responsibility, effective dates and exemptions against the [NJ Division of Taxation](https://www.nj.gov/treasury/taxation/realty.shtml) and linked GIT/REP forms before publication. Do not reuse the old blanket buyer-paid over-$1M fee claim; the current source/template discusses changed rules. Steven can separately approve an inline estimator, with reviewed assumptions and edge cases. No tool restoration is included here.
2. **PA vs NJ: improve `/pa-vs-nj/`, not a competing article.** Page: 149 impressions, position 13.39, 1 click. Add a same-price purchase example with equal financing assumptions, municipal tax differences and current primary sources. Avoid unsourced live mortgage rates or tax advice. Make clear Steven serves the three NJ counties; do not imply PA licensure. Link to the county hubs, town matcher and contact.
3. **First-time buyer: deepen `/first-time-buyer-checklist/`.** Add concise eligibility/process answers and current official NJHMFA links before proposing a separate guide. Observed query demand is only one impression per cited query. Use the successful checklist submission as the goal, not checklist-button clicks. Verify changing program limits when writing.
4. **Seller process next, only if capacity remains.** Enhance the seller checklist with attorney-review, preparation and municipality-specific certificate resources; a standalone selling guide requires a distinct unanswered intent. Two timing queries have one impression each; prioritize lead fit over volume claims.

## Internal linking plan

Use body links that help the reader take the next step; avoid adding a site-wide keyword list.

- Homepage/areas → three county hubs → canonical town pages. Keep priority towns reachable within three clicks; verify rendered links rather than assuming a grid prevents every orphan.
- County hub → priority towns with context; town → parent county and only genuinely relevant neighboring towns/comparisons. Refresh existing links before duplicating them.
- Town seller FAQ → `/nj-seller-closing-costs/#exit-tax` or `#realty-transfer-fee` → contact/seller checklist. Use descriptive anchors such as “NJ seller closing costs.”
- Moving guide ↔ corresponding market page; guide → town matcher or buyer checklist. Keep market and relocation copy complementary.
- PA/NJ guide → county hubs and town matcher; seller-cost guide → relevant county/town pricing pages where it aids the example. Do not force links to eight unrelated towns.
- `/home-value/` → final town market URLs; replace old home-value and misfiled county links. After T3, stop targeting duplicate ZIP URLs internally.

Acceptance: crawl built internal links for missing targets and redirect destinations; confirm each priority town has a contextual inbound link and a functioning lead path. A footer link count is not a measure of authority or a guarantee of rankings.

## Local SEO: Steven-owned setup

No GBP exists per the assignment; this was not independently checked. First search Maps for duplicates. Steven should confirm eligibility, branding and verification evidence with Real Broker before creating one; this plan does not create accounts or contact others.

1. Follow Google's [business representation rules](https://support.google.com/business/answer/3038177) for a real, customer-facing individual practitioner. Choose the actual real-world name and appropriate available real estate agent category; do not add town keywords to the name or make duplicate profiles to target counties.
2. Use one service-area profile if Steven visits customers and does not receive them at a staffed office. Verify using the real operating location and the method Google offers. No PO box, invented storefront or virtual address. Hide the address when customers are not served there, following [service-area guidance](https://support.google.com/business/answer/9157481).
3. Set accurate areas within Burlington, Mercer and Camden, actual contact hours, cell `(609) 496-3330`, and website `https://www.stevenfrato.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp`. Service areas do not guarantee rankings throughout three counties.
4. In supported description/branding fields show Real Broker, LLC, Licensed Real Estate Broker, first and prominently, then Steven's licensed identity. Have Real confirm how to meet prominence requirements within platform constraints. Use current licensed facts and authorized unretouched headshot/property photos.
5. Ask genuine clients for honest reviews when applicable, consistently and without incentives or screening for favorable sentiment. No assumption that past clients or closed-listing photos exist. Replies must not disclose client details.

Create a citation register with profile URL, account owner, displayed identity, phone, website, hidden-address status, last review date and correction needed. First reconcile the brokerage directory, Google and Bing Places; then evaluate Apple Business Connect eligibility and existing Zillow, Realtor.com, Homes.com and social profiles. Check each platform's service-area support before signing up. Paid directory packages are not a priority.

Public identity record comes from `src/data/contact.ts`: brokerage name + descriptor; Steven Frato, NJ Salesperson #2567370; **Cell (609) 496-3330**; `sf@stevenfrato.com`; www website; three-county service area. Consistent NAP means consistent truthful identity, not publishing a private address everywhere. The email-only postal address must not become a public office listing. Real Broker reviews platforms that cannot support required advertising disclosures.

## Realistic link earning

Budget one useful outreach action per week after source pages are accurate; Steven sends any outreach.

- Publish a short, sourced county market note quarterly and pitch one relevant local publication with its actual coverage beat. Separate ZIP and county periods; credit Redfin correctly. An editor may cite the permanent county hub, but no placement is guaranteed.
- Ask Real to link its existing agent directory entry to the www site, if such an entry exists. Correct identity/contact details before seeking new directories.
- Offer the closing-cost guide as a resource to an attorney, lender or inspector Steven actually knows. Seek an editorially useful citation, never a required exchange or purchased ranking link.
- If Steven participates in a genuine chamber/event/community activity, check whether its member/resource page can accurately list the business. Do not invent affiliations or buy sponsorship solely for links.
- Answer a relevant journalist question with licensed real estate agent context and a verifiable source. No claims of personal experience that Steven has not supplied.

Track pitches, replies, relevant referring pages and referral leads. Favor a few legitimate local references over quotas of low-quality backlinks.

## Measurement and decision rules

### Before calling traffic growth a success

Steven supplies current organic leads from the intake system and actual phone/text conversations. There is no baseline for those in GSC. Track **unique qualified inquiries**, appointments and source/landing page separately from anonymous events. Deduplicate repeat forms and a phone call following a form; record qualification and county fit. Keep personal details out of analytics event labels.

Audit existing events before adding any:

| Signal | Current source evidence | Reporting treatment |
|---|---|---|
| Call intent | `Contact / Phone Click`, delegated in `src/utils/analytics.ts` | Intent only; actual conversation recorded by Steven |
| Text intent | `sms:` links exist; delegated helper only matches tel/mailto | Add one delegated SMS action in T1; referral-share SMS is a different event |
| Contact | `Lead / Contact Form` after success | Reconcile to accepted backend lead; not Form Start |
| Checklists | `Lead / Buyer Checklist Submit`, `Seller Checklist Submit` | Confirm success timing and deduplication in controlled QA |
| Town matcher | Inspect its success handler and server acceptance during T1 | Goal must be successful lead submission, not viewing a match |
| Other micro-events | CTA clicks, thank-you views, form starts | Funnel diagnostics; never add to the lead total |

Use Matomo site 27 goals matched to successful Actions; GA4 only if configured and consent granted. Preserve consent behavior and signed-token design. Compare backend accepted submissions with analytics because opt-out, blockers and missing phone outcomes make analytics incomplete. Do not claim precise revenue attribution from these exports. Test only with approved test identities and account for resulting notifications/emails.

### Weekly: 20 minutes, plus a monthly decision review

- **GSC:** check data freshness, then last 7 days versus prior 7 for errors; use rolling 28-day comparisons for decisions because volume is small. Export clicks, impressions, CTR and position for each priority canonical page and its redirect family; segment mobile and US, and branded/nonbranded queries. Use exact current URL lists, not a regex that silently treats old paths as live.
- **Queries:** filter exit tax, transfer/RTF, PA/NJ and target towns; open the page dimension for each query to confirm the intended destination. Track the same query/page cohort over time. Do not judge a title change from one new click; examine CTR at comparable position/device and mark deployment dates.
- **Indexing:** inspect a rotating sample of priority canonicals and changed URLs, especially T5; record Google's selected canonical, last crawl and sitemap status. Monitor new 404s, accidental noindex, server errors and robots blocks. Historical exclusions need not reach zero.
- **Bing Webmaster Tools:** verify www property and sitemap processing, search clicks/impressions and landing pages, URL Inspection/Site Explorer for priority pages, new crawl errors and IndexNow submission status. IndexNow is notification, not guaranteed Google or Bing indexing. Submit after meaningful deployments; do not repeatedly submit unchanged pages.
- **Lead ledger/Matomo:** unique organic contact/checklist/matcher leads, actual calls/texts, qualified inquiries and appointments; GBP UTM separately. Compare landing pages with successful leads; investigate clicks without a usable lead path.
- **AI report:** retain separately with the original filter scope; do not add to web totals. Record referral leads from identifiable AI sources where available; an appearance is not a lead.

At days 30/60/90 report actual counts, not a promised growth percentage. Day-30 success is a trustworthy baseline and no broken priority funnel. Day-60 success is deployed useful pages and correctly resolved canonicals. Day-90 business success is more qualified organic inquiries than the first complete post-release 28-day period; baseline may be zero, in which case report counts rather than percentages. If impressions grow without relevant clicks, inspect intent/snippets; if clicks grow without inquiries, prioritize contact friction and offer relevance before publishing more pages. If pages stay excluded, inspect them individually before expanding inventory.

## 30/60/90-day roadmap

Relative days begin when Steven accepts/releases the work; avoid anchoring results to an unverified deployment date. Suggested capacity: 3–5 hours/week for Steven, implementation tasks scheduled separately.

| Window | Ordered work | Owner / dependencies | Exit criteria |
|---|---|---|---|
| **Days 1–30: establish a reliable foundation** | T0 release verification → T1 lead baseline and goal QA → T2 full 404/redirect check; start T3 mapping and T4 geography review. Review existing seller-cost answers and links; refine Cherry Hill, Moorestown and Mercer hub. Begin GBP eligibility/branding/verification and citation register | Steven + implementation; review/merge before release; verified facts before copy; account verification may extend beyond 30 days | Priority funnel works; dated release/baseline recorded; all 14 exported 404s reconciled; three priority destinations checked; GBP created only when eligible and compliant |
| **Days 31–60: consolidate and deepen** | Complete T3/T4 before ZIP removals; T5 inspect survivors; T6 trustworthy sitemap dates. Deepen Princeton, Mount Laurel, Ewing/Hamilton; add contextual links. Improve PA/NJ same-price section after source review. Correct first-party/Bing citations; one genuine outreach pitch | Implementation + Steven; no broad redirect until mapping approved | Approved URL map deployed without broken targets; each edited page has unique sourced content and a lead path; backend/analytics reconciliation reviewed; first outreach logged |
| **Days 61–90: expand only where evidence supports it** | Deepen Mount Holly, East Windsor/Hightstown and Evesham/Marlton as capacity allows; improve Bordentown guide and existing buyer/seller checklists. T7 field/mobile review. Maintain GBP and legitimate reviews/outreach; evaluate estimator proposal; choose next five pages using fresh GSC and lead data | Steven + implementation; use days 1–60 results and source checks | 90-day qualified-lead report, next five-page queue, revised priorities; no duplicate guide inventory added without distinct demand/intent |

## Delivery, validation and decisions for Steven

This attempt rewrites the inherited strategy to correct aggregation, attribution and stale recommendations; it also replaces the remaining contact FAQ's unapproved role wording and labels its cell number. Existing eb2de30 code changes are retained and included in the branch build. `npm run build` passed during this audit; final post-edit validation is recorded in the claim/commit handoff. Titles are shorter but do not have a guaranteed character/pixel cutoff or CTR gain.

No forms were submitted, profiles created, outreach sent, indexing requested, or production deployment performed. The larger changes above are proposals, not completed work. Steven's decisions: approve a mapped ZIP consolidation; resolve the out-of-area town inventory; confirm GBP eligibility and brokerage presentation; decide whether to scope a reviewed inline estimator. None blocks delivery of this strategy.

Paths changed relative to the assigned base include this document and the inherited title/copy/link edits in `src/components/{Header,Footer}.astro`, `src/data/town-guides.ts`, and `src/pages` (home, about, contact, listings, town/county market templates, moving-guide template, closing-cost and PA/NJ guides). No assignment paths were declared; report these paths in the handoff. The task-specific assigned-branch instruction takes precedence over the repository's general main-branch instruction for this attempt.

---

## Decisions since this plan was written (Dec 2026)

- Steven is an active NAR member: REALTOR® is used as his designation only (S4).
- Manahawkin (Ocean County) removed and 301'd to `/market/burlington-county/` (S4).
- One inline transfer-fee / exit-tax estimator added to `/nj-seller-closing-costs/` (S4).
- Schema no longer claims opening hours or a price range; market pages now show the data period and the schema carries `dateModified` (S5).
- Google Business Profile name: "Steven Frato, Real Broker, LLC"; Google Ads business name: "Steven Frato Real Broker" (25-character limit).
