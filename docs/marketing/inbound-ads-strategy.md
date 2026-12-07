# Inbound and paid ads strategy

Draft for Steven's review · December 6, 2026 · S3

**Real Broker, LLC, Licensed Real Estate Broker**
Steven Frato, Real Estate Salesperson · NJ License #2567370
Cell (609) 496-3330

Generate seller leads first, buyer leads second, in Burlington, Mercer and Camden Counties.
This is a planning document, not launch authority. Steven sets all budgets and authorizes any
spending. No campaigns, billing, tracking code or website pages were changed for this task.
Final ad copy belongs to A1; this document supplies angles and acceptance criteria only.
Follow `AGENTS.md`, `CLAUDE.md` and the identity constants in `src/data/contact.ts`.

## 1. Decision and evidence

Use one tightly scoped seller campaign for the promotional pilot **only if** Steven accepts the
actual offer terms and its compliant ad previews pass review. Prefer controlled Search for the
ongoing program. Do not split a small pilot across buyer, brand, Meta and Performance Max campaigns.
Maintain organic inbound content regardless of whether Steven elects to advertise.

Inputs below are supplied by the assignment, not a fresh account export:

| Input | Implication |
|---|---|
| $500 Google promotional credit through the Business Profile simplified/“Smart” flow | Credit is not a $500 cash budget or proof that advertising will be free. Verify eligibility, qualifying spend, deadlines, eligible campaign types and expiration in the account. |
| Four headlines (30 characters each), up to five long headlines (90), descriptions (90), call button and home-page final URL | These are the observed wizard constraints, not proof of campaign type. Confirm the actual type before launch; do not assume Smart, Search and PMax controls are interchangeable. |
| `nj exit tax calculator`: 141 impressions, strongest clicks over the supplied three-month GSC window | Organic education opportunity; clicks do not establish paid conversion demand. |
| `home value estimator`: 772 impressions | Interest in property value, but the site provides town figures, not a personal estimate. |
| `nj transfer tax calculator`, `south brunswick median home price`, Moorestown affordability variants | Separate seller fee education, out-of-area demand and buyer research instead of bidding on all GSC queries. |
| Retired tools; `/nj-seller-closing-costs/` now covers exit tax and transfer fees | Never send ads to `/tools/*`, even through redirects. Never promise an interactive calculator. |
| No CMA/free valuation offer; no testimonials exist | No personal valuation CTA, review assets, invented ratings or client quotations. |

