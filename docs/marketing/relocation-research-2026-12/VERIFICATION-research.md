# Independent verification: relocation research R1–R5

Checked **2026-12-08** against the five accepted dependency files at base `db95e2eeaa4848b5d94258cb42d9322a8b82fc0e`. Internal research only; nothing published. Independent file-specific subagent passes ran in parallel as capacity allowed; the consolidating checker separately downloaded and recomputed R4's IRS/Redfin tables and reviewed cross-file series.

## Summary counts

Counts below are **ledger items**, not individual numeric cells, unique facts, customers, or source threads. Each numeric row can hold several checked figures; source/context corrections count once as corrected. An unverified item can have a matching published value while its period or primary provenance remains unresolved. Cross-file reconciliation items are counted separately below.

| File | Verified | Corrected | Unverified | Wrong-removed | Total |
|---|---:|---:|---:|---:|---:|
| [R1-philly-city.md](R1-philly-city.md) | 39 | 1 | 0 | 0 | 40 |
| [R2-pa-suburbs.md](R2-pa-suburbs.md) | 35 | 1 | 7 | 0 | 43 |
| [R3-in-state.md](R3-in-state.md) | 58 | 3 | 2 | 0 | 63 |
| [R4-migration-data.md](R4-migration-data.md) | 84 | 0 | 0 | 0 | 84 |
| [R5-voice-of-customer.md](R5-voice-of-customer.md) | 49 | 3 | 0 | 0 | 52 |
| **Total file-ledger items** | 265 | 8 | 9 | 0 | 282 |

The nine unresolved items are six SmartAsset observation years, BCBC toll primary-source confirmation, a historical NJ Transit planner itinerary, and an unavailable 2021 inland-flood article. They remain marked in the research files; no evidence was silently deleted. Cross-file reconciliation adds nine verified comparisons outside the file-ledger totals.

Coverage: all **138 entries** in R1–R4's dedicated numeric tables were rechecked (12 + 21 + 33 + 72), plus R4's four trend-report rows and R5's ten ranking rows/theme counts. Quote coverage is **83 of 102 excerpts**: R1 17/17, R2 17/17, R3 20/20, R5 29/48 (across 11 distinct threads). R5's other 19 excerpts were not individually audited, as the brief permits sampling of at least ten. R4 has no customer quote bank, so the ten-quote minimum is inapplicable there and its actual source-label quotations were checked instead. Individual quote coverage and findings appear in the file ledgers.

Clear errors/omissions were fixed in place; unreproducible evidence was preserved with `[UNVERIFIED: reason]`. Corrected status means corrected text or source, not necessarily an incorrect numeric value. Verified quotes establish wording and cited context, not the truth of anonymous advice or authorization to publish it. Repository JSON values were read locally and confirmed byte-identical to cited commit `20f092185dc11c964deaa0460d00c703c181710f`; upstream accuracy is a separate question.

Sources are the URLs in each linked research file and the additional links below. IRS/Redfin CSVs were freshly downloaded to `/tmp/V1-irs.csv` and `/tmp/V1-redfin.csv`; `/tmp/V1-check-r4.py` independently recomputed all 72 extraction rows, including ranks, n1/n2, absence/self cells, totals, prices, dates and ZIP periods. Initial Redfin connection failed; retry succeeded. Other unavailable originals and fallback sources are disclosed item by item. Scratch downloads are not committed. No application build or tests were run for this documentation-only change.

## R1 — Philadelphia city

Counts: **39 verified; 1 corrected; 0 unverified; 0 wrong-removed** (40 ledger items: 12 numeric rows, all 17 quotes, 11 rule/context/date checks). Checked 2026-12-08.

