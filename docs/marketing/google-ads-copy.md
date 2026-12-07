# Google Ads copy: simplified campaign

Status: **for Steven's approval, Dec 2026.** Nothing here has been entered in Google Ads, and
nothing is spent until Steven approves the copy and sets the budget himself. Built on
`docs/marketing/inbound-ads-strategy.md` (plan, angles, section 7 checklist),
`docs/marketing/seo-strategy.md` and the 2026-12-06 Search Console snapshot
(`data/seo/snapshots/2026-12-06/summary.md`).

Counts below are checked by `node scripts/ads/check-ad-copy.mjs`, which reads the tables in this
file, counts every line, and fails on a wrong count, an over-limit line or a broken rule
(section 5). Re-run it after any edit.

**Who is advertising:** Real Broker, LLC, Licensed Real Estate Broker, with Steven Frato as Real
Estate Salesperson. Every description opens with the brokerage, so in any ad that shows a
description the brokerage is read first. Steven's name is never in a headline.

**Final URL:** `https://www.stevenfrato.com/home-value/` (every town's median sale price, with
links to each town page). If Steven prefers the money angle, use
`/nj-seller-closing-costs/`; lines H3, L3, L4, D1 and D5 fit that page better (the net sheet offer
and the estimator are there). With C1 to C3 rejected, the set is now split evenly between town
prices and money questions, so either URL works. See the note on each line.

---

## 1. Final set

### Headlines (4, max 30 characters)

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| H1 | Recent Sale Prices by Town | 26 | **Specificity and curiosity.** The searcher wants a number for their own town; "by town" promises their town is in there, and the page delivers exactly that (the `/home-value/` hub). Concrete beats "free home value". |
| H2 | Selling a House in NJ? | 22 | **Self-selection.** A question that only a seller answers "yes" to. It mirrors the query wording ("sell my house nj") so the ad looks like the answer to what they typed. |
| H3 | Know Your Net Before You List | 29 | **Loss aversion and clarity:** what they will walk away with, not what the house is "worth". Backed by the net sheet offer on `/nj-seller-closing-costs/`. (Was the alternate; replaced "Same Agent From Call to Close" after Steven rejected C3.) |
| H4 | Burlington, Mercer, Camden NJ | 29 | **Local familiarity (unity).** People trust someone who works where they live. Three county names filter out Middlesex and Pennsylvania clicks that would waste money (S3 3.3). |

### Long headlines (5, max 90 characters)

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| L1 | Selling in Moorestown, Cherry Hill or Princeton? See Each Town's Recent Sale Prices | 83 | **Recognition.** Seeing your own town's name stops the scroll (the cocktail-party effect). One town per county; Moorestown (278) and Cherry Hill (322, under its old Burlington URL) drew the most town-page impressions in GSC. Promises town figures, which the page has, not individual sold listings, which it does not. |
| L2 | Check Your Town's Recent Sale Prices Before You Settle on a List Price | 70 | **Loss aversion, framed honestly.** Pricing wrong is the seller's biggest money risk; "before you settle" places the check at the moment it matters. No scare words and no claim about the market. |
| L3 | Ask for a Line-by-Line Net Sheet on Your Home Before You Set a List Price | 73 | **Reciprocity and specificity:** a concrete deliverable that the site already offers ("Want a net sheet for your home?" on `/nj-seller-closing-costs/`). (Was the alternate; replaced the "Call or Text" line after Steven rejected C1 to C3.) |
| L4 | Moving Out of NJ? Work Out the Exit Tax Minimum and Transfer Fee Before You List | 80 | **Clarity about money (mental accounting).** "nj exit tax calculator" is the site's best-clicking query (138 impressions, position 13.6). The new estimator on `/nj-seller-closing-costs/` shows the 2% exit-tax minimum and the realty transfer fee, so "work out" is something the page really does. It says "minimum" because the estimator gives the 2% floor, not the 10.75%-of-gain figure. |
| L5 | Free, No-Obligation Talk About Selling in Burlington, Mercer or Camden County | 77 | **Zero-price effect and regret aversion.** "Free" and "no obligation" lower the cost of the first step to nothing; the contact page already says consultations are free with no obligation. |

### Descriptions (5, max 90 characters)

Each starts with `Real Broker, LLC, Licensed Real Estate Broker. ` (47 characters), which leaves 43.

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| D1 | Real Broker, LLC, Licensed Real Estate Broker. Ask Steven Frato for a seller net sheet. | 87 | **Specific next step:** names the thing they get instead of making a promise about service. Pairs with H3 and L3. (Was the alternate; replaced "answers his own phone" after Steven rejected C1.) |
| D2 | Real Broker, LLC, Licensed Real Estate Broker. Call Steven Frato's cell. | 72 | **Low friction and directness.** One plain action. "Cell" identifies the number type, as N.J.A.C. 11:5-6.1(d) requires (the number itself sits in the call asset). "Or text" was dropped after Steven rejected C2. |
| D3 | Real Broker, LLC, Licensed Real Estate Broker. Town-by-town sale prices, Steven Frato. | 86 | **Specificity.** Repeats the H1 promise in the description, so headline and description agree whichever pair Google shows. |
| D4 | Real Broker, LLC, Licensed Real Estate Broker. Free, no-obligation talk with Steven Frato. | 90 | **Zero-price effect.** Pairs with L5; a soft first step for sellers who are months away. |
| D5 | Real Broker, LLC, Licensed Real Estate Broker. Steven Frato explains the NJ exit tax. | 85 | **Reciprocity.** Give the answer first (how the exit tax works); the page does that before it asks for anything. Best on the `/nj-seller-closing-costs/` final URL. |