The supplied campaign falls under Google's US Housing targeting restrictions. Meta requires the
Housing special ad category. Neither channel should use age, gender, parental or marital status,
ZIP targeting/exclusions, or proxies for protected traits. Google's policy explicitly includes
real estate services. [Google Housing policy](https://support.google.com/adspolicy/answer/16701755?hl=en)

## 2. Inbound architecture

Organic search / Business Profile → relevant existing educational page → one clear next step
(contact Steven, request a town report, or request a checklist) → existing validated intake →
Steven follows up → record qualification, conversation and appointment outcome.

- **Seller path:** closing-cost guide or town sales figures → net-sheet conversation through
  `/contact/`, town report or seller checklist → seller follow-up. A town report is not a CMA.
- **Buyer path:** town figures / relocation guidance → buyer checklist, town matcher or contact →
  buyer follow-up. A median sale price is not a borrowing limit or mortgage approval.
- Keep useful answers readable before requesting contact information (reciprocity). Explain exactly
  what arrives after submission (reduce uncertainty). Give one primary CTA per intent (choice
  simplicity), with Cell as a practical alternative. Do not use preselected marketing consent,
  false urgency, pressure about taxes or fabricated social proof.
- Maintain and internally link `/nj-seller-closing-costs/`, `/home-value/`, actual town pages and
  the seller checklist. Use GSC to inspect destination pages and retired-tool redirects, not just
  query counts. Keep Business Profile identity, service areas and website link accurate; add
  campaign UTMs to its website link if Steven chooses to measure it separately.
- Existing follow-up is subject to the intake/drip switches documented in `CLAUDE.md`; do not
  assume production enrollment is enabled. Verify notification, consent, suppression and delivery
  before relying on nurture. Never reenroll unsubscribed leads or treat a cookie decision as email
  or SMS marketing consent.

## 3. Paid campaign architecture

| Channel | Pilot decision | Later decision / guardrails |
|---|---|---|
| Smart / simplified Business Profile campaign | One seller campaign if the actual type, promo terms, budget and compliance are confirmed. Keyword themes and negative themes offer less control than Search. | Inspect the available search-term report. If controls cannot enforce compliance or query relevance, keep paused; the credit is not a reason to launch. |
| Standard Search | Prefer instead of Smart if the offer permits it; otherwise the preferred successor. | One seller campaign with intent ad groups, exact/phrase keywords, campaign negatives, fixed landing pages and campaign-specific goals. Add a separately capped buyer campaign only with Steven's authorization. |
| Performance Max | Defer; do not silently accept it if the wizard changes campaign type. | Consider only after reliable seller lead measurement, quality feedback and an approved incremental test budget. It spans multiple surfaces and uses automation; disable text customization and final URL expansion, supply reviewed assets, and review generated video/image treatments. No numerical conversion threshold guarantees readiness. |
| Local Services Ads (LSA) | Research eligibility, no enrollment/spend. Real estate is a supported US category; **Steven's NJ account/service-area eligibility is unverified**. | Check real estate category availability for his actual service areas, professional license and any background/business/insurance checks requested, GBP verification/matching, headshot, review requirements and brokerage approval. Pay-per-lead pricing does not guarantee qualified sellers. Do not assume zero reviews merely reduces rank: category review requirements may prevent launch. Current Google documentation uses “Google Verified”; do not promise a badge before approval. |
| Meta website lead campaign | Optional second channel after Search measurement and response process work. | Seller-first, Housing category, broad permitted geography. `/cash-offer/` has an existing qualified Meta `Lead` funnel; audit the offer and qualification before use. Do not optimize on low-intent starts. Buyer town matcher remains separate. |
| Meta instant lead ads | Optional alternative, not launch-ready. | Higher-intent/review-step form where available, privacy link, explicit expected follow-up and only necessary contact/seller-intent questions. Connect delivery to validated intake, deduplication, suppression and notifications before spending; test failures and delivery latency. Native forms bypass existing site forms and are not automatically in the drip system. Compare qualified conversations, not cheap form counts. |

LSA availability and checks remain account-specific; no sign-in or eligibility checker was used.
[Google LSA overview](https://support.google.com/localservices/answer/6224841?hl=en)
PMax automation can change text and destinations; disabling those settings is a deliberate control
choice. [Google text customization controls](https://support.google.com/google-ads/answer/14337369?hl=en)

### Promotional pilot setup (Steven or an authorized operator)

1. Record offer terms: redemption date, required eligible cash spend, deadline, credit activation
   delay, credit expiry, eligible products, taxes/fees and billing after exhaustion. Get Steven's
   explicit maximum cash exposure and run dates. Do not assume spend made before redemption counts,
   or that switching modes preserves the offer. [Promotional offers](https://support.google.com/google-ads/answer/6388096)
2. Confirm the campaign type in settings. For true Smart, choose a few coherent seller themes:
   listing agent, selling a home and seller closing-cost guidance. Use only themes whose ad and
   single destination agree. Do not mix buyer affordability into this campaign.
3. Prefer `/nj-seller-closing-costs/` for a fee-education pilot or a relevant town page for town-sales
   intent. `/home-value/` is a directory, adding another step. The supplied default is
   `https://www.stevenfrato.com/`; if the wizard fixes it there, audit the seller path and message
   match before proceeding. Record the limitation; a mismatched destination is not automatically
   acceptable for the credit.
4. Select permitted county/city geography where offered. In Search use presence (“in or regularly
   in”) rather than interest targeting. A radius may spill into PA or outside service counties;
   inspect the map and location report. Never replace service-area targeting with ZIPs. If Smart
   lacks a Search control, record the limitation rather than claiming it is configured.
5. Use only A1's approved assets within the observed character limits. Test **every served
   combination**, including mobile, long-headline and call presentations. Brokerage first and
   more prominent, full brokerage designation, licensed name and Cell label must survive truncation
   and asset rotation. If the format cannot retain them, do not run that format. Landing-page
   disclosures do not repair an incomplete ad. Do not rename the GBP solely to stuff disclosures.
6. Call button routes to **Cell (609) 496-3330**. Enable call reporting if available; schedule call
   assets during Steven's confirmed answering hours. No call-hours or response-time promise is
   assumed. Disable unreviewed auto-applied creative/budget changes wherever available.
7. Add supported negative themes, review actual search terms and test conversions before enabling.
   Smart negatives do not cover close variants automatically. [Smart negative themes](https://support.google.com/google-ads/answer/10138845)

### Search successor

Start with one seller campaign rather than separate county budgets that fragment learning:

| Ad group | Role / destination |
|---|---|
| Sell + listing agent + served town/county | Highest commercial priority; relevant town page and contact until a seller service page exists. |
| Seller fees / exit-tax explanation | Small, separately observed education group → closing-cost guide. |
| Town sale prices | Recent local sales → actual town page; no estimator offer. |
| Seller checklist | Optional informational group → seller checklist; evaluate quality separately. |
| Cash/as-is | Optional only after offer and measurement audit; `/cash-offer/` is not ready for Google site conversion optimization. |

Use exact and phrase initially; review close variants. Search only, Display expansion and search
partners off initially, AI text/URL expansion off, reviewed sitelinks and call assets. Avoid broad
match until quality and spend can be controlled. Capped Maximize Clicks or manual CPC where
available can establish a baseline; conversion bidding requires clean primary actions and reliable
volume/quality, not an arbitrary “30 conversions” switch. No fabricated target CPA or revenue values.
A separate buyer campaign and optional exact brand group need Steven's own approved allocations;
brand may be unnecessary at this stage and its results must remain separate from new demand.

## 4. Keyword themes and negatives

Examples are research seeds, **not final ad text**. Replace town placeholders only with actually
served towns. Start narrow; GSC impressions do not establish CPCs, profitability or purchase intent.

| Priority | Theme / keyword seeds | Treatment |
|---|---|---|
| Seller primary | `listing agent burlington county nj`, `sell my house mercer county nj`, `real estate agent camden county nj` | Exact/phrase; generic agent searches may include buyers, so record intent at intake. |
| Seller education | `nj seller closing costs`, `nj realty transfer fee`, `nj exit tax`, `who pays transfer tax in nj` | Guide destination; separate informational lead quality from listing-agent traffic. |
| Organic first | `nj exit tax calculator`, `nj transfer tax calculator` | Keep useful explanatory content. Do not bid on calculator demand in the first pilot; no tool exists. Reconsider only if query-to-page expectations can honestly match. |
| Organic first | `home value estimator`, `instant home valuation`, `free cma` | No matching offer. Do not purchase these in the pilot; no implied personal estimate. |
| Seller research | `moorestown nj recent home sale prices`, `burlington county home prices`, `first time selling a house nj` | Town figures or seller checklist, never personal valuation. |
| Out of service area | `south brunswick median home price` | South Brunswick is in Middlesex County, outside this brief. Organic appearance is not a reason to expand paid geography. |
| Buyer secondary | `how much house can i afford in moorestown` and town variants | Organic research signal; **hold paid affordability terms** until a page answers the question with reviewed assumptions. |
| Buyer secondary | `first time buyer checklist nj`, `moving to moorestown nj`, county price-range research | Checklist / relocation / price-band pages, only after seller pilot and buyer budget approval. |

### Negative implementation

Use campaign lists, not a blanket account list that blocks future approved themes. Negative phrase
examples are in quotes and exact examples in brackets. Add plurals/variants explicitly as needed;
positive close matching does not mean negatives catch them. Adapt to Smart's theme controls.

| Scope | Initial negatives / treatment |
|---|---|
| All initial campaigns | “real estate jobs”, “real estate salary”, “real estate license course”, “real estate exam”, “real estate school”; rental-intent phrases such as “apartments for rent”, “house for rent”, “rental application”. |
| Seller pilot | “mortgage refinance”, “mortgage rates today”, “tax preparation jobs”, “property tax appeal”, “commercial property for lease”, “instant valuation”, “free cma”; exact `[home value estimator]`, `[nj exit tax calculator]`, `[nj transfer tax calculator]` while these expectations are unsupported. |
| Seller commercial groups | Exclude buyer-only terms and add calculator/estimator variants seen in search terms; preserve seller fee education in its own group. |
| Out-of-area property intent | “south brunswick median home price” and reviewed out-of-area property phrases. Do not broadly negative “Delaware” (Delaware River), “PA” (moving from PA), or “Mercer”/“Burlington” without context. |
| Review rather than blanket block | Portal brands, FSBO, cash-buyer brands, foreclosure and tax terms: may be irrelevant, comparative or valid seller demand. Use exact irrelevant searches after review; do not exclude sensitive hardship groups or build hardship audiences. |

Do not negative `free`, `tax`, `fee`, `home`, `school` or county names as single broad terms.
They can remove useful checklist, guide and local-intent searches. Keep buyer/seller cross-negatives
at campaign/ad-group scope only where needed. Review search terms weekly and daily early in the
pilot if Steven's operator can do so; do not broaden spending to compensate for low volume.

## 5. Existing landing pages and gaps

All destinations use `https://www.stevenfrato.com` plus these paths. Files were inspected locally;
this is not a production availability audit. Verify generated URLs and live destinations before launch.

| Theme | Existing destination | Actual next step / limitation |
|---|---|---|
| Seller closing costs / transfer fees / exit tax | `/nj-seller-closing-costs/` (`#exit-tax` exists) | Guide → net-sheet inquiry via `/contact/`. Preserve source campaign through that hop. No calculator. |
| Town values / recent sales | `/home-value/`, or `/market/burlington-county/moorestown/` and other generated served towns | Hub links to town figures; report form is on town pages. Not an individual estimate. |
| Sell + agent | Relevant town page; `/contact/` for direct inquiry | Interim only: town figures are not a focused listing-service pitch. |
| Cash/as-is | `/cash-offer/` | Existing qualified Meta seller funnel; isolated `LandingLayout` has no consent banner, Matomo or GA4. Hold Google site-conversion campaign until measurement is added. |
| First sale | `/first-time-seller-checklist/` | Seller checklist request; do not equate download with qualified appointment. |
| Town affordability | `/market/burlington-county/moorestown/` | Current town figures do not calculate personal affordability. Organic/interim only; paid gap. |
| County price-band research | `/market/burlington-county/price/homes-under-400k/` (other generated tiers/counties exist) | Areas whose median sales fall under a cap, **not a feed of active homes under that price**; market-report form. Do not promise listings. |
| Relocation | `/moving-to/moorestown/` and generated served-town pages | Review content and contact path for each town. |
| Town choice | `/town-matcher/` | Uses `BaseLayout`; accepted submission fires Meta `TownMatcherCompleted`, not standard seller `Lead`. |
| First-time buyer | `/first-time-buyer-checklist/` | Buyer checklist request. |
| Brand | `/` | Review current content and seller path. |

Prioritized gaps (follow-up implementation, outside this documentation task):

1. **Launch blockers:** compliant immutable ad combinations; Google tag/consent and valid GA4 event
   mapping; verified call/form measurement; reviewed production pages. Keep the campaign paused if
   any fails. Correct automated assets that misdescribe Steven before use.
2. **Seller service destination:** proposed `/sell/` with process, served areas, existing net-sheet
   conversation, brokerage lockup and contact/Cell CTA. It does not exist today; do not use as a URL.
3. **Offer alignment:** clarify that `/home-value/` provides town sales figures. Do not add a CMA or
   valuation offer as an assumption. Existing calculator queries can be served organically by
   accurate guide content; rebuilding tools is not required by this strategy.
4. **Buyer affordability:** reviewed explanatory content with dated assumptions and limits; distinguish
   town median from mortgage eligibility. Hold that paid group until it exists.
5. **Funnel measurement:** instrument `/cash-offer/` for Google only with the requisite consent surface;
   add analytics.ts completion dispatch to town matcher before using it as a Google/GA4 goal.
6. **Trust:** use verifiable licensing, brokerage and documented local service. No testimonials today.
   Any later real review requests must be neutral, unincentivized and never fabricated; confirm LSA's
   category requirements before including it in forecasts.

## 6. Conversion tracking plan

### Observed implementation versus proposed work

`src/utils/analytics.ts` dispatches Matomo positional category/action/name/value and calls GA4
using the action as event name. Actions contain spaces, so implement a GA4-safe snake_case mapping
before depending on GA4 events. Keep Matomo's existing labels stable. `PUBLIC_GA4_ID` is optional;
code presence does not prove production configuration. No Google Ads conversion dispatch was found.

`BaseLayout.astro` seeds Matomo with `requireCookieConsent`: cookieless collection before consent,
cookies after grant. `consent.ts` loads GA4 only on grant. Its current deny/reset handling clears
Matomo cookie consent but does not fully stop a previously loaded GA4 instance. Google Ads work must
address revocation and reset as well as initial grant; `window.gtag` existence is not permission.
`MetaPixel.astro` explicitly documents an owner-approved, ungated Pixel implementation. Preserve
that recorded decision in this task; it is not authority to install ungated Google Ads tracking.

| Existing source | Proposed normalized GA4 event | Optimization role |
|---|---|---|
| `Contact / Phone Click / <location>` from analytics.ts | `phone_click` | Secondary diagnostic; a tap is not a connected call. |
| Google call reporting, if available | Platform call action | Primary only after a connected/qualified-call rule is configured and tested. A provisional 60-second threshold is a proxy to validate with Steven, not proof of quality. |
| `Lead / Contact Form` | `contact_form_submit` | Candidate primary after accepted response; distinguish seller intent/net-sheet request from general or buyer inquiry. |
| `Lead / Market Report Request` | `market_report_request` | Initially secondary; report forms include buyer intent too. Do not label every report a seller lead. |
| `Lead / Qualification Quiz` with temperature/score | `qualification_quiz_submit` | Primary only for verified seller-qualified submissions; score is not money. Add non-identifying intent mapping. |
| `Lead / Seller Checklist Submit` | `seller_checklist_submit` | Secondary initially; promote only if quality supports it. |
| `Lead / Buyer Checklist Submit` | `buyer_checklist_submit` | Buyer diagnostic initially, never seller campaign goal. |
| `Lead / Exit Intent Popup` | `exit_popup_submit` | Secondary; avoid optimizing to easy email signups. |
| Meta `Lead` in cash-offer.astro after accepted qualified submission | Proposed `cash_offer_qualified` | Meta seller goal today; Google dispatch is missing. Audit server notification/qualification outcome before treating it as qualified. |
| Meta `TownMatcherCompleted` after accepted submission | Proposed `town_matcher_submit` | Buyer-only completion; currently no equivalent analytics.ts completion call. |
| `Lead / Thank You Page View`, Form Start, CTA Click, scroll | Normalized diagnostic names if retained | Never primary conversions. Reloading a thank-you URL must not create a lead. |

### Implementation specification (not installed here)

1. Configure Matomo goals for the exact successful actions and separate seller/buyer reporting.
   Normalize GA4 names in analytics.ts while retaining Matomo taxonomy. Add non-identifying
   `lead_type`, `intent` and placement where needed; never send email, phone, address, free-text
   messages, income or quiz answers to analytics/ad events or URL parameters.
2. Add an Ads `AW-` ID and explicit per-action label allowlist. Use **direct Ads conversion tags as
   the sole bidding source** initially; GA4 key events are for analysis, not duplicate primary Ads
   imports. Use one-count per lead action and a non-PII submission ID for retries/deduplication.
   Cross-action repeats still need CRM deduplication; a checklist then a contact form is not two
   unique people. Later offline qualified-lead imports must not double-count the same primary stage.
3. Use a shared consent-aware Google loader; configure GA4 and Ads independently even if either
   loads gtag first (the current GA4 guard skips when gtag already exists). Set Consent Mode v2
   defaults for `ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization` to denied
   before configuration. **Basic consent mode:** no Google tag network loads/pings before explicit
   grant; no replay of pre-consent conversions. Update choices on grant, denial, reset and tab
   changes; guard each dispatch by current consent and stop collection on withdrawal. Do not assume
   consent modeling works: basic mode may leave attribution gaps. Validate eligibility separately.
4. Calls from ads: turn on reporting where supported, verify forwarding routes to Steven's cell,
   retain visible Cell labeling and reconcile duration with Steven's quality notes. Website call
   clicks remain secondary unless a separately consented website-call reporting implementation is
   verified. Do not count both a click and its connected call as primary. No recordings assumed.
5. Google: enable auto-tagging if approved. Use valid ValueTrack tokens such as
   `utm_source=google&utm_medium=cpc&utm_campaign=seller_search&utm_content={creative}&utm_term={keyword}`;
   use `{campaignid}` and `{adgroupid}` for IDs if needed, not unsupported `{campaign}`/`{adgroup}`.
   Smart support may differ: use a static campaign slug where necessary. Meta uses
   `utm_source=meta&utm_medium=paid_social&utm_campaign=seller_pilot&utm_content=<approved_asset_id>`.
   Business Profile organic link can use `utm_source=google&utm_medium=organic&utm_campaign=gbp`.
6. Audit attribution through guide → contact → successful intake. Some funnels already collect UTMs;
   do not assume all forms persist them or that gclid/gbraid/wbraid storage exists. Proposed changes
   must preserve only consent-permitted identifiers, update intake/schema and privacy disclosures,
   test persistence and limit retention/access. Keep PII out of query strings and analytics referrers.
7. Later import qualified conversations/appointments with allowed click identifiers and consent,
   deduplicated against CRM outcomes. Enhanced conversions/hashed contact uploads are deferred:
   hashing does not remove consent, policy or disclosure requirements. Never upload hardship,
   protected-class or financial qualification data for targeting.

Report GA4/Ads gaps from declined consent and blockers explicitly. Matomo cookieless totals,
Google attribution, Meta attribution and deduplicated CRM leads will differ; do not add them together.

## 7. Budget pacing and review

Steven supplies the total cash ceiling, dates, daily settings, acceptable qualified-lead cost and
any allocation between channels. This strategy authorizes **zero spending**. Do not increase spend,
add billing or chase qualifying promo spend merely to unlock $500. Offer eligibility and budget
approval precede a launch decision. A credit is reported separately from gross media cost and
actual billed cash, and may expire unused.

For an unchanged full-month Search budget, a planning bound is daily budget ≤ approved monthly
ceiling / 30.4. Google notes most campaigns can bill up to 2× the average daily budget on one day
and 30.4× over a month; campaign exceptions and budget changes matter. A daily setting is not a
hard pilot-total cap. [Google spending limits](https://support.google.com/google-ads/answer/10486637)

- Before activation, record the exact ceiling/run dates, pilot stop condition, any account limit
  available, and owner of daily pacing checks. Schedule an end-date/pause where supported and a
  reminder before credit expiry; neither billing nor campaigns are assumed to stop at credit exhaustion.
- Compare cumulative gross spend, applied credit and cash exposure to the approved ceiling daily
  early on. Inspect billing delay and leave headroom; alerts and scripts are not guaranteed hard caps.
  Pause on tracking/compliance failure or approaching the authorized limit. Only Steven authorizes
  further spending or reallocations.
- Weekly: spend by theme; accepted submissions; unique seller/buyer inquiries; qualified
  conversations; appointments; cost per qualified seller; missed calls and response time. Record
  spam, duplicate and out-of-area rates. Steven supplies the quality definition and cost target.
- If a theme reaches a pre-agreed no-result spend limit, pause and investigate. Do not invent a
  target CPA, guaranteed lead count or financial return. If too little data arrives, report
  “inconclusive” and keep spending within the approved limit.

## 8. Retargeting within Housing policy

No retargeting in the initial pilot. Do not infer general permission from a generic ads skill.
Google's older Housing FAQ conditionally permits remarketing/Customer Match without prohibited
signals, while its current restricted-targeting documentation distinguishes audience types.
Use a conservative launch posture: **no Google visitor lists, Customer Match, lookalikes or
advertiser-curated audience signals in this plan** until the specific product/account policy is
verified; Search intent and permitted geography suffice. Never use negative lists to recreate a
prohibited positive audience. [Google Housing FAQ](https://support.google.com/adspolicy/answer/9997418?hl=en),
[restricted targeting](https://support.google.com/adspolicy/answer/143465?hl=en)

If Meta later permits a seller-page visitor/engagement Custom Audience under Housing, test a
short, consent-appropriate window (for example 30 days) only with Steven's separate budget and
policy review. Use broad permitted geography and the platform's enforced radius (verify the
current Housing minimum, commonly 15 miles, in setup); do not carve neighborhoods out using ZIPs,
protected traits or proxies. No lookalike/Special Ad Audience workaround, income/credit segments,
divorce/foreclosure audiences, or customer-list upload in this initial design. Use neutral service
creative; do not imply knowledge of a person's finances or selling circumstances. Suppress recent
leads only where currently permitted and based on neutral conversion status; never treat suppression
as a means to discriminate. If permitted audience volume is too small, skip retargeting.
Meta's controls must be rechecked at launch; its discrimination framework is described in
[Meta's Housing advertising overview](https://about.fb.com/wp-content/uploads/2023/01/Toward_fairness_in_personalized_ads.pdf).

## 9. Checklist for every ad and landing page

Repository requirements are the minimum, even where a platform allows more. Brokerage reviews
legal compliance for the actual format. The NJ rule applies to electronic advertising; keep a
record of the reviewed rendering, not only a spreadsheet of asset text.
[NJDOBI advertising-rule text](https://www.nj.gov/dobi/proposed/aa260120njac11_5.pdf)

- [ ] **Real Broker, LLC** followed by **Licensed Real Estate Broker**, brokerage first and larger
  or demonstrably more prominent than **Steven Frato**, his licensed name. Merely appearing
  earlier in a small description is insufficient if his headline dominates.
- [ ] Steven is described only as a New Jersey real estate agent/local agent or Real Estate
  Salesperson; no “data analyst”, “analyst”, “data scientist”, “numbers guy” or prior career claims.
  Remove them from all AI suggestions. Use recent sales/local sales data only as a service.
- [ ] Every phone display identified **Cell (609) 496-3330**. Test call assets and substituted
  forwarding displays, not just body copy. A1 must reserve room for mandatory disclosures.
- [ ] Brokerage website link or required brokerage main-office phone disclosure under the project
  guide; landing pages retain BrandLockup and brokerage link. Do not invent an office address.
- [ ] All asset combinations, truncation, mobile placements, native lead forms, auto-created video
  and dynamic text preserve required identity. Disable unsafe automation. If unachievable,
  reject the format; do not rely on the destination footer to fix it.
- [ ] No commission wording on the website or in ad copy; no superlatives, guarantees, unsupported
  savings, “best/#1”, invented transactions, testimonials, stars or review claims.
- [ ] No CMA/free personal valuation, calculator, instant estimate or active-inventory promise
  unsupported by the destination. Dated local figures are verifiable and never a personal prediction.
- [ ] No market-type labels. No tax/legal/lending advice, refunds or approvals promised; educational
  tax content needs current sources and limitations, not fear-based targeting.
- [ ] Fair Housing: describe places and homes, never who lives there or belongs there. No “good
  schools”, “family-friendly”, safety claims or resident-type preferences. Images and form questions
  must not steer or exclude protected groups. Equal Housing Opportunity treatment where applicable.
- [ ] Meta Housing category selected; Google Housing restrictions respected, all restricted
  demographics enabled without exclusions/bid adjustments; no ZIPs or proxy targeting.
- [ ] Correct canonical host, working existing final URL, privacy link, truthful offer, consent-aware
  Google tracking, validated intake, notification and response coverage verified.
- [ ] Steven authorized this campaign's cash ceiling and dates; promotion terms recorded.

## 10. Angles for A1 (not final copy)

Seller priorities: understanding net proceeds before listing; transfer-fee/exit-tax education;
recent sales in a served town; preparing for a first sale with the existing checklist; discussing
listing versus cash/as-is options after offer review; direct access to a local NJ real estate agent.
Buyer priorities later: understanding town sale prices, relocation steps, town choice and the buyer
checklist. Affordability and price-band angles must match educational content, not promise a loan
amount or available listings. No personal valuation angle is authorized.

Use clarity and reduced effort from the marketing-psychology skill: answer the immediate question,
name the next step and disclose the limits. Do not use loss aversion to frighten nonresident sellers,
false scarcity, invented authority or social proof. A1 owns the wizard's 30/90-character asset
validation and served-combination review; no finished headlines or descriptions are supplied here.

## 11. Test plan and handoff

| Test | Before / during | Evidence / decision |
|---|---|---|
| T0 Compliance and destination | Before launch | Review each rendered combination, call display, category/geo settings, live URL/redirect and offer match. Any failure blocks activation. |
| T1 Consent and analytics | Before launch | Fresh/denied/granted/revoked/reset/tab-change states: no Google requests before grant or after withdrawal; Matomo cookieless behavior retained; GA4 valid names; one Ads event per allowed successful submission. Test GA4-only, Ads-only and both IDs. |
| T2 Intake and calls | Before launch | Each promoted form: accepted, invalid, duplicate/retry and server-failure paths. Failed submissions emit no success; thank-you refresh no conversion. Verify notification/CRM delivery, guide→contact UTMs, correct cell routing and call reporting. No live paid test clicks needed. |
| T3 Promo pilot | Authorized run only | Coherent seller theme and single destination. Reconcile spend/credit/cash daily, terms and qualified outcomes weekly. Smart reporting may not support theme-level attribution: label limits rather than assign causality. |
| T4 Search intent | After pilot, approved budget | Compare listing-agent versus fee education by qualified seller conversations and appointments, not CTR alone. Distinguish intent mix from creative effects. |
| T5 Creative or page | Once volume supports a comparison | One variable at a time: two approved angles on the same intent/page, or a future seller page versus interim page with the same ad. Keep budget, geo and timing comparable. Do not send affordability tests to an unanswered page. |
| T6 Bidding | Only after measurement is reliable | Separate approved experiment, measure cost per qualified seller with CRM lag; no mandatory conversion-count threshold or automatic spend increase. |
| T7 Meta | Optional separate approved budget | Website qualified seller completion versus integrated higher-intent native form, matched offer/geo. Compare unique qualified conversations, response time and appointments; buyer town matcher tracked separately. |

For a paid comparison, predeclare the success metric, minimum detectable difference, sample plan,
run window and spend stop before launch using observed baseline rates. No baseline exists here;
a $500 credit alone is unlikely to establish statistical certainty. A two-week observation window
can expose issues, but is not evidence of significance. Sequential Smart URL changes are directional,
not a controlled A/B test. Report denominators and qualification lag; do not select a winner from
one or two leads or spend more to force significance.

Weekly owner checklist: review terms/negatives, pacing and credit expiry, lead quality/response,
consent/tag health, disapprovals and newly generated assets. Record each change and its date.
Handoff to Steven: actual promo terms, budget/dates, preferred seller theme and answering hours.
Handoff to implementation: consent/tag and attribution gaps in section 6, any chosen page gaps,
and native-form integration only if selected. Handoff to A1: angles, observed character limits and
mandatory format disclosures. No campaign launch or offer expansion is implied by this document.
