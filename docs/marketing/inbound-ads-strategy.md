# Inbound and paid ads strategy

Status: draft for Steven's review, Dec 2026. Nothing in this document has been launched, and
nothing gets spent until Steven sets the budget himself. Ad copy is written separately (task A1).
This document gives the plan, the angles and the rules that copy has to follow.

**Goal:** seller leads first, buyer leads second, from Burlington, Mercer and Camden Counties.
**Who is advertising:** Real Broker, LLC, Licensed Real Estate Broker, with Steven Frato as Real
Estate Salesperson (NJ License #2567370). Describe Steven only as a New Jersey real estate agent.
See `AGENTS.md` and `CLAUDE.md`.

---

## 1. What we start with

| Asset | State |
|---|---|
| Google promo credit | $500, offered through the Business Profile flow for a simplified ("Smart") campaign. **Read the offer terms in the account before accepting.** These credits usually need a minimum spend in a set window first, and that spend is Steven's decision. |
| Call number | (609) 496-3330, labelled **Cell** in every ad and asset (N.J.A.C. 11:5-6.1(d)) |
| Default final URL | `https://www.stevenfrato.com/` (home page) |
| Special ad category | Housing on Google and Meta: no targeting or exclusion by age, gender, parental status, marital status or ZIP code |
| Organic demand (GSC, last 3 months) | `nj exit tax calculator` (141 impressions, most clicks), `home value estimator` (772 impressions), `south brunswick median home price`, `nj transfer tax calculator`, many `how much house can i afford in moorestown` variants |
| Offers on the site | Seller net sheet (`/nj-seller-closing-costs/`, "Ask Steven"), market report form, first-time seller and buyer checklists, cash-offer intake, town matcher, contact form and qualification quiz |
| Not available | No free CMA or instant valuation offer, no calculator tools (the `/tools/*` pages were retired and 301), and no testimonials |
| Tracking | Matomo (cookieless until consent), GA4 loaded only after consent, Meta Pixel on every page (not consent-gated, an owner-approved decision recorded in `MetaPixel.astro`). There is no Google Ads tag yet. |

What the GSC data tells us: the searches that already find the site are seller money questions
(exit tax, transfer fee, what is my home worth) and buyer budget questions in particular towns. Paid
search should start with those two groups, because the site already has pages that answer them.

---

## 2. Campaign architecture

### 2.1 Options compared

| Option | Fit for Steven | Control | Verdict |
|---|---|---|---|
| **Smart campaign** (Business Profile flow) | Easy, and the $500 credit is tied to it | Low. Keyword *themes* rather than keywords, one final URL, little search-term control, small reporting | **Use it for the credit** with the guardrails in 2.2. Google has been moving Smart campaigns into Performance Max. If the flow offers PMax instead, apply the PMax guardrails below. |
| **Search campaign** (Expert mode) | Best fit for seller intent: exact and phrase keywords, one landing page per ad group, negatives, call assets | High | **The main campaign after the credit.** |
| **Performance Max** | Spends across YouTube, Display, Discover and Gmail. Tends to find cheap, low-intent form fills. Housing limits weaken its audience signals | Low to medium | **Not yet.** Revisit only after Search has 30 or more tracked conversions a month and offline lead quality is being fed back. |
| **Local Services Ads** (Google Screened, pay per lead) | Real estate agents are an LSA category in many US markets. Charged per lead, not per click, and appears above Search ads | Low (Google sets the ranking from reviews, responsiveness and budget) | **Check eligibility now.** Steven checks it in the LSA sign-up flow for his service-area towns. It needs license verification and a background check, and the brokerage may have to confirm. Reviews strongly affect ranking, and there are none yet, so expect slow volume at first. |
| **Meta lead ads** (Facebook/Instagram, Housing category) | Good for sellers who are *thinking about* selling but not searching yet. The pixel and the cash-offer and town-matcher funnels are already built | Medium. Housing category means a broad audience with at least a 15-mile radius and no lookalikes | **Second channel**, after Google Search is tracking properly. Send traffic to the site funnels (`/cash-offer/`, `/town-matcher/`) rather than instant forms, so leads go through our intake, gate and drip. |

### 2.2 Phase 1: the $500 credit (Smart campaign)

What to set up (Steven does this in the Google Ads UI, with his own budget):

1. **Business name:** the account and ads must carry **Real Broker, LLC** as well as Steven's name. If the
   Smart flow uses only the Business Profile name, check that the profile name and the ad text together
   meet the rule: brokerage named, and more prominent than Steven (see section 7).
2. **Final URL:** the home page leads with a buyer message ("Get in a house and start building your
   equity"). For a seller-first campaign, set the final URL to **`/home-value/`** or
   **`/nj-seller-closing-costs/`**. If the flow insists on the home page, accept it and treat it as a known
   weakness. Gap G1 below fixes this properly.
3. **Location:** the Burlington, Mercer and Camden county areas, or a radius around Bordentown that covers
   them. ZIP targeting is not allowed under Housing. Set "people in or regularly in" the area, not
   "interested in".
4. **Keyword themes:** keep to five to seven seller themes from section 3 (for example "sell my house",
   "home value", "real estate agent", "NJ realty transfer fee", "exit tax"). Remove any theme Google
   adds automatically that points at rentals, jobs or licensing.
5. **Negative themes:** add every negative keyword theme the flow accepts, using section 3.3.
6. **Call button:** (609) 496-3330, with the label "Cell" in the ad text. Turn call reporting on.
7. **Ad text:** from task A1, checked against section 7 before it is saved. **Review every ad Google's
   generator suggests**; it reads the site and has written "data analyst" before.

What the credit is for: learning which seller themes bring calls and form fills, at a cost that is
mostly Google's money. It is not meant to run unattended.

### 2.3 Phase 2: Search campaign (after the credit, if Steven approves a budget)

| Campaign | Ad groups | Match types | Bidding |
|---|---|---|---|
| **S-Seller** (most of whatever budget Steven sets) | 1 Sell + agent (sell my house / listing agent + county or town), 2 Home value (what is my home worth + town), 3 Closing costs and fees (transfer fee, exit tax, seller closing costs NJ), 4 Cash/as-is (sell house fast/as-is NJ, to `/cash-offer/`) | Exact and phrase only | Manual CPC or Maximize Clicks with a bid cap for the first 30 conversions, then Maximize Conversions with seller form + qualified calls as the primary goals |
| **B-Buyer** (smaller share) | 1 Town buyers (homes for sale / real estate agent + town), 2 Affordability (how much house can I afford in + town), 3 First-time buyer NJ | Exact and phrase | Same, with buyer conversions as primary goals for this campaign only |
| **Brand** (tiny) | "steven frato", "steven frato real estate" | Exact | Manual CPC. Protects the name and is cheap |

Settings for every campaign: Search Network only (no Display expansion, no search partners at first),
call assets with the "Cell" label in the text, a location asset is not used (no office address is
published), sitelinks to `/home-value/`, `/nj-seller-closing-costs/`, `/first-time-seller-checklist/`
and `/contact/`, and ad schedule matching the hours Steven can answer his cell.

### 2.4 Phase 3: Meta (optional, once Google is measured)

- **Seller campaign:** Housing special ad category, objective Leads with website conversions, optimise
  on the existing `Lead` event, which `cash-offer.astro` fires only for qualified sellers. Destination
  `/cash-offer/`. Audience: the three counties as a radius of 15 miles or more, broad, no detailed
  targeting.
- **Buyer campaign:** destination `/town-matcher/`, optimise on `TownMatcherCompleted`.
- Do not use Meta instant forms at first. They bypass our validation, the registration gate and the
  drip enrolment, and they usually bring lower-intent leads.

---

## 3. Keyword themes and negatives

### 3.1 Seller themes (primary)

| Theme | Example keywords (exact/phrase) | Source / intent |
|---|---|---|
| Exit tax and transfer fee | `nj exit tax`, `nj exit tax calculator`, `nj realty transfer fee`, `nj transfer tax calculator`, `nj seller closing costs`, `who pays transfer tax in nj` | GSC top clicks. High seller intent: people about to sell |
| Home value | `what is my home worth [town]`, `home value [town] nj`, `[town] home prices`, `home value estimator nj` | GSC 772 impressions on `home value estimator`. See the warning below |
| Sell + agent | `sell my house [town] nj`, `listing agent [county] county`, `real estate agent [town] nj`, `how to sell my house nj` | Core seller intent |
| Cash / as-is | `sell house as is nj`, `sell my house fast [county] county`, `cash offer house nj` | Goes to `/cash-offer/`, which compares a direct cash sale with a listing |
| Timing and first sale | `first time selling a house nj`, `when to sell my house`, `selling a house checklist` | Goes to `/first-time-seller-checklist/` |

Warning about "estimator" and "calculator": there is no calculator or instant estimate on the site
any more. An ad that promises one is misleading and will get a poor landing page experience score.
Bid on these words only with ad text that says what the page really has (the fee schedule and exit tax
figures worked out, or recent sale prices by town). Gap G2 would let us honestly use the word again.

### 3.2 Buyer themes (secondary)

| Theme | Example keywords | Landing page |
|---|---|---|
| Affordability by town | `how much house can i afford in moorestown` (and other towns), `[town] home prices` | Town page `/market/[county]/[town]/` (gap G3) |
| Price range | `homes under 400k burlington county`, `houses under 300k camden county` | `/market/[county]/price/homes-under-[n]k/` |
| Relocation | `moving to [town] nj`, `living in [town] nj` | `/moving-to/[town]/` |
| First-time buyer | `first time home buyer nj`, `first time buyer checklist nj` | `/first-time-buyer-checklist/` |
| Town choice | `best towns to live in south jersey` is a Fair Housing risk as ad text. Bid on `south jersey towns`, `where to live south jersey` | `/town-matcher/` |

### 3.3 Negative keywords (account-level list)

| Group | Negatives |
|---|---|
| Out of area | `south brunswick`, `middlesex`, `monmouth`, `ocean county`, `bergen`, `essex`, `hudson`, `morris`, `somerset`, `union county`, `philadelphia`, `pa`, `pennsylvania`, `delaware`, `new york`, `ny`. Note: `south brunswick median home price` appears in GSC from the retired Middlesex pages, so it is **not** demand we can serve. |
| Portals and DIY | `zillow`, `zestimate`, `redfin`, `realtor.com`, `trulia`, `fsbo`, `for sale by owner`, `opendoor`, `offerpad` |
| Rentals | `rent`, `rental`, `rentals`, `apartment`, `apartments`, `lease`, `section 8`, `landlord`, `tenant` |
| Careers and licensing | `job`, `jobs`, `salary`, `career`, `license`, `course`, `exam`, `school`, `become a`, `hiring` |
| Commission and fees | `commission`, `commission rate`, `discount realtor`, `flat fee`, `1 percent` (we never discuss commission in ads, and these searches want a price comparison) |
| Non-housing tax noise | `exit tax florida`, `exit tax new york`, `property tax appeal`, `tax lien`, `sheriff sale` (review: foreclosure searches can be sellers, decide after seeing search terms) |
| Other | `free` alone is *not* a negative (people search "free home value"), `mortgage rates`, `refinance`, `heloc`, `appraiser`, `home inspector`, `contractor` |

Review the search-terms report weekly in Search campaigns and add to this list. Smart campaigns show
less, so check what they do show.

---

## 4. Landing pages

### 4.1 One page per theme (existing pages)

| Theme | Landing page | Conversion on the page |
|---|---|---|
| Exit tax / transfer fee / closing costs | `/nj-seller-closing-costs/` (anchors `#exit-tax`) | "Want a net sheet for your home?" → `/contact/` |
| Home value | `/home-value/` (hub), then the town page `/market/[county]/[town]/` | Market report form, exit popup |
| Sell + agent | Town page for town keywords, otherwise `/home-value/` | Market report form, call |
| Cash / as-is | `/cash-offer/` (LandingLayout, no navigation) | Cash-offer intake (Meta `Lead` for qualified sellers) |
| First sale | `/first-time-seller-checklist/` | Seller checklist form |
| Affordability by town | Town page | Market report form, call |
| Price range | `/market/[county]/price/homes-under-[n]k/` | Market report form |
| Relocation | `/moving-to/[town]/` | Contact / quiz |
| Town choice | `/town-matcher/` | Town matcher |
| First-time buyer | `/first-time-buyer-checklist/` | Buyer checklist form |
| Brand | `/` | Any |

### 4.2 Landing page gaps

| # | Gap | Why it matters | Suggested fix |
|---|---|---|---|
| G1 | **No seller landing page for ads.** The home page leads with a buyer message, and its `<title>` says "NJ Realtor — Burlington County Real Estate" while the site covers three counties. | The Smart campaign's single final URL is the home page by default. A seller searching "sell my house" lands on a buyer headline. | A `/sell/` page (or a LandingLayout page like `/cash-offer/`) for listing with Steven: how he prices from recent local sales, the net sheet offer, the brokerage lockup, a call button labelled Cell. Also confirm Steven is a NAR member before using "Realtor" (a trademark) anywhere; otherwise say "real estate agent". |
| G2 | **No exit tax / transfer fee calculator.** | It is the best-clicking organic query, and ads cannot honestly say "calculator". | A small calculator on `/nj-seller-closing-costs/` using the schedule and the 2%/10.75% rule the page already states. Track use as an Engagement event and the net sheet request as the conversion. |
| G3 | **No affordability content on town pages.** | Many "how much house can I afford in Moorestown" queries land on a page that does not answer the question. | An affordability section on town pages: the town's median sale price and what income and down payment that implies, with clear assumptions. No lender claims and no rate promises. Describe the homes, never who lives there. |
| G4 | **No valuation offer.** | "Home value" searchers expect a number. Without a CMA offer the page gives town figures only. | Steven decides whether to offer a free comparative market analysis. If he does, it becomes the main seller conversion. If not, ad copy must not imply a personal valuation. |
| G5 | **No social proof.** | Searchers comparing agents look for reviews. LSA ranking depends on them. | Ask past clients for Google reviews on the Business Profile. Never write or imply testimonials that do not exist. |
| G6 | **No tracking on `/cash-offer/` beyond the Meta Pixel.** | LandingLayout leaves out Matomo and CookieConsent, so GA4 and a consent-gated Google Ads tag can never fire there. | Add the consent banner and the Google Ads tag to LandingLayout (section 5), or use `/cash-offer/` only for Meta traffic. |

---

## 5. Conversion tracking plan

### 5.1 Principles

- One source of truth for site events: `src/utils/analytics.ts` `trackEvent()`. Add Google Ads
  dispatch there, not as separate snippets in each component.
- **The Google Ads tag is consent-gated**, like GA4: load it in `consent.ts` `applyConsent('granted')`
  (next to `loadGA4()`), with Consent Mode v2 defaults set to denied before anything loads. Without
  consent, Google models conversions; that is acceptable.
- Calls from the ad's call button are tracked by Google itself and need no site tag.

### 5.2 Conversions

| Conversion | Source today | Google Ads action | Primary? |
|---|---|---|---|
| Call from ad (call asset / Smart call button) | Google forwarding number, calls of 60 seconds or more | Calls from ads | **Yes** (seller and buyer) |
| Click-to-call on site | `initLinkTracking()` → `Contact / Phone Click / <location>` | Phone click (website) | Secondary (a click is not a call) |
| Market report request | `Lead / Market Report Request` | Seller lead | **Yes** |
| Contact form (incl. net sheet request) | `Lead / Contact Form` | Contact lead | **Yes** |
| Qualification quiz complete | `Lead / ...` (QualificationQuiz, value = lead score) | Quiz lead, value = score | **Yes** |
| Seller checklist | `Lead / Seller Checklist Submit` | Seller checklist | **Yes** (seller campaign) |
| Buyer checklist | `Lead / Buyer Checklist Submit` | Buyer checklist | **Yes** (buyer campaign only) |
| Cash-offer qualified seller | Meta `Lead` in `cash-offer.astro` (no Matomo/GA4 there today, gap G6) | Cash-offer lead | Yes, once G6 is fixed |
| Town matcher complete | Meta `TownMatcherCompleted` | Town matcher | Buyer campaign |
| Exit popup signup | `Lead / Exit Intent Popup` | Secondary | No (would teach the bidder to buy popup signups) |
| Thank-you page view | `Lead / Thank You Page View` | Do not use (it would double-count the form events) | No |

### 5.3 Implementation notes

1. **GA4 event names.** `trackEvent()` sends the Matomo action as the GA4 event name, so GA4 receives
   names like `Market Report Request`. GA4 event names may only use letters, numbers and underscores,
   so events with spaces may be dropped or rejected. Map them to snake_case for GA4 (for example
   `generate_lead` with `lead_type: market_report`) before importing GA4 conversions into Google Ads.
2. **Google Ads tag.** Add `PUBLIC_GADS_ID` (the `AW-` ID) and a table of conversion labels. In
   `trackEvent()`, when `window.gtag` exists and the event is in that table, send
   `gtag('event', 'conversion', { send_to: 'AW-.../label', value })`. Fire it only on server success
   (the same places the `Lead` events fire now), never on button click.
3. **Lead quality.** Store `gclid`/`gbraid`/`wbraid`, `fbclid` and UTM parameters with the lead in
   Supabase at intake. Later, import "met with Steven" and "listing signed" as offline conversions so
   bidding learns from real leads, not form fills. Any such change updates `/privacy/`.
4. **Enhanced conversions** (hashed email) only with consent, and only after `/privacy/` says so.
5. **Matomo.** Create goals in idSite 27 for the same Lead actions, so ad traffic (`utm_source=google`,
   `utm_medium=cpc`) can be compared with organic traffic in a tool that also counts cookieless visits.
6. **UTMs.** Search: `utm_source=google&utm_medium=cpc&utm_campaign={campaign}&utm_content={adgroup}`,
   with auto-tagging on. Meta: `utm_source=meta&utm_medium=paid_social&utm_campaign=...`.
7. **Check before launch:** with `PUBLIC_ANALYTICS_DEBUG=true`, submit each form once and confirm the
   event in Matomo real-time, GA4 DebugView and Google Ads Tag Assistant.

---

## 6. Budget, pacing and retargeting

### 6.1 Budget rules

- **Steven sets every budget.** Nothing here authorizes spending: no campaign is turned on, no budget
  raised and no payment method added without Steven's explicit OK each time.
- Use the $500 credit first, inside whatever minimum spend its terms require, if Steven accepts them.
- After the credit, a simple split for Steven to adjust: most to S-Seller, a smaller share to B-Buyer,
  a token amount to Brand. Pick a daily budget Steven is comfortable losing for a full month while the
  campaign learns.
- **Pacing check weekly:** spend against the monthly figure Steven set, cost per tracked lead, and calls
  answered. If a theme has spent about three times Steven's target cost per lead with no conversion,
  pause it and tell Steven; do not move money between campaigns without asking.
- Google can spend up to twice the daily budget on a single day. The monthly total stays capped at
  about 30.4 times the daily figure. Set the daily budget with that in mind.

### 6.2 Retargeting within Housing policy

| Allowed | Not allowed |
|---|---|
| Website visitor lists (Google remarketing, Meta website custom audiences) for site visitors in the last 30 to 180 days, where the platform permits it under the Housing category | Targeting or excluding by age, gender, parental status, marital status or ZIP code |
| Excluding people who already converted | Lookalike or similar audiences on Meta, and similar segments on Google for housing ads |
| Customer lists only from people who opted in (our leads) and only if the platform permits them for Housing | Detailed targeting that stands in for a protected class (for example interests linked to religion, national origin or disability) |
| Same ad rules as prospecting: brokerage first, Cell label, Fair Housing language | Messages that suggest who should or shouldn't live somewhere |

Practical plan: one retargeting audience, "visited a seller page (`/nj-seller-closing-costs/`,
`/home-value/`, `/cash-offer/`, town pages) and did not convert", shown seller angles. Check the
current Housing rules in each platform before building it; they change.

---

## 7. Compliance checklist for every ad

Run every ad, asset, extension and auto-generated suggestion through this list before it goes live.

**Licensing (N.J.A.C. 11:5-6.1)**
- [ ] **Real Broker, LLC** appears, followed by **Licensed Real Estate Broker** (not "realty" or "real estate" alone).
- [ ] Steven's licensed name, **Steven Frato**, appears (in the ad or the business name shown with it).
- [ ] The brokerage is **more prominent** than Steven: it comes first or is larger. Never put Steven's name in the headline alone without the brokerage in the same ad.
- [ ] The phone number is labelled: "**Cell** (609) 496-3330".
- [ ] The landing page carries the BrandLockup and the footer link to the brokerage.

**How Steven is described**
- [ ] He is a "New Jersey real estate agent", "local agent" or "Real Estate Salesperson".
- [ ] **No "data analyst", "analyst", "data scientist" or "numbers guy"**, and no mention of a past analyst or government career. Remove it from any Google or Meta auto-generated text.
- [ ] Figures are "recent sales" or "local sales data": a service Steven offers as an agent, not a job title.
- [ ] "Realtor" only if Steven is a NAR member (confirm first).

**Claims**
- [ ] **No commission** wording at all (no rates, "low commission", "discount", "save on fees").
- [ ] **No superlatives or unprovable claims:** no "best", "#1", "top agent", "guaranteed", "highest price", "sell fast guaranteed", "lowest price".
- [ ] No testimonials, review stars or "trusted by" claims unless real and provided by Steven.
- [ ] No calculator, instant estimate or free valuation promised unless the page delivers it (gaps G2, G4).
- [ ] Any figure matches the site's data (`zipcodes.json`) and is dated.
- [ ] No market-type labels ("seller's market", "buyer's market").

**Fair Housing**
- [ ] Describes homes and places, never people: no "family-friendly", "good schools", "safe neighborhood", "perfect for young professionals", "quiet community", "exclusive".
- [ ] No targeting by protected class or proxies, and the Housing special ad category is on.
- [ ] Images (Meta) show homes or Steven, not a chosen type of resident.
- [ ] Equal Housing Opportunity statement or logo where the format allows it.

**Platform**
- [ ] Special ad category Housing is selected.
- [ ] Final URL is the page for that theme (section 4), on `https://www.stevenfrato.com`.
- [ ] Steven has approved the budget for this campaign.

---

## 8. Ad angles (for task A1, not final copy)

**Seller**
1. *Know your net before you list:* the NJ realty transfer fee and exit tax worked out, and a line-by-line net sheet.
2. *Nonresident sellers:* the exit tax is a prepayment, not an extra tax, and here is roughly what it comes to.
3. *Priced from recent local sales:* real figures for your town from recent sales, from a local agent.
4. *Two ways to sell:* a direct cash sale or a listing, compared side by side (`/cash-offer/`).
5. *First time selling:* a free three-page NJ seller checklist from getting ready to closing day.
6. *Local agent, three counties:* Burlington, Mercer and Camden, call or text Steven's cell.

**Buyer**
1. *What your budget buys in [town]:* recent sale prices for the town (after G3).
2. *Homes under $[n]K in [county] County:* the price-range pages.
3. *Not sure which town?* The town matcher sends about three South Jersey towns that fit.
4. *First-time buyer in NJ:* the buyer checklist.

Psychology to use honestly: loss aversion and clarity about money ("know what you'll walk away with"),
specific numbers over vague promises, low-friction next steps (a checklist or net sheet rather than a
"consultation"), and local familiarity. Do not use false scarcity or urgency, invented social proof or
fear about the market.

---

## 9. Test plan

| # | When | Test | Measure | Decide |
|---|---|---|---|---|
| T0 | Before launch | Every form and the click-to-call fire in Matomo, GA4 DebugView and Tag Assistant, both with and without consent | Events seen | Fix before any spend |
| T1 | Credit period | Seller themes in the Smart campaign: closing costs/exit tax vs home value vs sell + agent | Calls of 60s+, form leads, cost per lead per theme (where Smart reports it) | Which themes become Search ad groups |
| T2 | Credit period | Final URL `/home-value/` vs `/nj-seller-closing-costs/` (two short periods, or two Smart campaigns if Steven approves) | Conversion rate | Default seller page until G1 exists |
| T3 | Search, month 1 | Two ads per ad group from A1's angles (money clarity vs local recent sales) | CTR, conversion rate | Keep the winner, write a new challenger |
| T4 | Search, month 1 to 2 | Call-first (call asset prominent, call-only hours) vs form-first | Qualified conversations reported by Steven | Where to put the call button |
| T5 | After G1 | New `/sell/` page vs the best existing seller page | Seller conversion rate | Switch final URLs |
| T6 | After 30+ conversions a month | Manual CPC vs Maximize Conversions | Cost per qualified lead | Bidding strategy |
| T7 | After Google is stable, with Steven's budget | Meta seller campaign to `/cash-offer/` | Qualified `Lead` events, appointments | Keep Meta or not |

Run one test per campaign at a time, keep each running for at least two weeks or until each side has
enough conversions to compare, and judge by leads Steven says are real, not by clicks.

### Weekly routine (about 20 minutes)

1. Search terms: add negatives.
2. Spend against Steven's figure; flag anything over pace.
3. Conversions by theme, and lead quality notes from Steven.
4. Check auto-applied recommendations and auto-generated assets are **off** or reviewed against section 7.
5. Disapprovals and policy notices (Housing).
