# Google Ads copy: three ads (home value, seller checklist, buyer checklist)

Status: **for Steven's approval, Dec 2026.** Nothing here has been entered in Google Ads, and
nothing is spent until Steven approves the copy and sets every budget himself. Built on
`docs/marketing/inbound-ads-strategy.md` (plan, angles, section 7 checklist),
`docs/marketing/seo-strategy.md`, the 2026-12-06 Search Console snapshot
(`data/seo/snapshots/2026-12-06/summary.md`) and the two checklist pages as they are in the repo.

| Ad | Final URL | Sections |
|---|---|---|
| Ad 1: home value | `https://www.stevenfrato.com/home-value/` | 1 to 4 (unchanged copy; section 4 now resolved) |
| Ad 2: seller checklist | `https://www.stevenfrato.com/first-time-seller-checklist/` | 5, 7 |
| Ad 3: buyer checklist | `https://www.stevenfrato.com/first-time-buyer-checklist/` | 6, 7 |
| How to run them | | 8 |
| Compliance checklist (all three) | | 9 |

Counts below are checked by `node scripts/ads/check-ad-copy.mjs`, which reads the tables in this
file, counts every line of all three ads, and fails on a wrong count, an over-limit line or a
broken rule (section 9). Re-run it after any edit.

**Who is advertising:** Real Broker, LLC, Licensed Real Estate Broker, with Steven Frato as Real
Estate Salesperson. Every description opens with the brokerage, so in any ad that shows a
description the brokerage is read first. Steven's name is never in a headline.

**Shared short description (≤60).** Some Google flows ask for one description of 60 characters
or fewer. Use this one in every ad; the brokerage prefix plus his name fills it exactly:

| # | Text | Chars | Why |
|---|---|---|---|
| DS1 | Real Broker, LLC, Licensed Real Estate Broker. Steven Frato. | 60 | The full disclosure with nothing else, so even the shortest slot meets N.J.A.C. 11:5-6.1(b). |

---

## 1. Ad 1: home value (final URL `/home-value/`)

Copy unchanged since Steven rejected C1 to C3. Final URL `/home-value/` is his choice (C7).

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

## 2. Ad 1 alternates (2 per type)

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

## 3. Ad 1 red-team pass: what changed from the pending draft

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

## 4. Claims and decisions for Ad 1: resolved

All answered by Steven (Dec 2026). One new problem came out of C5; see C8.

