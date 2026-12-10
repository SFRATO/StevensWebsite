# Review of 08-OUT-OF-STATE-MILITARY.md

Adversarial review, 2026-12-10. Three separate attackers (facts, Steven's eye, Fair Housing), plus a rerun of the Census and price numbers. Every fix below is already made in `08-OUT-OF-STATE-MILITARY.md`.

## Verdict

**Usable with limits.** The prices, pay and tax answers hold. The people quoted are few, and the military ones are old.

## What changes for Steven

- **Ranking:** coming home stays first, for a different reason. Job transfers move up to second. Military drops to third.
- **"Poor target" was half wrong.** Few of these movers own, but there are so many that they come to about as many owner households as Philadelphia: 1,546 (± 357) a year against 1,352 (± 336).
- **Only one of the nine pain points is rated strong now.** All nine were before.

## Critical

| # | Finding | Evidence | Fix |
|---:|---|---|---|
| C1 | The ranking rested on the wrong numbers (the lead's doubt 2). | People born in NJ own at the same rate as other arrivals: 28% (± 13) of households against 26% (± 7). The 52% was every Florida household, not returners. Nothing supports "their own house hunt may come next": 51% join a home where someone already lives. | Ranked all three by one measure, households that own after arriving: about 440 (± 180), 280 (± 140), and 1 of 25 sampled. Florida line and house-hunt claim deleted. |
| C2 | Coming-home quotes came from people going somewhere else. | Arizona 2016: Ocean County. Overseas: Bergen. Woodbridge seller: Monmouth. Georgia: a 17-year-old, family renting. All marked "nearby" or used as "strong". | Three deleted. Bergen kept, labelled, at "thin". The two who named these counties (Virginia, Arizona 2020) now lead. |
| C3 | Military buying questions were put in renters' mouths. | All three families were renting. Only the Oklahoma airman mentioned an allowance. The California family had already ruled out buying. | Reattributed. Added the one recent military buyer found (2024, VA loan, McGuire). |
| C4 | The Rutgers-Camden quote is from a poster others said was thrown out. | In the thread: "OP was kicked out already." | Deleted. |
| C5 | "Abroad: 20% own, so skip it." Fair Housing: it tells an agent to skip people by origin. It also included Puerto Rico. | [NJ Law Against Discrimination](https://nj.gov/oag/dcr/downloads/NJ-Law-Against-Discrimination-Most-Updated.pdf) covers nationality and national origin. | Deleted. Now says they weren't researched. |
| C6 | "The military's own list" showed 9 of 17 towns. Fair Housing: dropping towns without saying so can read as steering. | The base guide also lists Willingboro, Burlington, Florence, Hamilton, Hainesport, Southampton, Plumstead and Moorestown. | All 17 listed. |

## Major

| # | Finding | Evidence | Fix |
|---:|---|---|---|
| M1 | Every pain point rated "strong" (doubt 1). | Military voices are 2008 to 2016. Searches for newer ones found one. Job transfers rested on one Midwest family. | One strong, six some, two thin. |
| M2 | The Princeton question was cut short, which hid what was asked. | The post lists ethnicity and wanting fewer people of one background. The answer then named 5 of Mercer's 12 towns. | Question dropped. All 12 towns listed by price. |
| M3 | Wrong people as evidence for job transfers. | The 2018 poster asked about crime and mentioned no job. The North Carolina poster wants friends. | Both deleted. Added a Colorado buyer and a San Diego family. |
| M4 | "US workers refuse a transfer." | Atlas surveyed companies. | Now "companies say". |
| M5 | The base's own guide says NJ taxes military pay. The file cited that page and missed it. | NJ Treasury GIT-7: a nonresident's military pay is not taxable. | Called out in the answer. |
| M6 | Nobody said "near the base", "I know this place", "Is it safe?" or "Are the schools good?". | Not in the threads. | Quote marks removed or lines cut. |
| M7 | Trivia and dodges: senior tax breaks, car insurance by zip, a Census percentage as the answer to "Are we crazy?" | No mover asked the first. The source doesn't support the second. | Cut. Replaced with price change since 2019, buying from far away, VA loan on a multi-unit, and a straight answer on a two-year tour. |
| M8 | "46% are students" offered as the reason Mercer's 15% is low. | Without students it's 17% (± 8). | Corrected. |
| M9 | Missing: military moves are being cut. | Pentagon order for discretionary move budgets, 10% in fiscal 2027 to 50% by 2030 ([MOAA, 2026](https://www.moaa.org/content/publications-and-media/news-articles/2026-news-articles/family/heres-where-the-services-stand-in-cutting-pcs-moves/)). | Added. |

## The lead's numbers (doubts 3 and 4)

| Check | Result |
|---|---|
| E-5 with a family, $2,823 | Right for 2026. 2027 rates aren't out. |
| Loans at 7.21% | The math was right. Freddie Mac moved to 7.23% today: now $3,050 and $2,145. The VA fee is named as extra. |
| Military spouse tax rule | Right, but it needs a form and nonresident status. Cut with the rest of the spouse detail. |
| "Draw the drive to them" | No source exists. Rewritten and labelled as Steven's advice. |
| "Less than a typical house" | Now labelled median single-family, and median townhouse or condo. |

## Minor

| # | Finding | Fix |
|---:|---|---|
| m1 | "Trees everywhere" lost its point. The poster was worried about finding a job. | Replaced with their next line: "i have a feeling im going to be unemployed for a while". |
| m2 | Florida insurance quote is from a family moving for a New York job. | Kept as a paraphrase and labelled. |
| m3 | The State Police link was a bare homepage. | Points to crime reports. |
| m4 | "Same as B1", "survey above" made sources hard to follow. | Mostly cleaned up. |
| m5 | Word count was over 1,500. | About 1,500 without links. |

## Attacker claims rejected

- **"Merge the three groups into one table."** The lead asked for three.
- **"The trees quote has nothing to do with jobs."** In the thread it does.
- **"Mercer's 15% is just students."** It isn't (M8).
- **"Add VA offers being refused, plane noise, and water contamination."** No mover or current source was found, so not added.

## How it was checked

- **Links:** all 40 in the original were reopened. 39 loaded. The insurance PDF (NAIC) refuses scripts and was read another way. All 38 in the new file were then requested: 37 loaded, NAIC again refused.
- **Quotes:** matched word for word on the live pages by script. city-data.com stopped responding partway through, then came back.
- **Census:** new counts use the 2020-2024 microdata and the group rules in `scripts/pums_groups.py`, plus birthplace, school enrollment and active-duty status. That script wasn't committed.