---

## 2. Alternates (2 per type)

Swap one in for a final line if Steven turns that line down, or use them as the challenger in test T3.

| # | Text | Chars | Use it instead of | Why (psychology) |
|---|---|---|---|---|
| HA1 | Free NJ Seller Checklist | 24 | H2 in a checklist ad | **Zero-price effect** on a tangible item. Final URL would be `/first-time-seller-checklist/`, so use it only in a separate ad or campaign. |
| HA2 | NJ Transfer Fee and Exit Tax | 28 | H2 on the closing-costs URL | **Query match:** the words people type ("nj transfer tax calculator", "nj exit tax"). No "agent" wording. |
| LA1 | Cash Sale or a Listing? Compare Both Ways to Sell Your NJ Home Side by Side | 75 | L5 | **Contrast and autonomy:** two options laid side by side, and the seller chooses. `/cash-offer/` compares a direct cash sale with a listing. Use it only with that final URL, in its own ad. |
| LA2 | First Time Selling in NJ? Get the Free 3-Page Seller Checklist | 62 | L5 | **Foot in the door:** an email address is a smaller ask than a call. The checklist page says "3-page" and "free". Final URL would be `/first-time-seller-checklist/`, so use it only in a separate ad or campaign. |
| DA1 | Real Broker, LLC, Licensed Real Estate Broker. Steven Frato, REALTOR®. | 70 | D3 | **Authority (honest):** his NAR designation, used as Steven confirmed, uppercase with the ®. May catch "realtor" searches without using the word as a generic noun. |
| DA2 | Real Broker, LLC, Licensed Real Estate Broker. Free NJ seller checklist from Steven Frato. | 90 | D4 | **Zero-price effect** on a tangible item. Same final-URL caveat as LA2. |

---

## 3. Red-team pass: what changed from the pending draft

Four readers attacked the draft: a skeptical homeowner, NJ Real Estate Commission rules
(N.J.A.C. 11:5-6.1), Fair Housing, and Google Ads policy. Each finding and the change made:

| Draft line | Reader | Problem | Change |
|---|---|---|---|
| H "See What Sold in Your Town" | Homeowner, Google | Implies a list of sold homes. The site shows town medians and counts (Redfin, three months), not individual sales. A searcher who expects addresses bounces, and Google scores the landing page poorly. | H1 "Recent Sale Prices by Town" |
| H "Selling Your South Jersey Home" | Homeowner | Mercer (Princeton, Ewing, Hamilton) is usually called Central Jersey; those sellers may not see themselves in "South Jersey". | H2 "Selling a House in NJ?" (also closer to the query wording) |
| L "...See What Homes There Have Sold For" | Homeowner, Google | Same overclaim as the first headline. | L1 "...See Each Town's Recent Sale Prices" |
| L "Check What Homes Near You Sold For..." | Homeowner, Google | Same overclaim, and "near you" promises street-level precision the page does not have. | L2 "Check Your Town's Recent Sale Prices..." |
| L "...Read How the Exit Tax Works Before You List" | Homeowner | Reading is weak once the estimator exists. "Calculator" would overpromise: the estimator gives the 2% minimum, not the full figure. | L4 "Work Out the Exit Tax Minimum and Transfer Fee" |
| D "See your town's sales. Text Steven Frato." | Homeowner | "Sales" repeats the overclaim; the text offer is unconfirmed. | D3 "Town-by-town sale prices, Steven Frato." |
| D "Call or text Steven Frato directly." | NJ REC | 11:5-6.1(d) wants each phone number identified. Google does not allow a phone number in ad text, so the call asset carries the number; the description now names it as his cell. | D2 "Call Steven Frato's cell." ("or text" dropped: C2 rejected) |
| All headlines | NJ REC | Headlines carry neither the brokerage nor Steven's name. Google can show headlines without a description, so the ad then relies on the **business name** shown beside it to carry "Real Broker, LLC". | Kept (Steven's name stays out of headlines, per the brief). Flagged as C5. |
| "Agent" in the old H3 and L3 | NJ REC | A comment in `src/data/contact.ts` says the license type must read "Salesperson", not "agent". The site and CLAUDE.md use "real estate agent" as a description. | Both lines are gone (C1 to C3 rejected), so no line in the set says "agent" now. C4 only matters if a future line uses it. |
| "Answers his own phone", "call or text", "same agent from call to close" | Steven | Steven rejected all three claims (C1 to C3), Dec 2026. | Replaced by H3, L3 and D1 (the net sheet lines) and D2 "Call Steven Frato's cell."; three new alternates written (HA1, LA1, DA1) and run through the same checks |
| All | Fair Housing | Checked for people words (families, professionals, retirees, "safe", "quiet", schools). None found. Towns and counties are places, which is allowed. | No change needed |
| All | Google policy | Checked for excessive capitals, repeated punctuation, "!" (none used), phone numbers in text, superlatives and unverifiable claims. "Free" is backed by the contact page. Housing category: copy names no protected group. | No change needed |
| All | Homeowner | "Is this just another agent ad?" The set answers with checkable specifics (town figures, exit-tax minimum, his own cell) instead of adjectives. | No change needed |

