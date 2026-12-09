# Independent verification of REPORT.md

Checked **December 8, 2026**, against synthesis base `e1ef48c29149088e7b7d97f75dde6366c2fdbc72`, corrected [R1](R1-philly-city.md), [R2](R2-pa-suburbs.md), [R3](R3-in-state.md), [R4](R4-migration-data.md), [R5](R5-voice-of-customer.md), and [VERIFICATION-research.md](VERIFICATION-research.md). Internal research only.

Three independent subagent passes covered numerical observations, all ranked pain points, and segment/benefit/compliance claims. The consolidating checker reviewed their findings, reopened additional segment discussions, reran the numerical extraction, and checked the final document. No numerical transcription error or blended price series was found. Corrections concern unsupported buyer identity, a date-label ambiguity, and the requested caption instruction.

## Issues and fixes

| Issue | Fix in REPORT.md | Evidence |
|---|---|---|
| Ranks 4 and 7 labeled posters as local first-time buyers, although the sources establish a local property search rather than first-purchase status or current residence. | Rank 4 now says buyers searching in Burlington/Camden; rank 7 says Mount Laurel buyers. Local segment explicitly distinguishes intended first-time audience from verified poster identity. | [Buyer thread](https://www.reddit.com/r/SouthJersey/comments/1jecor8/), [Mount Laurel thread](https://www.reddit.com/r/SouthJersey/comments/10v81fn/); R5 Q08/Q26 and original posts reopened. |
| North/Central prose attached an exact November 16 date to the Union County OP without a timezone. | Prose citations now say November 2023. Rank 3 retains November 16 because the quoted comment was posted that day in both UTC and New Jersey time. | [Original JSON](https://www.reddit.com/r/newjersey/comments/17war9r/.json): OP `created_utc=1700099658` is November 16 UTC / November 15 local; quoted comment `k9isyi8`, `1700153725`, is November 16 in both. |
| Last Fair Housing paragraph instructed all future advertising content to add the brokerage line, conflicting with Steven's caption-writing instruction supplied in this attempt. | States plainly that site/email components follow N.J.A.C. 11:5-6.1 and Instagram captions carry no brokerage line unless Steven asks. Distinguishes that instruction from a legal exemption. | User's operator message in this attempt; [CLAUDE.md](../../../CLAUDE.md) advertising/component and email sections; [AGENTS.md](../../../AGENTS.md). No legal exemption asserted or publication authorized. |

## Every numerical observation

Values below were opened at the original source or read in the cited repository snapshot, rather than merely compared with prose in R1–R5. All source access/checks in this audit occurred **2026-12-08**. Table ranks and the two-hour quote are covered separately below. Report date/access dates are audit metadata, not market observations.

### IRS flows

Source: freshly downloaded [IRS county inflow CSV](https://www.irs.gov/pub/irs-soi/countyinflow2324.csv); freshly downloaded/read [2023–2024 users guide](https://www.irs.gov/pub/irs-soi/2324inpublicmigdoc.pdf). All values are `n2` individuals represented on matched returns, using the **2023–2024 filing-address comparison**. Rank excludes self, foreign and summary rows and sorts named domestic counties by `n2`, rather than the file's return-count ordering.

| Destination / item | Verified values in REPORT.md | Result |
|---|---|---|
| Burlington | Total US + foreign 21,783; other NJ 11,767; leading Camden 3,697; Philadelphia 1,418, third | Exact match |
| Mercer | Total 14,836; other NJ 7,625; leading Middlesex 2,810; Philadelphia 381, seventh | Exact match |
| Camden | Total 19,808; other NJ 10,650; leading Burlington 3,504; Philadelphia 2,746, third | Exact match |
| Shore-origin examples | Ocean → Burlington 1,203; Monmouth → Mercer 529; Atlantic → Camden 824 | Exact match |

The other-NJ count exceeds half the total in each county, supporting “most recorded inflow.” Mercer's Burlington/Bucks prominence agrees with R4's second/third origins. These observations support neither motives nor military share, buyer counts, net growth, actual move dates or present-year acceleration. County origins include inland addresses; a Shore county is not proof of a coastal move. Guide coverage/exclusions match the report (PDF pp.1–4; inflow definitions pp.9–10).

### Prices and bills

| Figure / series | Values checked | Period and provenance |
|---|---|---|
| Repository NJ median sale prices | Burlington $393,676; Mercer $433,542; Camden $338,860 | Read [local JSON](../../../data/processed/counties.json) and `git show` the [linked version](https://github.com/SFRATO/StevensWebsite/blob/20f092185dc11c964deaa0460d00c703c181710f/data/processed/counties.json). October 2026, period end 2026-10-31, one month, updated 2026-11-03. Exact match; verifies repository contents, not upstream estimation. |
| Redfin PA median sale prices | Philadelphia $286,000; Bucks $520,000; Montgomery $482,000 | Fresh [monthly CSV](https://redfin-public-data.s3.us-west-2.amazonaws.com/redfin_data_center/housing_market/monthly/counties_in_top_50_metros.csv). Exact County/Monthly/non-seasonally-adjusted rows, 2026-10-01–2026-10-31, updated 2026-12-03. Exact match. |
| NJ single-family medians | Bergen $880,000; Middlesex $565,000; Burlington $425,000; Mercer $482,500 | Reopened [Bergen](https://njar-public.stats.10kresearch.com/docs/lmu/2026-10/x/BergenCounty), [Middlesex](https://njar-public.stats.10kresearch.com/docs/lmu/2026-10/x/MiddlesexCounty), [Burlington](https://njar-public.stats.10kresearch.com/docs/lmu/2026-10/x/BurlingtonCounty), [Mercer](https://njar-public.stats.10kresearch.com/docs/lmu/2026-10/x/MercerCounty) originals. October 2026 monthly single-family column, not year-to-date; reports page 1, current November 9, 2026. Exact match. |
| Average residential property tax bills | Ocean $8,114; Burlington $8,197; Mercer $9,887 | Reopened [NJ Treasury PDF](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf), tax year 2025, county average residential bill column; Ocean p.11, Burlington p.3, Mercer p.7. Exact match; not matched-home bills. |

Philadelphia's $286,000 is below all three target-county repository medians; Bucks/Montgomery are above them. Correct direction retained. Bright MLS is cited as a separate comparison, not transcribed into this table: [October report](https://assets.ctfassets.net/1g8q1frp41ix/6R8fmF9YLDv895AN3gUrUg/79f107bce3abdf6740b461eee809e113/Philadelphia_Metro_2026-10.pdf), printed p.4, as of November 6, reconciled in the accepted R2/verification ledger. In that series Delaware County is $370,000 versus Burlington $400,000 and Mercer $450,000; it cannot inherit a Bucks/Montgomery price advantage. Montgomery's Bright MLS $483,500 is not R4 Redfin's $482,000. Source/type/vintage differences and absence of equivalent-home savings remain explicit. Unverified SmartAsset periods, BCBC rate and historical train itinerary are not adopted.

## Ranked pain points: all 15

All **15 quoted excerpts in 14 distinct threads** were reopened at their original discussion pages (with JSON for dates/context as needed); wording matches. Duplicate use of `1jecor8` is not an independent respondent. Anonymous wording is verified, not transactions, advice or author identity. Publication dates are historical evidence dates; unknown dates remain unknown. Exact dates noted in the ledger below were checked in JSON; not every year-only label was freshly derived from JSON, and remaining year labels trace to the accepted research/verification ledger.

| Rank | Source and match | Segment / confidence assessment |
|---|---|---|
| 1 Taxes | [1wmf628](https://www.reddit.com/r/SouthJersey/comments/1wmf628/moving_within_sj/), 2026, OP follow-up; exact complaint | Camden-to-Burlington prospect established. R5 T1 has recurring independent tax concerns. Personal complaint is not a county tax ranking. |
| 2 Budget inputs | [rgbyba](https://www.reddit.com/r/SouthJersey/comments/rgbyba/), historical shopper; exact question | Montgomery/Bucks-area comparison, not verified completed mover. Broad cost confidence distinguished from narrow direct sample. |
| 3 Commute | [17war9r](https://www.reddit.com/r/newjersey/comments/17war9r/), comment `k9isyi8`, November 16, 2023; exact two-hour-each-way quote including express/no-delay condition | Princeton Junction commuter, distinct from Union County OP. Recurring commute concern supported; personal duration is not current timetable. |
| 4 Losing offers | [1jecor8](https://www.reddit.com/r/SouthJersey/comments/1jecor8/), 2025 OP; exact question | Burlington/Camden search confirmed; first-time/current residence unestablished and corrected. Low recurrence retained. |
| 5 Defects | [1jecor8](https://www.reddit.com/r/SouthJersey/comments/1jecor8/), 2025 OP; exact sinking-house account | Same buyer as rank 4. Broader condition theme R5 T5 supports medium confidence; no diagnosis or verified defect asserted. |
| 6 Overlapping transactions | [1m50we5](https://www.reddit.com/r/RealEstate/comments/1m50we5/), 2025 OP; exact bridge-loan statement | Southern NJ only; county unspecified and low specific-scenario sample preserved. |
| 7 Approvals/repairs | [10v81fn](https://www.reddit.com/r/SouthJersey/comments/10v81fn/), 2023 OP; exact condo question | Mount Laurel search confirmed; first-time/current residence unestablished and corrected. R5 T6 supplies wider process context; no forum law adopted. |
| 8 Flood history | [rj8b4g](https://www.reddit.com/r/SouthJersey/comments/rj8b4g/), 2021 OP; exact question | Collingswood/Oaklyn buyer, not Shore-origin testimony. Low local recurrence preserved. |
| 9 Seller pricing | [1uwf39n](https://www.reddit.com/r/RealEstateAdvice/comments/1uwf39n/first_time_selling_a_house/), 2026 OP; exact wording with formatting removed | South Jersey proxy, no target county identified; R5 broader seller evidence supports medium. |
| 10 Payroll tax | [1xnqc58](https://www.reddit.com/r/newjersey/comments/1xnqc58/anyone_live_in_nj_and_work_in_pa_and_can_help_me/), displayed November 2026; exact question | Cross-state mover relevant; exact day explicitly unconfirmed. Legal answer derives from official NJ guidance. |
| 11 Commute costs | [1t5ulzc](https://www.reddit.com/r/SouthJersey/comments/1t5ulzc/questions_for_those_that_commute_to_phillypa/), date unconfirmed; exact question | South Jersey commuter; Philadelphia/river-town audience relevance is editorial, origin unconfirmed. No rate or duration invented. |
| 12 Daily errands | [1u4zt08](https://www.reddit.com/r/SouthJersey/comments/1u4zt08/marlton_vs_cherry_hill/), 2026 OP; exact question | Cherry Hill/Marlton search; supports amenity comparisons, not resident identities or confirmed residence. |
| 13 Regional transition | [153zj3p](https://www.reddit.com/r/newjersey/comments/153zj3p/), July 19, 2023 OP; exact question | Morris County origin; medium with adjacent accounts, no generic regional personality adopted. |
| 14 Private systems | [1f7g83g](https://www.reddit.com/r/SouthJersey/comments/1f7g83g/), September 2, 2024 OP; exact records question | Sewell outside target counties expressly disclosed. Low target-county customer sample; records question is not legal guidance. |
| 15 Military housing | [19e15pr](https://www.reddit.com/r/AirForce/comments/19e15pr/), January 23, 2024 OP; exact AGR question | McGuire relevance established, origin unconfirmed; low customer sample with official process support. |

The exact order is **editorial**, supported as a planning judgment by recurrence, stakes and breadth; evidence cannot certify that rank 4 outranks rank 5 in the population. REPORT explicitly disclaims a survey, R5-score extension and additive respondents. R5 supports recurring taxes/costs/commuting; more specific seller, flood, system and military scenarios retain narrower confidence. No ranking change is required under that declared method.

## Remaining segment claims and benefits

| Segment | Evidence check / permissible benefit |
|---|---|
| Philadelphia city | Reopened [2025 discussion](https://www.reddit.com/r/SouthJersey/comments/1kikokp/) and [2021 shopper](https://www.reddit.com/r/SouthJersey/comments/ks7sp6/). Housing fit, yard/parking and cost questions supported. Philly-raised shopper is not confirmed current city resident. Direct Mercer testimony remains thin. Benefit remains a property/route search, not cheaper housing. |
| PA suburbs/river towns | R2 and original shopper/dual-workplace evidence support comparisons, not mass tax-driven departures. Bucks/Montgomery and Delaware County remain separate. Lambertville exclusion correct. Benefit conditional on actual property and route. |
| North/Central | R3 supports costs/transition/continued northern jobs. Reopened [Mount Laurel attendance-change post](https://www.reddit.com/r/SouthJersey/comments/1krhcd3/) and JSON, confirming May 2025. Middlesex origin data does not prove motives. Selected price levels do not establish household savings. |
| Shore | Official flows establish origins only. Reopened [Bridgewater flood question](https://www.reddit.com/r/newjersey/comments/1bqfk1l/), supporting adjacent inland concerns, not Shore motives. Upkeep/downsizing/services questions remain interview hypotheses; no insurance or tax saving promised. |
| Military | Official sources support assignment-dependent housing process; allowance is not affordability proof. Search coordination remains conditional on duty location, availability, timing and budget; no preference for buying or specialist credential. |
| Local buyers/sellers | R5 and original ranked threads support cost, condition, approval, valuation and transaction-overlap questions. First-time applicability now explicitly editorial. Regional seller proxies do not establish county-specific patterns. No easy sale or offer-success promise. |

Trust recommendations are proposed service responses, not tested customer preferences or outcomes. All six benefit-table rows preserve their limiting conditions. No benefit beyond the corrected evidence was adopted.

## Official rule and process checks

Originals reopened successfully in this audit:

- [NJ reciprocity](https://www.nj.gov/treasury/taxation/njit25.shtml) and [NJ credit](https://www.nj.gov/treasury/taxation/njit14.shtml): state compensation reciprocity is separate from Philadelphia wage tax; NJ credit limited, not refund.
- [PA transfer-tax guidance](https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/realty-transfer-tax), [NJ Realty Transfer Fee](https://nj.gov/www.nj.gov/treasury/taxation/realty.shtml), [July 9, 2025 Graduated Percent Fee clarification](https://www.nj.gov/treasury/taxation/pdf/other_forms/lpt/GraduatedPercentFeePolicies.pdf): statutory seller liability and contractual allocation are distinguished correctly.
- [PATCO](https://www.ridepatco.org/schedules/fares.html), [River LINE](https://www.njtransit.com/rline), [SEPTA Trenton timetable](https://schedules.septa.org/current/TRE.pdf), [NEC](https://www.njtransit.com/abc_northeast_corridor), [Princeton trains](https://transportation.princeton.edu/getting-campus/public-transit/trains): report's route options and station/campus distinction supported; no new current fare or trip duration claimed.
- [Military housing office](https://installations.militaryonesource.mil/military-installation/joint-base-mcguire-dix-lakehurst/housing/government-housing), [installation overview](https://installations.militaryonesource.mil/in-depth-overview/joint-base-mcguire-dix-lakehurst): official assistance and assignment-dependent arrangements supported.
- [FEMA training](https://emilms.fema.gov/is_0273/groups/173.html): supports official map-source statement. A map is not an insurance quote.

NJDEP [septic](https://dep.nj.gov/dwq/wastewater/septic-systems/homeowner-guidance/) and [PWTA](https://dep.nj.gov/privatewells/pwta/) pages returned tool access errors during this pass. Their official inspection/testing context remains traced through corrected R3 and its accepted verification ledger; REPORT adds no new technical rule or numeric fact from these pages. They are not newly certified here.

## Compliance and final validation

No prohibited professional/career description of Steven, commission wording, market-type label, positive school-quality claim, safety judgment or demographic characterization of an area appears in REPORT. Fair Housing guardrails are present and exclude school quality, safety/crime judgments and demographics from usable content. Neutral official assignment/information resources are process suggestions, not quality rankings. Instagram content instruction is recorded separately from site/email component requirements.

Validation: reran `python3 /tmp/V2-check-report-figures.py` on the fresh IRS/Redfin downloads and local JSON; all extraction assertions passed. Reviewed original single-family and tax PDFs separately. Checked report local links/anchors, sequential ranks, quotation traceability to corrected research, expected numerical strings and compliance guardrails with `python3 /tmp/V2-validate-report.py`; checked whitespace with `git diff --check`. Scratch scripts/downloads are outside the repository. No application tests/build run for documentation-only edits.

Limits: no authentication of anonymous accounts, interviews, matched-property calculation or population ranking. Some historical dates remain explicitly uncertain. The source audit is a point-in-time check; changing prices, policies, eligibility and transport must be rechecked before production. No publication, spending or campaign launch performed. Both changed paths are outside the empty declared Area because they are the brief's exact requested report and verification outputs. Work committed on the assigned attempt branch under the later task-specific instruction; no branch created.