| Item | Status | Note |
|---|---|---|
| Numbers: Resident wage tax | verified | 3.735%, effective July 1, 2026; City Wage Tax effective-date table. |
| Numbers: Nonresident wage tax | verified | 3.425%, same table/date. |
| Numbers: PA income tax | verified | 3.07%; PA Revenue overview. |
| Numbers: Philadelphia real estate tax | verified | 1.3998%; City July 20, 2026 article explicitly estimates 2027 bills at current rate. |
| Numbers: Burlington City effective rate | verified | 2.978%; NJ 2025 PDF p5, distinct from 4.441 general rate. |
| Numbers: Cherry Hill effective rate | verified | 2.598%; NJ 2025 PDF p6, distinct from 4.348 general rate. |
| Numbers: Hamilton/Mercer effective rate | verified | 2.434%; NJ 2025 PDF p13, distinct from 3.708 general rate. |
| Numbers: DRPA toll | verified | $6 westbound, September 1, 2024 effective; official toll schedule. |
| Numbers: PATCO Haddonfield/Westmont/Collingswood | verified | $2.60/$5.20; posted July 1, 2011–present table. |
| Numbers: PATCO Lindenwold/Ashland/Woodcrest | verified | $3/$6; same table. |
| Numbers: River LINE fare | verified | $1.90 adult one way; PDF reached successfully by clicking River LINE from official July 1, 2026 adjusted-fares index after direct open failed. |
| Numbers: MVC transfer deadline | corrected | 60 days or earlier existing-license/registration expiration confirmed; replaced moved legacy URL with https://www.nj.gov/mvc/drivertopics/movetonj.htm in both citations. Value unchanged. |
| Q01 | verified | Exact wording including double space confirmed by Reddit JSON ks7sp6; HTML collapses whitespace. Reopened cited page; text exists. |
| Q02 | verified | Parenthetical excerpt in ks7sp6 OP. Reopened cited page; text exists. |
| Q03 | verified | Exact sentence in ks7sp6 OP. Reopened cited page; text exists. |
| Q04 | verified | tw1gny OP; Pennsauken/Palmyra identified in reply. Reopened cited page; text exists. |
| Q05 | verified | 1kikokp OP. Reopened cited page; text exists. |
| Q06 | verified | 1kikokp LiquidCowardice follow-up. Reopened cited page; text exists. |
| Q07 | verified | Same follow-up. Reopened cited page; text exists. |
| Q08 | verified | 1t5ulzc OP. Reopened cited page; text exists. |
| Q09 | verified | Same OP. Reopened cited page; text exists. |
| Q10 | verified | Same OP. Reopened cited page; text exists. |
| Q11 | verified | 1t5ulzc whiskeyworshiper comment. Reopened cited page; text exists. |
| Q12 | verified | 1x6z1wa OP question 2. Reopened cited page; text exists. |
| Q13 | verified | Same OP question 3. Reopened cited page; text exists. |
| Q14 | verified | Same OP question 4. Reopened cited page; text exists. |
| Q15 | verified | Same OP question 5. Reopened cited page; text exists. |
| Q16 | verified | 1xc35pc exact title. Reopened cited page; text exists. |
| Q17 | verified | 18n7saw OP; historical budget and NC origin retained. Reopened cited page; text exists. |
| PA/NJ reciprocity and NJ-165 direction | verified | NJ njit25 and PA REV-419 PDF; NJ residents use PA nonwithholding election; PA residents use NJ-165. |
| Philadelphia credit and limitation | verified | NJ njit14 explicitly excludes local wage tax from reciprocity, permits NJ credit, caps it at NJ tax attributable to income and denies refund characterization. |
| Remote-work requirement | verified | Current 2025 refund instruction PDF p1 confirms employer-required outside-city work versus personal convenience; 2024 article archived but current PDF supports rule. |
| General versus effective property rate | verified | NJ municipal PDF p1 definitions support bill/statistical distinction. |
| County-only levy | verified | Burlington official February 13, 2026 release distinguishes county portion and total bill. |
| Gasoline self-service | verified | NJ Labor act 34:3A-6(d), -7 and rules 12:196-1.1 support attendant-only dispensing. |
| NJ insurance requirement | verified | NJDOBI auto consumer page confirms insurance required; no premium saving promised. |
| Rail geography | verified | River LINE official route and SEPTA Trenton timetable (effective July 5, 2026) confirm Camden–Trenton and Trenton–Philadelphia connections. |
| NJ graduated income tax | verified | NJ git_over explicitly says graduated rate. |
| Philadelphia reassessment context | verified | City July 20 article supports assessed-value mechanism; Axios July 15 article confirms no rate increase; no causal move claim made. |
| Exact OP publication dates | verified | Reddit JSON created timestamps converted to America/New_York: ks7sp6 2021-01-07; 1kikokp 2025-05-09; 1x6z1wa 2026-10-15. URLs append /.json. |

All cited sources reopened through web tool. Direct urllib Reddit downloads were blocked (403); web HTML and /.json succeeded. Numeric table contains no county JSON figure. No house-price series, or direct Mercer mover evidence to reconcile. Whitespace in Q01 confirmed in JSON, so left intact. Legacy MVC URL repair preserves evidence. Existing geographic/sample caveats remain essential: Philly-raised househunter also mentions living in NNJ/NYC, so this is not confirmed current Philadelphia-city residence. All 17 quote texts checked; historical truth of commenters’ opinions and implied premises is not certified.


## R2 — PA suburbs

Counts (ledger items): corrected 1, unverified 7, verified 35; total 43. Numeric-table rows: 21 checked (14 verified; 7 unverified due to period/primary limits). Quotes: all 17 verified. Checked 2026-12-08.

