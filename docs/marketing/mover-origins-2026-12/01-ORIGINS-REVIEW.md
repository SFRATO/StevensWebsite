# Review of 01-ORIGINS.md

Adversarial review, 2026-12-10. The IRS and Census files were downloaded again and the tables rebuilt.
All fixes below are already made in `01-ORIGINS.md`.

## Verdict

- **The numbers were right.** Every table matched the fresh downloads. No table figure was wrong.
- **The conclusions were not.** The buyer-or-renter calls rested on the wrong evidence, the trend
  story mistook the end of a pandemic surge for decline, and several headline incomes were one-year
  spikes.
- **The eight groups hold.** No group was added, removed or re-ranked, so work already under way by
  group is still valid.

## What changes for planning

| Group | Old call | New call (Census records by origin) |
|---|---|---|
| Central Jersey | Most likely buyers | Half and half: 48% of households own |
| North Jersey and NYC | More renters into Mercer | A bit over half own, 54% even into Mercer |
| Philadelphia | Lean buyers, strongest in Burlington | Lean owners in both: 57% Burlington, 60% Camden |
| PA suburbs | Lean buyers | True into Burlington (73%); not shown elsewhere |
| Rest of South Jersey | Mixed, lean renters | Renters into Camden (28%); Burlington 56%, small sample |
| Jersey Shore | Mixed, lean buyers | Unclear: 41 households sampled |
| Between the three counties | Mixed | Half and half: 50% |
| Rest of the US and abroad | Lean renters, except Mercer's high earners | Mostly renters, and most of all into Mercer (15%) |

## Critical

| # | Finding | Evidence | Fix |
|---:|---|---|---|
| C1 | Group buyer-or-renter calls used county-wide rows. "Another state" was used as if it meant Philadelphia. | Pennsylvania is only 30% of Burlington's out-of-state movers, 18% of Mercer's and 44% of Camden's (ACS 2018-2022). Philadelphia was called buyers on a 54% row and South Jersey renters on a 52% row. | Replaced with Census individual records, which do show origin. New script: `scripts/pums_groups.py`. |
| C2 | "Lives in an owned home" was read as "buyer". | It counts everyone in the home. 31% (± 8) of Burlington's out-of-state movers in owned homes joined a household already living there. | Added "households that own", with margins and sample sizes. Says plainly that nothing counts purchases. |
| C3 | "Philadelphia is shrinking." | 4,548 people in 2018-19, 6,048 in 2020-21, 4,545 in 2023-24. All three counties' totals are within 3% of 2018-19. | Reworded as a surge that ended. Trend section now says so. |

## Major

| # | Finding | Evidence | Fix |
|---:|---|---|---|
| M1 | Rank numbers and definition numbers disagreed ("group 8" was rank 1). Reported by the lead. | Definitions table numbered 1-8 in a different order. | One numbering everywhere, in the document and the scripts. |
| M2 | The 26% catch-all looked like one audience. Reported by the lead. | 10,080 of 15,216 (66%) is IRS "other flows" with no named origin. 4,532 named, 334 military mail, 276 other overseas. | Added the split, with military on its own line and the unnamed part by region. |
| M3 | North Jersey and New York were not shown apart. Reported by the lead. | North Jersey 4,403 (53%), New York 3,834 (47%). | Added the split by county. |
| M4 | Headline incomes were one-year spikes. | Central Jersey into Mercer: $159,700, $108,300, $110,800. Philadelphia into Burlington: $93,200, $82,700, $116,609. Montgomery, PA into Burlington: $86,100, $88,100, $116,223. Manhattan into Mercer: $358,400, $293,500, $199,422. | Spikes removed from the headlines, with a warning over the tables. Hudson into Mercer kept; it held at $155,000 to $165,000. |
| M5 | Mercer's trend compared unlike years. | IRS left movers from abroad out of Mercer's 2021-22 total but counted 213 in 2023-24. Like for like, group 1 is +2% (not +7%) and the total -2% (not flat). | Note added under the table. |
| M6 | "Explains Mercer's lower owner share" is false. | The owner share leaves dorms out. Dorms do pull down the income figure. | Corrected. College names removed; the data names none. |
| M7 | Ties reported as wins: Burlington "most likely to own", "highest income", Camden's 35-44 share. | Differences are inside the 90% margins (Burlington against Camden on owning: z = 1.0 and 1.2). | Reworded and margins added. Burlington against Mercer does hold. |
| M8 | "The two sources agree on the main story." | The IRS figure is outside the Census margin in 10 of 21 named cells, 5 of them Mercer's. | Reworded. |
| M9 | "Jersey Shore is the only group growing into Burlington" rests on 54 people. | Against 2018-19, Shore +34%, North Jersey and NYC +22%, Central Jersey +20%. | Replaced. |
| M10 | "Between the three counties" hid very different flows. | Camden and Burlington swap about evenly (3,749 and 3,603). Mercer to Burlington (2,233) is twice the return flow (1,066). | Added a by-direction table. |
| M11 | Two grouping reasons were false. | North Jersey sends Burlington and Mercer the same number (1,628 each). Monmouth splits 527 and 509. | Reworded. Groups unchanged. |
| M12 | Prison and other institution residents counted as movers, unmentioned. | 12% (± 2) of Burlington's in-state movers live in institutions. | Added. |

## Minor

| # | Finding | Fix |
|---:|---|---|
| m1 | "People per return" described as children or larger households. It averages about 1.96 for people who didn't move, above every group here. | Household-size wording removed. |
| m2 | Military pipeline argued from San Diego, San Antonio and Colorado Springs. | Replaced with a direct measure: 18% (± 5) of adults moving into Burlington from the rest of the US are active duty. |
| m3 | "No single county sends more than 170" is true only per destination. New Castle, DE sends 328 in all. | Reworded. New Castle stays in group 1 so ranks don't move; noted. |
| m4 | Groups 5 and 6, and 7 and 8, are near ties. | Noted under the summary table. |
| m5 | "Movers from abroad earn the least", "25-34 is the biggest age band" had exceptions. | Reworded. |
| m6 | Ad-targeting line stated rules we could not confirm. | Shortened, and a Fair Housing line added: never pick or skip a topic by age, family or country of origin. |
| m7 | Camden "abroad" margin of ± 1 is a formula artifact. | Uses ± 11 from the individual records. |

## Attacks that failed

- Every group total, share, top-15 row, trend row and Census table row matches the fresh downloads.
- The ranking of groups 2 to 4 holds in all six years from 2018-19.
- Nothing hidden in group 1 beats the smallest named group (3,022). Florida is the largest named
  state at 964.
- Philadelphia is the biggest out-of-state source, even against New York City and its suburbs combined
  (5,312 against 3,834).
- Rest of South Jersey into Camden is the lowest-income flow in all three years.
- The Census columns, county and mover types used were correct. The microdata reproduces the published
  owner shares within margins.

## Not checked

- Meta's and Google's current housing-ad rules.
- The microdata's Rockland, NY movers fall into "Rest of the US" (about 100 people).