| # | Question | Steven's answer | Effect |
|---|---|---|---|
| C1 | Steven answers his own phone | **Rejected** | Removed (was D1, L3) |
| C2 | (609) 496-3330 takes texts | **Rejected** | D2 says "Call Steven Frato's cell." |
| C3 | Same person from first call to closing | **Rejected** | Removed (was H3, L3) |
| C4 | "Agent" allowed in ad text | **OK** | No current line needs it; future lines may use "agent" |
| C5 | Business name shown with the ads | **"Steven Frato, Real Broker, LLC"** | Set in the account for all three ads. See C8 before entering it |
| C6 | Keep Moorestown, Cherry Hill, Princeton in L1 | **Keep** | L1 unchanged |
| C7 | Final URL for Ad 1 | **`/home-value/`** | Ad 1 uses `/home-value/` |
| C8 | **Open.** Google caps the business name at **25 characters**, and it must match the verified domain or legal name ([Google Ads policy](https://support.google.com/adspolicy/answer/12499303?hl=en)). "Steven Frato, Real Broker, LLC" is **30 characters**, so Google will refuse it. It also puts Steven's name before the brokerage, and N.J.A.C. 11:5-6.1(b)1 wants the brokerage more prominent | Needs Steven's pick, ideally checked with Real compliance | Options that fit: "Real Broker, LLC" (16, brokerage only; every description carries his name), "Real Broker, Steven Frato" (25, brokerage first, drops "LLC"), "Steven Frato Real Broker" (24, his order, no punctuation). Do not launch until chosen |

Facts checked against the repo: free, no-obligation consultations (`src/pages/contact.astro`);
net sheet offer and exit-tax/transfer-fee estimator (`src/pages/nj-seller-closing-costs.astro`);
free 3-page seller checklist (`src/pages/first-time-seller-checklist.astro`); Moorestown, Cherry
Hill and Princeton are live town pages (`src/data/town-mappings.ts`); town medians come from
Redfin over three months.

---

## 5. Ad 2: seller checklist (final URL `/first-time-seller-checklist/`)

What the page and PDF deliver, read from `src/pages/first-time-seller-checklist.astro` (its
comment says the page "mirrors the checklist PDF"): a **free 3-page PDF, emailed**; the form asks
for **first name, last name and email** ("No phone number needed"); three phases (before you
list, on the market, offer to closing) with NJ steps (attorney review, town certificates,
disclosures); pitfalls (know your net, attorney review is typically 3 business days, wire
fraud). The fine print says Steven may follow up, including one email a week. Every promise
below is something on that page.

### Headlines (4, max 30)

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| SH1 | Free NJ Home Seller Checklist | 29 | **Zero-price effect plus query match.** "Free" and "checklist" are the words people type ("selling a house checklist"). The page title is "Free First-Time Home Seller Checklist (NJ)", so the click lands on exactly what was promised. |
| SH2 | First Time Selling in NJ? | 25 | **Self-selection.** Only someone selling for the first time says yes, which keeps clicks from experienced sellers and investors away from a beginner's guide. |
| SH3 | 3 Pages, Prep to Closing Day | 28 | **Specificity and low effort.** Three pages feels finishable. The page says "from getting ready to closing day". |
| SH4 | No Phone Number Needed | 22 | **Removes the main fear.** People avoid lead forms because they expect a sales call. The form asks for first name, last name and email only, and the page says "No phone number needed". |

### Long headlines (5, max 90)

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| SL1 | First Time Selling a Home in NJ? Get the Free 3-Page Checklist, Emailed as a PDF | 80 | **Self-selection then a clear deliverable.** Says what arrives and how ("Free PDF, emailed to you" on the page), so nobody is surprised by the form. |
| SL2 | Know Your Likely Net and What Happens After You Accept an Offer. Free NJ Checklist | 82 | **Loss aversion, honest version.** Mirrors the page subhead ("Know what you'll net... and what happens after you accept an offer"). The first checklist item is "Know your numbers and likely net". The ad promises a checklist, not a figure. |
| SL3 | Covers NJ Attorney Review, Town Certificates and Disclosures. Check Each Box as You Go | 86 | **Specificity (authority from detail).** Three NJ items named exactly as the page names them ("attorney review, town certificates, disclosures"). "Check each box as you go" is the page's own line. |
| SL4 | Not Ready to List Yet? Phase One Covers What to Do Before Your Home Goes on the Market | 86 | **Catches the early seller.** Answers the objection "I'm not ready" before it is raised; the page FAQ says the first phase covers what to do before you ever list. |
| SL5 | Free Seller Checklist for Burlington, Mercer and Camden County. No Phone Number Needed | 86 | **Local familiarity plus low friction.** Both halves are on the page. |

### Descriptions (5, max 90)

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| SD1 | Real Broker, LLC, Licensed Real Estate Broker. Free 3-page checklist from Steven Frato. | 87 | **Zero-price effect.** The plainest statement of the offer. |
| SD2 | Real Broker, LLC, Licensed Real Estate Broker. Steven Frato emails you the PDF checklist. | 89 | **Sets expectations.** The PDF comes by email; the success screen says "I sent your First-Time Home Seller Checklist to [email]". |
| SD3 | Real Broker, LLC, Licensed Real Estate Broker. Includes NJ attorney review. Steven Frato. | 89 | **Local specificity.** Pairs with SL3 and SHA1. |
| SD4 | Real Broker, LLC, Licensed Real Estate Broker. Before you list: Steven Frato's checklist. | 89 | **Timing.** Places the checklist before the listing decision, where it is most useful. |
| SD5 | Real Broker, LLC, Licensed Real Estate Broker. Steven Frato, REALTOR®. Free NJ checklist. | 89 | **Authority, used as allowed.** His NAR designation in the confirmed form (uppercase, ®). |

### Alternates (2 per type)

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| SHA1 | Includes NJ Attorney Review | 27 | **Local specificity.** Attorney review is the NJ step that surprises first-time sellers; the page lists it. |
| SHA2 | Burlington, Mercer, Camden NJ | 29 | **Local familiarity.** The page kicker reads "Free for Burlington, Mercer & Camden County sellers". |

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| SLA1 | Start With One Step: Ask Your Lender for a Payoff Statement. The Checklist Has the Rest | 87 | **Foot in the door.** One small, useful action now; the page's thank-you box gives the same first step. |
| SLA2 | Pick an Attorney Before You Accept an Offer. NJ Attorney Review Is Usually 3 Business Days | 90 | **Concrete tip as a sample.** The page says attorney review is "typically a 3-business-day window"; giving one real tip shows the checklist has substance. |

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| SDA1 | Real Broker, LLC, Licensed Real Estate Broker. Prep to closing day, by Steven Frato. | 84 | **Completeness.** Mirrors SH3. |
| SDA2 | Real Broker, LLC, Licensed Real Estate Broker. Know your likely net first. Steven Frato. | 88 | **Loss aversion.** Mirrors SL2. |

---

## 6. Ad 3: buyer checklist (final URL `/first-time-buyer-checklist/`)

What the page and PDF deliver, from `src/pages/first-time-buyer-checklist.astro`: a **free 3-page
PDF, emailed**; same three-field form, "No phone number needed"; phases before you tour
(finances, pre-approval vs pre-qualification, real monthly budget, your team), on the tour
(structure and systems, water and moisture, oil tank clues and radon, questions to ask) and offer
to closing (NJ attorney review, inspections and appraisal, closing disclosure and walk-through,
protecting your approval). The page also shows loan figures (3.5% FHA minimum down, 20% to avoid
PMI, 2-5% closing costs); **the ads deliberately quote none of them** (see section 7).

Fair Housing: "first-time buyer" and "first home" describe a stage of the buying process, not a
protected class. Every line describes steps or the house, never who the buyer is.

### Headlines (4, max 30)

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| BH1 | Free NJ Homebuyer Checklist | 27 | **Zero-price effect plus query match** ("first time buyer checklist nj"). The page H1 is "First-Time Homebuyer Checklist". |
| BH2 | Buying Your First NJ Home? | 26 | **Self-selection by process stage.** "First home" is where the buyer is in the process, not who they are. |
| BH3 | Check Oil Tank Clues and Radon | 30 | **Specific NJ risk (loss aversion).** Buried oil tanks and radon are real NJ purchase issues; the page lists "Oil tank clues and radon". Concrete and unusual, so it stands out among generic buyer ads. |
| BH4 | Pre-Approval to Closing Day | 27 | **Completeness.** The page description says "from pre-approval to closing day". |

### Long headlines (5, max 90)

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| BL1 | Buying Your First Home in NJ? Get the Free 3-Page Checklist, Emailed as a PDF | 77 | **Self-selection then a clear deliverable.** Same structure as SL1 so the two ads are easy to compare in tests. |
| BL2 | Know Your Real Monthly Budget Before You Tour Any Homes. Free NJ Buyer Checklist | 80 | **Loss aversion and sequencing.** Mirrors the page subhead ("Know your real budget") and the item "Set your real monthly budget". No figures or loan terms. |
| BL3 | What to Look For on Every Tour, Including Signs of Water and Oil Tank Clues | 75 | **Specificity.** Two items from phase two, word for word. Describes the house, not the buyer. |
| BL4 | Pre-Approval, Tours, NJ Attorney Review and Closing Day on One Free 3-Page Checklist | 84 | **Completeness in a small package.** Each step named is on the page. |
| BL5 | Not Ready to Buy Yet? Phase One Covers Your Credit and Budget Before You Ever Tour | 82 | **Catches the early buyer.** The page FAQ: "The first phase covers what to do before you ever tour a home, like checking your credit and setting a budget." |

### Descriptions (5, max 90)

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| BD1 | Real Broker, LLC, Licensed Real Estate Broker. Free 3-page buyer checklist, Steven Frato. | 89 | **Zero-price effect.** The plainest statement of the offer. |
| BD2 | Real Broker, LLC, Licensed Real Estate Broker. Steven Frato emails you the PDF checklist. | 89 | **Sets expectations.** Same mechanism as the seller page. |
| BD3 | Real Broker, LLC, Licensed Real Estate Broker. Tour checks for NJ homes, by Steven Frato. | 89 | **Specificity.** Pairs with BH3 and BL3. |
| BD4 | Real Broker, LLC, Licensed Real Estate Broker. Pre-approval to closing day. Steven Frato. | 89 | **Completeness.** Pairs with BH4. |
| BD5 | Real Broker, LLC, Licensed Real Estate Broker. Steven Frato, REALTOR®. Free NJ checklist. | 89 | **Authority, used as allowed.** Same line as SD5. |

### Alternates (2 per type)

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| BHA1 | 3 Pages, Check Each Box | 23 | **Low effort.** The page says "3 pages, check each box as you go". |
| BHA2 | Pre-Approved or Pre-Qualified? | 30 | **Curiosity gap on a real distinction.** The checklist item is "Get pre-approved, not just pre-qualified". No rate, payment or loan terms. |

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| BLA1 | New Credit Before Closing Can Put Your Loan Approval at Risk. See What Else to Avoid | 84 | **Loss aversion with a real tip.** The page pitfall: "A car loan, new card, or financed furniture before closing can put your approval at risk." Factual, not a scare about the market. |
| BLA2 | Free First-Time Homebuyer Checklist for New Jersey. No Phone Number Needed | 74 | **Low friction.** Same promise as SH4, which the buyer page also makes. |

| # | Text | Chars | Why it works (psychology) |
|---|---|---|---|
| BDA1 | Real Broker, LLC, Licensed Real Estate Broker. Protect your loan approval. Steven Frato. | 88 | **Loss aversion.** The page item is "How to protect your approval". |
| BDA2 | Real Broker, LLC, Licensed Real Estate Broker. NJ attorney review steps. Steven Frato. | 86 | **Local specificity.** The page lists NJ attorney review in phase three. |

---

## 7. Ads 2 and 3: red-team and humanizer pass

| Draft | Reader | Problem | Change |
|---|---|---|---|
| "Pick Your Attorney... Is Usually 3 Business Days" | Google | 92 characters, over the limit. | SLA2 "Pick an Attorney Before You Accept an Offer..." (counted by the script) |
| Buyer lines quoting "3.5% Down" or "20% Down, No PMI" (considered, from the page's figures) | Google, federal lending rules | A down-payment percentage in an ad is a Regulation Z (Truth in Lending) "triggering term" that requires more loan disclosures. Steven is not the lender, and Google's Housing and financial services review is stricter on loan terms. | None of the figures is used. The checker now refuses any percentage, "down payment", APR, rate or monthly payment wording |
| "Free Buyer Checklist for Burlington, Mercer and Camden County" (considered) | Homeowner | The buyer page kicker says "Free for Burlington & Mercer County buyers": Camden is missing. An ad naming Camden would not match the page. | Buyer lines say "NJ" only. Follow-up: add Camden to the buyer page kicker, after which a county headline can be added |
| "Starter Home" wording (considered) | Fair Housing | "Starter home" can imply a household type or life stage when paired with buyer descriptions. | Not used; lines describe the process and the house |
| "No Phone Number Needed" (SH4, BLA2) | Homeowner | True of the form, but the fine print says Steven may follow up by email weekly. Could a skeptic feel misled? | Kept: the ad promises no phone number, not no follow-up, and the form discloses the weekly email before submit |
| "Know Your Likely Net" (SL2) | Homeowner | A reader might expect a calculator. | Kept, with "Free NJ Checklist" in the same line so the deliverable is clear; the page subhead makes the same promise |
| Text or callback offers (considered for descriptions) | Steven | Steven rejected texting and "answers his own phone" (C1, C2). The seller success screen has a "Text me" link, but the ads don't repeat it. | Not used. The checker refuses "text", "answers" and "same person/agent" claims |
| BL2 "...Before You Tour a Single Home" | Fair Housing (checker) | "Single" tripped the marital-status word check. Harmless here, but a reviewer skimming for protected-class words would stop on it too. | "...Before You Tour Any Homes" |
| All lines | Fair Housing | Checked for people words (families, couples, kids, young, retirees, professionals, schools, safe, quiet). | None found |
| All lines | NJ REC | Brokerage first in every description; no name in headlines; "REALTOR®" only in the confirmed form. | No change needed |

**Humanizer pass.** Read every line aloud against the humanizer patterns. Removed a "from X to Y"
false range in the buyer tour line ("from water stains to oil tank clues" became "including signs
of water and oil tank clues"). Kept the page's own three-item NJ list in SL3 because it is
specific, not filler. No em dashes, no "not just X, it's Y", no "seamless/ultimate/essential"
vocabulary. Questions are kept to one per ad in headlines so the set doesn't read as a template.

**Not checked:** the PDFs themselves sit in a private storage bucket and the page previews are
blurred on purpose, so the copy relies on the page, which its code comment says mirrors the PDF.
Steven should glance at both PDFs to confirm "3 pages" and the phase titles still match.

---

## 8. How to run these

**What Google allows (checked on Google Ads Help, Dec 2026):**
- A Smart campaign "supports max one landing page per campaign"; a Search campaign "supports
  multiple landing pages per campaign" ([compare campaign types](https://support.google.com/google-ads/answer/7652853?hl=en)).
  So the three ads cannot share one Smart campaign.
- An account can run several Smart campaigns "for different aspects of your business", each with
  its own keyword themes and budget ([Smart campaign ads](https://support.google.com/google-ads/answer/7652860?hl=en)).
  The page does not say outright that each can have its own final URL; check in the flow.
- Smart campaign ads take 3 to 15 headlines (30 characters) and **2 to 4 descriptions** (90), and
  have **no long headlines** (same page). Search ads (responsive search ads) also take up to 4
  descriptions and no long headlines. Long headlines (up to 5, 90 characters) belong to Performance
  Max, where each asset group has its own final URL
  ([PMax text assets](https://support.google.com/google-ads/answer/14528373?hl=en)). If the
  simplified flow Steven sees asks for 5 long headlines, it is building a Performance Max campaign:
  turn **Final URL expansion off** so Google cannot send the clicks to other pages.
- Where only 4 descriptions fit, leave out D5/SD5/BD5 (each ad's last description), and use DS1
  wherever a 60-character description is asked for.
- Business name: 25 characters maximum (C8).

**Recommended structure** (Steven sets every budget; nothing launches without his OK):

| Phase | Campaign | Ads | Final URL | Notes |
|---|---|---|---|---|
| 1. The $500 credit | One Smart campaign | Ad 1 | `/home-value/` | Keyword themes and negatives as in S3 2.2 and 3.3. Read the credit terms first |
| 2. After the credit | **S-Seller** (Search) | Ad group "Home value" (Ad 1) and ad group "Seller checklist" (Ad 2) | Per ad group | Exact and phrase keywords; seller conversions primary |
| 2. After the credit | **B-Buyer** (Search) | Ad group "Buyer checklist" (Ad 3) | `/first-time-buyer-checklist/` | Separate campaign so buyer form fills don't steer seller bidding (Google sets conversion goals per campaign, not per ad group) |

If Steven would rather keep it to one Search campaign with three ad groups, that works with manual
CPC bidding, where mixed conversion goals do not steer bids.

Keyword themes per ad group (exact and phrase; account negatives from S3 3.3 apply to all):

| Ad group | Keywords | Source |
|---|---|---|
| Home value | `what is my home worth [town]`, `[town] home prices`, `home value [town] nj`, `[town] nj housing market`, `cherry hill housing market`, `nj median home price` | S3 3.1; GSC: `cherry hill housing market` 13 impressions, `nj median home price` 23 |
| Seller checklist | `first time selling a house nj`, `selling a house checklist`, `how to sell my house nj`, `steps to selling a house in nj`, `nj attorney review seller` | S3 3.1 "Timing and first sale"; no GSC volume yet, so watch search terms |
| Buyer checklist | `first time home buyer nj`, `first time buyer checklist nj`, `nj home buying process`, `attorney review nj buyer`, `how much house can i afford in nj` | S3 3.2; GSC: `how much house can i afford in nj` 35 impressions, `...in new jersey` 18. The checklist covers "Set your real monthly budget" but is not a calculator; drop this keyword if its conversion rate lags |
| Buyer checklist negatives | `grant`, `down payment assistance`, `fha loan`, `mortgage calculator`, `rates` | These searchers want money programs or loan figures the page does not offer |

**Conversion tracking for the checklists** (builds on S3 section 5):
- Both pages already fire `trackEvent('Lead', 'Seller Checklist Submit')` and
  `trackEvent('Lead', 'Buyer Checklist Submit')` only after the server accepts the form
  (`src/pages/first-time-seller-checklist.astro` line 387, `first-time-buyer-checklist.astro`
  line 406), not on click. Import them as the primary conversions for their campaigns.
- There is no Google Ads tag on the site yet. Add it consent-gated in `consent.ts` and map these
  two events to conversion labels in `trackEvent()` (S3 5.3, item 2). Until then, import them from
  GA4. GA4 rejects event names with spaces, so map them to snake_case first (S3 5.3, item 1).
- Do not count the `Engagement` events (`... Checklist Form Start`, `... Checklist CTA`) as
  conversions; they would teach the bidder to buy form focus.
- Judge lead quality by what Steven sees from checklist leads in the weekly drip, not by form fills
  alone.

---

## 9. Compliance checklist, all three ads (run before entering anything in Google)

The checker script enforces the items marked (script). The rest need a person.

**N.J.A.C. 11:5-6.1**
- [x] Every description starts with "Real Broker, LLC, Licensed Real Estate Broker" before "Steven Frato" (script)
- [x] "Licensed Real Estate Broker" follows the brokerage name; never "realty" or "real estate" alone (script)
- [x] Steven's name appears in every description and in no headline (script)
- [ ] Business name chosen and within 25 characters, brokerage named (C5, C8)
- [ ] Call asset uses (609) 496-3330; the ad text calls it his cell (D2)
- [ ] Landing page carries BrandLockup and the footer link to the brokerage (it does today; check after any redesign)

**How Steven is described**
- [x] No "analyst", "data analyst", "data scientist", "numbers guy" (script)
- [x] "REALTOR®" appears only uppercase with ® as his designation (DA1, SD5, BD5). Lowercase "realtor" never used (script)
- [ ] Every Google auto-generated asset or suggestion is reviewed and turned off; Google's generator has called him "Data Analyst" before

**Claims**
- [x] No commission, fee-discount or rate wording (script)
- [x] No top, best, expert, #1, guaranteed, highest, lowest (script)
- [x] No CMA, valuation, appraisal or "estimate your home's value" offer (script)
- [x] No market labels (seller's, buyer's, balanced, hot market) (script)
- [x] At most one "!" across the set; this set has none (script)
- [x] No invented figures; the only numbers are "3-Page"/"3 Pages" and "3 Business Days", both stated on the pages
- [x] No percentages, down payment, APR, rate or monthly payment wording (Regulation Z triggering terms) (script)
- [x] C1 to C3 answered by Steven (all rejected); no line says "text", "answers" or "same person/agent" (script)

**Fair Housing**
- [x] No people or demographic words (families, couples, kids, singles, retirees, professionals, seniors, students, young, safe, quiet, schools, church, "starter home") (script)
- [x] Buyer lines describe the process and the house; "first-time buyer" is a process stage
- [x] Places only (towns and counties); buyer ad names no county until the buyer page adds Camden
- [ ] Housing special ad category is on in the account

**Google**
- [x] Headlines 30 or fewer, long headlines and descriptions 90 or fewer (script)
- [x] No phone number in ad text (script)
- [x] Each ad: exactly 4 headlines, 5 long headlines, 5 descriptions, and 2 alternates of each; one shared 60-character description (script)
- [ ] Final URL expansion off if the flow builds Performance Max (section 8)
- [ ] Steven has approved this copy and set the budget