| Item | Status | Note |
|---|---|---|
| Price: Bucks | verified | $520,000; Bright MLS printed p.4, October 2026, report as of November 6. Reopened cited PDF; value/period match. |
| Price: Montgomery | verified | $483,500; Bright MLS printed p.4, October 2026, report as of November 6. Reopened cited PDF; value/period match. |
| Price: Delaware, PA | verified | $370,000; Bright MLS printed p.4, October 2026, report as of November 6. Reopened cited PDF; value/period match. |
| Price: Burlington | verified | $400,000; Bright MLS printed p.4, October 2026, report as of November 6. Reopened cited PDF; value/period match. |
| Price: Mercer | verified | $450,000; Bright MLS printed p.4, October 2026, report as of November 6. Reopened cited PDF; value/period match. |
| Price: Camden | verified | $341,100; Bright MLS printed p.4, October 2026, report as of November 6. Reopened cited PDF; value/period match. |
| Repository: Burlington | verified | $393,676; read local data/processed/counties.json; 2026-10-31, one month, updated 2026-11-03 match. This validates repository contents, not upstream accuracy. |
| Repository: Mercer | verified | $433,542; read local data/processed/counties.json; 2026-10-31, one month, updated 2026-11-03 match. This validates repository contents, not upstream accuracy. |
| Repository: Camden | verified | $338,860; read local data/processed/counties.json; 2026-10-31, one month, updated 2026-11-03 match. This validates repository contents, not upstream accuracy. |
| Effective tax: Bucks | unverified | 1.17% matches cited SmartAsset county table, but observation period cannot be confirmed. Added explicit UNVERIFIED period marker; secondary published-value confirmation only. |
| Effective tax: Montgomery | unverified | 1.25% matches cited SmartAsset county table, but observation period cannot be confirmed. Added explicit UNVERIFIED period marker; secondary published-value confirmation only. |
| Effective tax: Delaware, PA | unverified | 1.67% matches cited SmartAsset county table, but observation period cannot be confirmed. Added explicit UNVERIFIED period marker; secondary published-value confirmation only. |
| Effective tax: Burlington | unverified | 1.96% matches cited SmartAsset county table, but observation period cannot be confirmed. Added explicit UNVERIFIED period marker; secondary published-value confirmation only. |
| Effective tax: Mercer | unverified | 2.00% matches cited SmartAsset county table, but observation period cannot be confirmed. Added explicit UNVERIFIED period marker; secondary published-value confirmation only. |
| Effective tax: Camden | unverified | 2.32% matches cited SmartAsset county table, but observation period cannot be confirmed. Added explicit UNVERIFIED period marker; secondary published-value confirmation only. |
| PA state transfer tax | verified | Official PA Revenue page confirms 1% and joint/several grantor/grantee liability; source supports statement. |
| Bucks combined transfer description | verified | Official Recorder page confirms ordinary 2% description and customary contract split; report correctly avoids statewide generalization. |
| NJ regular RTF | verified | Official Taxation realty.shtml confirms statutory seller liability and consideration/exemptions basis. |
| NJ Graduated Percent Fee | verified | July 2 and July 9 official memos confirm all five brackets, total-consideration basis, seller liability, July 10 2025 submission rule and private contractual allocation. Ordinary covered transfer scope retained. |
| DRJTBC passenger toll | verified | Operator currenttolls confirms Class 1 $2 E-ZPass/$5 Toll By Plate effective January 1 2026; bridges named are listed by operator. |
| BCBC passenger toll | unverified | AllTolls supports $3/$4, but operator homepage and /tolls/ fail to load. Added explicit UNVERIFIED primary-source marker; no official direction/eligibility confirmation. |
| Quote Q-A | verified | Exact contiguous wording matched at cited Reddit thread rgbyba; Title. This confirms words/context, not commenter factual advice. |
| Quote Q-B | verified | Exact contiguous wording matched at cited Reddit thread rgbyba; OP body. This confirms words/context, not commenter factual advice. |
| Quote Q-C | verified | Exact contiguous wording matched at cited Reddit thread rgbyba; OP body. This confirms words/context, not commenter factual advice. |
| Quote Q-D | verified | Exact contiguous wording matched at cited Reddit thread rgbyba; OP assessment reply. This confirms words/context, not commenter factual advice. |
| Quote Q-E | verified | Exact contiguous wording matched at cited Reddit thread tw1gny; OP body. This confirms words/context, not commenter factual advice. |
| Quote Q-F | verified | Exact contiguous wording matched at cited Reddit thread tw1gny; FootHatFrog respondent. This confirms words/context, not commenter factual advice. |
| Quote Q-G | verified | Exact contiguous wording matched at cited Reddit thread 10edlqh; OP body. This confirms words/context, not commenter factual advice. |
| Quote Q-H | verified | Exact contiguous wording matched at cited Reddit thread 10edlqh; OP reply. This confirms words/context, not commenter factual advice. |
| Quote Q-I | verified | Exact contiguous wording matched at cited Reddit thread 10edlqh; OP reply. This confirms words/context, not commenter factual advice. |
| Quote Q-J | verified | Exact contiguous wording matched at cited Reddit thread 10edlqh; Wildwilly54 respondent. This confirms words/context, not commenter factual advice. |
| Quote Q-K | verified | Exact contiguous wording matched at cited Reddit thread 10edlqh; JSON comment j4va3ve; exact punctuation/spelling recovered, created_utc 1674052871 (January 18 2023 UTC). This confirms words/context, not commenter factual advice. |
| Quote Q-L | verified | Exact contiguous wording matched at cited Reddit thread 1xnqc58; OP body. This confirms words/context, not commenter factual advice. |
| Quote Q-M | verified | Exact contiguous wording matched at cited Reddit thread 1xnqc58; OP body. This confirms words/context, not commenter factual advice. |
| Quote Q-N | verified | Exact contiguous wording matched at cited Reddit thread stz70c; OP body. This confirms words/context, not commenter factual advice. |
| Quote Q-O | verified | Exact contiguous wording matched at cited Reddit thread vn3qti; OP reply. This confirms words/context, not commenter factual advice. |
| Quote Q-P | verified | Exact contiguous wording matched at cited Reddit thread 1gc8wu4; OP numbered question. This confirms words/context, not commenter factual advice. |
| Quote Q-Q | verified | Exact contiguous wording matched at cited Reddit thread 1gc8wu4; OP numbered question. This confirms words/context, not commenter factual advice. |
| State wage reciprocity / city exception | verified | Reopened official NJ njit25 and njit14: compensation only, Philadelphia/local wage tax exception, NJ credit; no household tax savings asserted. |
| NEC service to New York | verified | Reopened both cited NJ Transit pages: NEC station list and Trenton-to-New York service support stated route; no duration promised. |
| Bridge disruption source | corrected | AP direct open failed; AP indexed result and accessible NY1 AP syndication confirm November 12 2026 disruption. Added accessible syndication link, retained original evidence. |
| Geographic exclusions | verified | Hunterdon official municipalities listing confirms Lambertville; USGS GNIS 885376 identifies Rocky Hill in Somerset. Scope labels correct. |
| Advertising/Fair Housing restrictions | verified | Repository AGENTS.md requirements retained; no new legal interpretation or consumer-facing publication introduced. |

Method: independently reopened every external numeric source using web fetch; read local JSON. Primary legal memos checked directly. Reddit .json fallback recovered the one comment omitted in rendered HTML; curl returned HTML rather than JSON for old.reddit.com, so that response was not treated as JSON proof. No application tests needed (documentation only). No invented current periods or missing primary rates. Cross-file: R2 distinguishes Bright MLS from repository Redfin snapshot and cannot reconcile different medians merely because both say October.


## R3 — In-state NJ movers

Checked December 8, 2026. All 33 numeric rows and all 20 quotes examined. Ledger counts: verified: 58, unverified: 2, corrected: 3. Counts use one row per numeric table entry, quote, or listed narrative/source item; not individual figures. No evidence deleted.