**Humanizer pass.** Every line was read against the humanizer patterns: no em dashes, no "not
just X, it's Y", no rule-of-three lists, no "seamless/expert/trusted" vocabulary, no tailing
negations. Two draft lines read as slogans and were plainened: "See What Sold..." became a plain
noun phrase, and "Read How the Exit Tax Works" became the verb a seller would use ("work out").
"Same Agent From Call to Close" stays: it is the way a person says it out loud.

---

## 4. Claims that need Steven's confirmation

Nothing below goes live until Steven says yes. If he says no, use the named alternate.

| # | Claim | Lines | If not confirmed |
|---|---|---|---|
| C1 | Steven answers his own phone | (was D1, L3) | **Rejected by Steven.** Removed |
| C2 | (609) 496-3330 takes texts | (was D2, L3) | **Rejected by Steven.** D2 now says "Call Steven Frato's cell." |
| C3 | Same person from first call to closing | (was H3, L3) | **Rejected by Steven.** Removed |
| C4 | Real Broker's compliance team accepts "agent" in ad text (the license title is Salesperson; `src/data/contact.ts` reads 11:5-6.1(e) as naming the permitted terms) | None now | No line in the set uses "agent"; ask only if one is added |
| C5 | The business name shown with the ad is "Real Broker, LLC" (or a form Real approves) and is set before launch, so an ad showing only headlines still names the brokerage first. Same open question as S1-Q2 for the Business Profile | All | Ask Real compliance; do not launch until answered |
| C6 | Steven wants the town names in L1 (Moorestown, Cherry Hill, Princeton). Any served town works; keep one per county | L1 | Swap names and re-run the checker |
| C7 | Final URL: `/home-value/` (default) or `/nj-seller-closing-costs/` | All | Either works; the line notes say which fit each |

Facts checked against the repo: free, no-obligation consultations (`src/pages/contact.astro`);
net sheet offer and exit-tax/transfer-fee estimator (`src/pages/nj-seller-closing-costs.astro`);
free 3-page seller checklist (`src/pages/first-time-seller-checklist.astro`); Moorestown, Cherry
Hill and Princeton are live town pages (`src/data/town-mappings.ts`); town medians come from
Redfin over three months.

---

## 5. Compliance checklist (run before entering anything in Google)

The checker script enforces the items marked (script). The rest need a person.

**N.J.A.C. 11:5-6.1**
- [x] Every description starts with "Real Broker, LLC, Licensed Real Estate Broker" before "Steven Frato" (script)
- [x] "Licensed Real Estate Broker" follows the brokerage name; never "realty" or "real estate" alone (script)
- [x] Steven's name appears in every description and in no headline (script)
- [ ] Business name in the account names Real Broker, LLC (C5)
- [ ] Call asset uses (609) 496-3330; the ad text calls it his cell (D2)
- [ ] Landing page carries BrandLockup and the footer link to the brokerage (it does today; check after any redesign)

**How Steven is described**
- [x] No "analyst", "data analyst", "data scientist", "numbers guy" (script)
- [x] "REALTOR®" appears only in alternate DA1, uppercase with ® as his designation. Lowercase "realtor" never used (script)
- [ ] Every Google auto-generated asset or suggestion is reviewed and turned off; Google's generator has called him "Data Analyst" before

**Claims**
- [x] No commission, fee-discount or rate wording (script)
- [x] No top, best, expert, #1, guaranteed, highest, lowest (script)
- [x] No CMA, valuation, appraisal or "estimate your home's value" offer (script)
- [x] No market labels (seller's, buyer's, balanced, hot market) (script)
- [x] At most one "!" across the set; this set has none (script)
- [x] No invented figures; the only number is "3-Page", which the checklist page states
- [x] C1 to C3 answered by Steven (all rejected); no line makes those claims (check by hand: no "answers", "text" or "call to close")

**Fair Housing**
- [x] No people or demographic words (families, kids, singles, retirees, professionals, seniors, students, young, safe, quiet, schools, church) (script)
- [x] Places only (towns and counties)
- [ ] Housing special ad category is on in the account

**Google**
- [x] Headlines 30 or fewer, long headlines and descriptions 90 or fewer (script)
- [x] No phone number in ad text (script)
- [x] Exactly 4 headlines, 5 long headlines, 5 descriptions, and 2 alternates of each (script)
- [ ] Steven has approved this copy and set the budget