| Item | Status | Note |
| --- | --- | --- |
| R3-N01: Burlington median sale price, repository Redfin series ($393,676) | verified | Read local JSON; exact value, period_end and last_updated match. Source: [counties.json at assigned base](https://github.com/SFRATO/StevensWebsite/blob/20f092185dc11c964deaa0460d00c703c181710f/data/processed/counties.json) |
| R3-N02: Mercer median sale price, repository Redfin series ($433,542) | verified | Read local JSON; exact value, period_end and last_updated match. Source: [counties.json](https://github.com/SFRATO/StevensWebsite/blob/20f092185dc11c964deaa0460d00c703c181710f/data/processed/counties.json) |
| R3-N03: Camden median sale price, repository Redfin series ($338,860) | verified | Read local JSON; exact value, period_end and last_updated match. Source: [counties.json](https://github.com/SFRATO/StevensWebsite/blob/20f092185dc11c964deaa0460d00c703c181710f/data/processed/counties.json) |
| R3-N04: Bergen single-family median sale price ($880,000) | verified | Reopened cited October 2026 PDF; single-family monthly column matches (not YTD). Source: [NJ REALTORS report](https://njar-public.stats.10kresearch.com/docs/lmu/2026-10/x/BergenCounty) |
| R3-N05: Middlesex single-family median sale price ($565,000) | verified | Reopened cited October 2026 PDF; single-family monthly column matches (not YTD). Source: [NJ REALTORS report](https://njar-public.stats.10kresearch.com/docs/lmu/2026-10/x/MiddlesexCounty) |
| R3-N06: Monmouth single-family median sale price; county includes inland/coastal homes ($844,450) | verified | Reopened cited October 2026 PDF; single-family monthly column matches (not YTD). Source: [NJ REALTORS report](https://njar-public.stats.10kresearch.com/docs/lmu/2026-10/x/MonmouthCounty) |
| R3-N07: Burlington single-family median sale price ($425,000) | verified | Reopened cited October 2026 PDF; single-family monthly column matches (not YTD). Source: [NJ REALTORS report](https://njar-public.stats.10kresearch.com/docs/lmu/2026-10/x/BurlingtonCounty) |
| R3-N08: Mercer single-family median sale price ($482,500) | verified | Reopened cited October 2026 PDF; single-family monthly column matches (not YTD). Source: [NJ REALTORS report](https://njar-public.stats.10kresearch.com/docs/lmu/2026-10/x/MercerCounty) |
| R3-N09: Bergen ($14,200) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N10: Essex ($14,147) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N11: Hudson ($10,502) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N12: Passaic ($11,603) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N13: Union ($12,536) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N14: Morris ($12,175) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N15: Middlesex ($9,959) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N16: Somerset ($12,004) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N17: Monmouth ($11,664) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N18: Ocean ($8,114) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N19: Atlantic ($7,049) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N20: Cape May ($6,497) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N21: Burlington ($8,197) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N22: Mercer ($9,887) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N23: Camden ($7,766) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N24: Medford Township, town-level counterexample to uniform county savings ($12,400) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N25: Florence Township, same-county contrast ($6,232) | verified | Downloaded primary 2025 PDF and independently extracted county-total/municipal Avg Tax Bill column; matches. Source: [NJ Treasury](https://www.nj.gov/www.nj.gov/treasury/taxation/pdf/lpt/class4/2025AvgResStat.pdf) |
| R3-N26: Trenton–New York Penn, adult one-way ($20.35) | verified | Reopened official chart linked by July 1, 2026 adjusted-fares page; adult OW/monthly matches. Source: [NJ Transit NY Penn fare chart](https://content.njtransit.com/sites/default/files/marketing/website/pdf/Fares/New%20York%20Penn%20Station.pdf) |
| R3-N27: Trenton–New York Penn, monthly ($585) | verified | Reopened official chart linked by July 1, 2026 adjusted-fares page; adult OW/monthly matches. Source: [NJ Transit fare chart](https://content.njtransit.com/sites/default/files/marketing/website/pdf/Fares/New%20York%20Penn%20Station.pdf) |
| R3-N28: Hamilton–New York Penn, adult one-way / monthly ($19.75 / $563) | verified | Reopened official chart linked by July 1, 2026 adjusted-fares page; adult OW/monthly matches. Source: [NJ Transit fare chart](https://content.njtransit.com/sites/default/files/marketing/website/pdf/Fares/New%20York%20Penn%20Station.pdf) |
| R3-N29: Princeton Junction–New York Penn, adult one-way / monthly ($19.50 / $549) | verified | Reopened official chart linked by July 1, 2026 adjusted-fares page; adult OW/monthly matches. Source: [NJ Transit fare chart](https://content.njtransit.com/sites/default/files/marketing/website/pdf/Fares/New%20York%20Penn%20Station.pdf) |
| R3-N30: Trenton–NY Penn itinerary example: departure / arrival / train time (11:28 am / 1:01 pm / 93 minutes [UNVERIFIED: cited planner now returns route/date heading but no itinerary; times cannot be reproduced]) | unverified | Planner reproduces route/date only; departure, arrival and duration absent; preserved with marker. Source: [NJ Transit dated planner](https://www.njtransit.com/trip-planner-to?accessible=false&date=02%2F12%2F2026&destination=New+York+Penn+Station&destinationAddress=&destinationLatLong=&maxWalkingDistance=1.00&minimizeTime=T&origin=Trenton+Transit+Center&originAddress=&originLatLong=&time=11%3A08+AM&timeOption=D&travelMode=BCTLXR) |
| R3-N31: Princeton Junction commuter's reported door-to-door NYC trip (2 hours each way) | verified | Original traveler comment by CandidRaspberry1975 explicitly says 2 hours each way with express/no delays; anecdote only. Source: [Traveler account](https://www.reddit.com/r/newjersey/comments/17war9r/) |
| R3-N32: Princeton Station–Princeton Junction Dinky trip (5 minutes) | verified | University official guide explicitly states 5-minute Dinky trip. Source: [University train guide](https://transportation.princeton.edu/getting-campus/public-transit/trains) |
| R3-N33: Princeton eligible employee transit subsidy (50%, capped at $375 reimbursement per commute month) | corrected | Added official $375/month cap and parking-permit condition; 50% unchanged. Source: [University program](https://transportation.princeton.edu/revise-your-ride/faculty-staff-benefits/50-transit-subsidy) |
| R3-Q-A | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/153zj3p/), July 19, 2023 |
| R3-Q-B | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/153zj3p/), July 19, 2023 |
| R3-Q-C | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/17war9r/), November 16, 2023 |
| R3-Q-D | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/SouthJersey](https://www.reddit.com/r/SouthJersey/comments/1krhcd3/), May 2025 |
| R3-Q-E | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/10pdqz7/), January 2023 |
| R3-Q-F | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/10pdqz7/), January 2023 |
| R3-Q-G | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/10pdqz7/), January 2023 |
| R3-Q-H | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/10pdqz7/), January 2023 |
| R3-Q-I | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/10pdqz7/), January 2023 |
| R3-Q-J | corrected | Exact title confirmed. Corrected origin from unconfirmed to NYC: OP expressly says nurse renting in NYC; this is supporting out-of-lane evidence. Source: [r/MovingtoNewJersey](https://www.reddit.com/r/MovingtoNewJersey/comments/1tzmxvc/are_the_lower_housing_costs_worth_it_compared_to/), accessed December 8, 2026 |
| R3-Q-K | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/AirForce](https://www.reddit.com/r/AirForce/comments/19e15pr/), January 23, 2024 |
| R3-Q-L | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/AirForce](https://www.reddit.com/r/AirForce/comments/19e15pr/), January 23, 2024 |
| R3-Q-M | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/AirForce](https://www.reddit.com/r/AirForce/comments/19e15pr/), January 23, 2024 |
| R3-Q-N | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/SouthJersey](https://www.reddit.com/r/SouthJersey/comments/1f7g83g/), September 2, 2024 |
| R3-Q-O | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/SouthJersey](https://www.reddit.com/r/SouthJersey/comments/1f7g83g/), September 2, 2024 |
| R3-Q-P | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/SouthJersey](https://www.reddit.com/r/SouthJersey/comments/1f7g83g/), September 2, 2024 |
| R3-Q-Q | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/1fq4yix/), September 2024 |
| R3-Q-R | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/1fq4yix/), September 2024 |
| R3-Q-S | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/1bqfk1l/), March 29, 2024 |
| R3-Q-T | verified | Exact question wording located in original OP body/title; date checked via Reddit footer where a calendar date was supplied. Source: [r/newjersey](https://www.reddit.com/r/newjersey/comments/1bqfk1l/), March 29, 2024 |
| R3-C01: Septic pre-purchase inspection recommendation | verified | Official NJDEP homeowner guidance search extraction explicitly recommends purchasers secure inspection; direct curl returned empty body. https://dep.nj.gov/dwq/wastewater/septic-systems/homeowner-guidance/ |
| R3-C02: PWTA covered-sale testing/results review | verified | Official NJDEP PWTA page search extraction confirms tests and signed review before closing for covered drinking-water wells. https://dep.nj.gov/privatewells/pwta/ |
| R3-C03: Suspected oil-tank contamination referral | verified | Official NJDEP homeowner page explicitly calls for DEP-certified environmental professional. https://dep.nj.gov/srp/community/homeowner/ |
| R3-C04: Military housing office/status before off-base commitments | verified | Official government-housing page confirms GHO assistance and instruction to check status/policies before off-base arrangements. https://installations.militaryonesource.mil/military-installation/joint-base-mcguire-dix-lakehurst/housing/government-housing |
| R3-C05: Military privatized management/duty location | verified | Official overview search extraction explicitly distinguishes management companies by work assignment. https://installations.militaryonesource.mil/in-depth-overview/joint-base-mcguire-dix-lakehurst |
| R3-C06: Princeton Junction/campus and weekday TigerTransit | verified | Official university guide confirms NEC to Junction, Dinky to Princeton Station, weekday University-business bus. https://transportation.princeton.edu/getting-campus/public-transit/trains |
| R3-C07: FEMA Map Service Center official status/provenance | corrected | Original PDF inaccessible; preserved and labeled, added accessible official FEMA training supporting same claim. https://emilms.fema.gov/is_0273/groups/173.html |
| R3-C08: Coastal and inland flood exposure context | verified | Reopened May 25, 2026 NJ Spotlight report: explicitly describes future shoreline and inland exposure; no insurance-price claim inferred. https://www.njspotlightnews.org/2026/05/sea-level-rise-sunny-day-flooding-and-shore-building-boom/ |
| R3-C09: Legacy February 2021 inland-risk article | unverified | Cited article inaccessible during fact-check; retained and marked in place. https://www.njspotlightnews.org/2021/02/flood-damage-will-cost-the-average-homeowner-4400-this-year-report-says/ |
| R3-C10: Broker prominence/licensed name; publication guardrails | verified | Official NJ DOBI enforcement document applies 11:5-6.1(b)(1) broker prominence; full disclosure/first position and Fair Housing editorial constraints also imposed by AGENTS.md, not reinterpreted as minimum statutory wording. https://www.nj.gov/dobi/division_rec/enforcement/OTSCRECE24007.pdf |

Tax evidence independently downloaded to `/tmp/V1-R3-tax.pdf`, extracted to `/tmp/V1-R3-tax.txt`; fare equivalent files retained in `/tmp`. NJ REALTORS five PDFs reopened using web; all match. Local JSON was read directly. No application tests (documentation only). The 2026 NYC-origin thread is useful supporting evidence, not in-state testimony. Old itinerary and legacy inland article remain unresolved; no universal commute or insurance estimate inferred.


## R4 — Migration flows and hard data

Checked December 8, 2026. **84 verified; 0 corrected; 0 unverified; 0 wrong-removed.** All 72 extraction-table rows plus four trend-table rows checked, followed by methodology and quotation-scope checks. Numerical row verification was independently run by lead and reviewed/rerun by this separate file checker. Sources for numerical rows are the URLs repeated in R4: IRS 2023–2024 inflow CSV, Redfin monthly CSV, and repository county/ZIP snapshots. Every numerical cell, rank, missing/self cell, period and update date was compared by /tmp/V1-check-r4.py.

| Item | Status | Note |
| --- | --- | --- |
| Into Burlington County, NJ — 1 Camden County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Burlington County, NJ — 2 Mercer County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Burlington County, NJ — 3 Philadelphia County, PA | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Burlington County, NJ — 4 Ocean County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Burlington County, NJ — 5 Middlesex County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Burlington County, NJ — 6 Gloucester County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Burlington County, NJ — 7 Bucks County, PA | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Burlington County, NJ — 8 Monmouth County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Burlington County, NJ — 9 Essex County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Burlington County, NJ — 10 Union County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Mercer County, NJ — 1 Middlesex County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Mercer County, NJ — 2 Burlington County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Mercer County, NJ — 3 Bucks County, PA | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Mercer County, NJ — 4 Somerset County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Mercer County, NJ — 5 Hudson County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Mercer County, NJ — 6 Monmouth County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Mercer County, NJ — 7 Philadelphia County, PA | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Mercer County, NJ — 8 Kings County, NY | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Mercer County, NJ — 9 Ocean County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Mercer County, NJ — 10 Essex County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Camden County, NJ — 1 Burlington County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Camden County, NJ — 2 Gloucester County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Camden County, NJ — 3 Philadelphia County, PA | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Camden County, NJ — 4 Atlantic County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Camden County, NJ — 5 Middlesex County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Camden County, NJ — 6 Mercer County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Camden County, NJ — 7 Cumberland County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Camden County, NJ — 8 Kings County, NY | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Camden County, NJ — 9 Montgomery County, PA | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Into Camden County, NJ — 10 Essex County, NJ | verified | Fresh IRS CSV: rank, returns and individuals match; 2023–2024. |
| Published inflow totals — Burlington | verified | Fresh IRS CSV: all five published totals match; 2023–2024. |
| Published inflow totals — Mercer | verified | Fresh IRS CSV: all five published totals match; 2023–2024. |
| Published inflow totals — Camden | verified | Fresh IRS CSV: all five published totals match; 2023–2024. |
| Requested Pennsylvania origins — Philadelphia | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Requested Pennsylvania origins — Bucks | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Requested Pennsylvania origins — Montgomery | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Requested Pennsylvania origins — Delaware | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Atlantic | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Bergen | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Burlington | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Camden | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Cape May | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Cumberland | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Essex | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Gloucester | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Hudson | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Hunterdon | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Mercer | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Middlesex | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Monmouth | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Morris | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Ocean | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Passaic | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Salem | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Somerset | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Sussex | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Union | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Other NJ origins, including North, Central and Shore counties — Warren | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| NYC county origins: a narrow, reproducible view — Bronx | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| NYC county origins: a narrow, reproducible view — Kings (Brooklyn) | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| NYC county origins: a narrow, reproducible view — New York (Manhattan) | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| NYC county origins: a narrow, reproducible view — Queens | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| NYC county origins: a narrow, reproducible view — Richmond (Staten Island) | verified | Fresh IRS CSV: all three destinations match, including absent/self cells; 2023–2024. |
| Price comparison table — Burlington County, NJ | verified | Value, October 2026 period and update date match local counties.json. |
| Price comparison table — Mercer County, NJ | verified | Value, October 2026 period and update date match local counties.json. |
| Price comparison table — Camden County, NJ | verified | Value, October 2026 period and update date match local counties.json. |
| Price comparison table — Philadelphia County, PA | verified | Value, October 2026 period and update date match fresh Redfin CSV. |
| Price comparison table — Bucks County, PA | verified | Value, October 2026 period and update date match fresh Redfin CSV. |
| Price comparison table — Montgomery County, PA | verified | Value, October 2026 period and update date match fresh Redfin CSV. |
| ZIP-level context from the repo — 08043 | verified | Local zipcodes.json: county, price, August–October period and update match. |
| ZIP-level context from the repo — 08540 | verified | Local zipcodes.json: county, price, August–October period and update match. |
| ZIP-level context from the repo — 08016 | verified | Local zipcodes.json: county, price, August–October period and update match. |
| R4-T1: Inquirer population table row | verified | Original retrieved article text confirms publication 2025-03-13, July 2023–July 2024 period, Burlington 1.1% and Camden 0.8%; growth is not route-specific. https://www.inquirer.com/news/philadelphia/philadelphia-population-2024-census-data-20250313.html |
| R4-T2: Redfin Q2 report table row | verified | Reopened report: 2026-09-24 publication, Q2 2026 New York top destination Philadelphia, purchase and rental search methodology at CSA level. https://www.redfin.com/news/migration-q2-2026/ |
| R4-T3: Redfin live-panel table row | verified | Reopened live panel: April–June 2026 New York 3,108, Washington 583, Seattle 109, 85% remain within metro; source says not actual moves. https://www.redfin.com/city/15502/PA/Philadelphia/housing-market |
| R4-T4: Inquirer rental-search table row | verified | Original retrieved article text confirms 2026-09-05 publication, as-of-July timing, slightly more than 7% of Philadelphia-area rental views from NY metro, reciprocal leading out-of-town markets. https://www.inquirer.com/real-estate/housing/new-york-renters-move-philadelphia-rentals-zillow-20260905.html |
| R4-C1: Latest IRS linked release and tentative date | verified | Reopened index links 2023–2024. Read downloaded calendar HTML: 11/20/2026 belongs to migration row; tentative caveat explicit. https://www.irs.gov/statistics/soi-tax-stats-upcoming-data-releases |
| R4-C2: Census last county-to-county ACS series | verified | Reopened Census guidance and read retrieved text: latest release 2016–2020; page revised 2024-08-22. https://www.census.gov/topics/population/migration/guidance/county-to-county-migration-flows.html |
| R4-C3: IRS units, address matching and coverage | verified | Read 2023–2024 guide: filing-calendar years, mailing versus residence limits, nonfilers excluded, n1 returns/n2 individuals represented. Not homebuyers or census population. https://www.irs.gov/pub/irs-soi/2324inpublicmigdoc.pdf |
| R4-C4: IRS suppression, absent cells and summary codes | verified | Guide section D confirms county threshold 20 returns, other-flow aggregation and CSV -1; section E codes and ranking by returns agree with extraction; gross inflows distinguished from net flows. https://www.irs.gov/pub/irs-soi/2324inpublicmigdoc.pdf |
| R4-C5: News-report search method | verified | Reopened method: at least 20 for-sale/rental homes per destination within one month; proportional multi-destination allocation; CSAs; vacation/investment interest included. Intro uses narrower wording but detailed Methodology supports file interpretation. https://www.redfin.com/news/migration-q2-2026/ |
| R4-C6: Live-panel search method | verified | Reopened method: at least 10 homes in three months, rentals excluded, actual moves not observed. Distinct from revised news-report method. https://www.redfin.com/city/15502/PA/Philadelphia/housing-market |
| R4-C7: Price extraction/provenance and periods | verified | Reviewed and reran /tmp/V1-check-r4.py against fresh downloaded IRS/Redfin files and local JSON. County Monthly/County/false exact rows, October end and updates; ZIP rolling-three-month context match. Current PA-only CSV has no NJ reconciliation rows; no matched-home savings inferred. |
| R4-Q: All source-quotation terms (no customer quotes) | verified | No verbatim customer question/quote bank exists; sample of ten is inapplicable. All actual quoted source terms checked: live-panel net inflow matches heading; IRS guide other-flow terminology and source document period match. Savings/exodus/and-or wording is explicitly editorial or task wording, not claimed customer testimony. |

No R4 edits required. No application tests for documentation. Fresh inputs remain /tmp/V1-irs.csv and /tmp/V1-redfin.csv; IRS guide, Census guidance, Inquirer article text and calendar HTML also retained in /tmp. No quantified current-year county-pair acceleration was established; original explicit limitation is appropriate.


## R5 — Voice of customer

Counts: **49 verified**; **3 corrected**; **0 unverified**; **0 wrong-removed** (52 ledger items). Checked 2026-12-08. **29 of 48 quotes** checked, including historical financial amounts and duration/count claims; all 10 numeric ranking rows and all 10 theme frequency/thread counts checked.

| Item | Status | Note |
|---|---|---|
| T1 frequency/confidence | verified | 6 excerpts, 6 distinct linked threads recomputed from retained rows; recurrence category matches declared rule. Intensity remains editorial judgment. |
| T2 frequency/confidence | verified | 5 excerpts, 1 distinct linked threads recomputed from retained rows; recurrence category matches declared rule. Intensity remains editorial judgment. |
| T3 frequency/confidence | verified | 5 excerpts, 4 distinct linked threads recomputed from retained rows; recurrence category matches declared rule. Intensity remains editorial judgment. |
| T4 frequency/confidence | verified | 5 excerpts, 1 distinct linked threads recomputed from retained rows; recurrence category matches declared rule. Intensity remains editorial judgment. |
| T5 frequency/confidence | verified | 4 excerpts, 2 distinct linked threads recomputed from retained rows; recurrence category matches declared rule. Intensity remains editorial judgment. |
| T6 frequency/confidence | verified | 4 excerpts, 2 distinct linked threads recomputed from retained rows; recurrence category matches declared rule. Intensity remains editorial judgment. |
| T7 frequency/confidence | verified | 4 excerpts, 3 distinct linked threads recomputed from retained rows; recurrence category matches declared rule. Intensity remains editorial judgment. |
| T8 frequency/confidence | verified | 4 excerpts, 2 distinct linked threads recomputed from retained rows; recurrence category matches declared rule. Intensity remains editorial judgment. |
| T9 frequency/confidence | verified | 4 excerpts, 2 distinct linked threads recomputed from retained rows; recurrence category matches declared rule. Intensity remains editorial judgment. |
| T10 frequency/confidence | verified | 4 excerpts, 4 distinct linked threads recomputed from retained rows; recurrence category matches declared rule. Intensity remains editorial judgment. |
| Ranking row 1 | verified | T1: 6 excerpts, 6 threads × intensity 5 = 30; descending order confirmed. |
| Ranking row 2 | verified | T10: 4 excerpts, 4 threads × intensity 5 = 20; descending order confirmed. |
| Ranking row 3 | verified | T3: 5 excerpts, 4 threads × intensity 5 = 20; descending order confirmed. |
| Ranking row 4 | verified | T7: 4 excerpts, 3 threads × intensity 4 = 12; descending order confirmed. |
| Ranking row 5 | verified | T5: 4 excerpts, 2 threads × intensity 5 = 10; descending order confirmed. |
| Ranking row 6 | verified | T9: 4 excerpts, 2 threads × intensity 5 = 10; descending order confirmed. |
| Ranking row 7 | verified | T6: 4 excerpts, 2 threads × intensity 4 = 8; descending order confirmed. |
| Ranking row 8 | verified | T8: 4 excerpts, 2 threads × intensity 3 = 6; descending order confirmed. |
| Ranking row 9 | verified | T2: 5 excerpts, 1 threads × intensity 5 = 5; descending order confirmed. |
| Ranking row 10 | verified | T4: 5 excerpts, 1 threads × intensity 5 = 5; descending order confirmed. |
| Q01 | corrected | Wording in 1u4zt08 JSON comment orhnhag; replaced unsupported resident designation with commenter. |
| Q03 | verified | 1wmf628 JSON OP follow-up pba4pd6. |
| Q05 | verified | City-Data OP delijoe, September 13, 2013. |
| Q06 | verified | City-Data OP January 1, 2008; $3,500 historical wording, not current cost. |
| Q07 | verified | 1jecor8 OP JSON: 10 offers, 20% down and 800+ credit scores are quoted self-report. |
| Q08 | verified | Same OP JSON. |
| Q09 | verified | Same OP JSON: cash 4 keys and 0/5 retained as historical self-report. |
| Q13 | verified | 17war9r CandidRaspberry1975: Princeton Junction and two hours each way, contingent on express/no delays. |
| Q14 | corrected | 17war9r scyber: 90m is Hamilton→Newark→PATH→Jersey City; corrected destination context while retaining exact quote. |
| Q16 | verified | 1wmf628 OP JSON. |
| Q17 | verified | rj8b4g OP JSON; sentence spacing normalized by Markdown. |
| Q18 | verified | Same OP JSON. |
| Q19 | verified | rj8b4g Piggymom1 comment hp1yxvc: at least two times/year is household anecdote. |
| Q22 | verified | 1jecor8 OP JSON. |
| Q23 | verified | 1jecor8 BadChilii comment mihj4fq. |
| Q24 | verified | Same comment: 20k under asking, no present-day savings claim. |
| Q25 | verified | 1uwf39n OP HTML/JSON; source bold styling stripped, wording retained. |
| Q26 | verified | 10v81fn OP HTML/JSON; Mount Laurel specifically named. |
| Q27 | verified | Same OP HTML/JSON. |
| Q28 | verified | wy9h5d OP HTML/JSON; South Jersey only. |
| Q29 | verified | Same OP. |
| Q34 | verified | 1u4zt08 headykruger orgvshc; line breaks become spaces. |
| Q36 | verified | 1u4zt08 OP JSON. |
| Q38 | verified | 1uwf39n OP HTML/JSON; South Jersey, no county specified. |
| Q39 | verified | Same OP: $100k+ disparity is quoted concern, not verified appraisal gap. |
| Q40 | verified | 1m50we5 OP HTML/JSON; Southern New Jersey, no county specified. |
| Q41 | verified | Same OP; bridge-loan story self-reported. |
| Q44 | verified | City-Data January 1, 2008 OP; West Windsor specified. |
| Q48 | verified | 1u4zt08 OP JSON; remains quarantined, no endorsement. |
| T3 narrative geography | corrected | Removed unsupported Camden/occasional-NYC characterization; described actual Mercer NYC/Jersey City and Burlington Philadelphia examples. |
| Inventory | verified | 45 usable-theme + 3 quarantined = 48 distinct sequential IDs; 21 unique linked source threads across all rows. Quarantine rows each have one excerpt/one thread. |
| Rule/market-claim scope | verified | Report explicitly declines adoption of forum tax, municipal CO, insurance, financing and commute advice. No current tax/transfer/toll/fare rule or counties.json figure is asserted here. Ranking is reproducible editorial calculation, not population prevalence. |

Method: reopened cited Reddit pages and /.json via web, City-Data pages via web. Local curl and /tmp/V1-r5-sample.json returned HTML despite .json names; JSON parsing failed and those downloads were not evidence. Reddit JSON supports sampled recent thread years (2025/2026); City-Data directly prints 2008/2013. Relative HTML ages were not treated as precise dates. Sample checks establish wording, not truth of anecdotal numbers. Quote years beyond sampled sources and the other 19 quotes were not individually audited; sampling is allowed by brief. No wholesale certification of residence or source-author authenticity. No numeric contradiction with R1–R4: quoted historical prices, tax complaints and personal travel times are not present county-level series. No application tests warranted for documentation.


## Cross-file reconciliation

| Item | Status | Note |
|---|---|---|
| October 2026 repository NJ medians, R2/R3/R4 | verified | All three reproduce local `data/processed/counties.json`: Burlington $393,676; Mercer $433,542; Camden $338,860; period_end 2026-10-31, period_months 1, last_updated 2026-11-03. This verifies the repository snapshot, not an independent upstream estimate. |
| October 2026 Bright MLS versus repository NJ prices | verified | R2's Burlington $400,000 / Mercer $450,000 / Camden $341,100 are a separately labeled Bright MLS series as of November 6. They must not replace the repository observations or be blended into a single comparison series. |
| October 2026 NJ single-family prices versus other price series | verified | R3's Burlington $425,000 / Mercer $482,500 are NJ REALTORS single-family medians; R2 Bright MLS and the repository series use different coverage. Neither is a correction to the other. Keep property type, source and vintage explicit. |
| October 2026 Montgomery PA, R2 versus R4 | verified | R2 Bright MLS $483,500 versus R4 Redfin $482,000 are different source series/update vintages. Bucks $520,000 happens to match both; that does not establish equivalence of the series. |
| Municipal effective tax rates, county effective rates and average bills | verified | R1's 2025 NJ municipal effective percentages, R2's SmartAsset county estimates (observation year unspecified), and R3's 2025 average residential tax bills measure different things. None is an interchangeable parcel bill multiplier or matched-house savings estimate. |
| Philadelphia payroll tax versus PA/NJ reciprocity | verified | State employee-compensation reciprocity does not exempt a NJ resident working in Philadelphia from Philadelphia's nonresident wage tax. Moving across the state line alone does not eliminate it. R1/R2 discuss different layers of tax, not conflicting exemptions. |
| Bridge tolls across R1/R2 | verified | DRPA, DRJTBC and BCBC are different operators/routes. Rates cannot be generalized across crossings. Payment method, direction and effective date matter. See each file's verified/unverified toll status. |
| Actual migration versus anonymous experiences/searches | verified | R4 IRS filing-address flows are not buyers or motives; R1/R2/R3/R5 quotes are anecdotal; Redfin search interest is not completed migration. These sources can inform separate questions but cannot establish a causal savings or migration-growth claim together. |
| Repeated discussion threads | verified | R1/R2 share shopper and payroll discussions; R2/R3/R5 share commute material. Do not sum excerpt or thread counts across files as independent households. R5 theme frequencies count retained excerpts and distinct URLs, not prevalence. |
