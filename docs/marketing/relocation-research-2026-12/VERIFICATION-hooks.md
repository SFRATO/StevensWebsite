# Verification: Dec 14–27 plan and on-screen hooks

Independent check, December 9, 2026 (task V). Files checked: [PLAN-dec14-27.md](PLAN-dec14-27.md), [ONSCREEN-HOOKS.md](ONSCREEN-HOOKS.md) and the hooks section of [CONTENT-IDEAS.md](CONTENT-IDEAS.md), against [REPORT.md](REPORT.md), [VERIFICATION-content.md](VERIFICATION-content.md), the R1–R5 files, `~/.claude/instagram/voice.md` and the memory files `instagram-reel-format`, `steven-voice-and-brand` and `steven-caption-voice`. Four fresh subagents did the four checks; none of them wrote the files they reviewed. Every fix below was made in place in this commit.

## 1. Plan rules

**Passed:** one Reel a day at most (9 Reels on 9 days); Christmas Eve, Christmas and Dec 26 handled; every slot traces to a REPORT pain point and a CONTENT-IDEAS idea; dates and ideas match ONSCREEN-HOOKS; CTAs are BUY or SELL only; no invented handles, results or clients (log figures checked against `~/.claude/instagram/log.md`).

| Issue | Fix |
|---|---|
| Both fallbacks (09 on Dec 19, 10 on Dec 27) are Teach, and each would follow or precede a Teach (Dec 21's 03, Dec 23's 02). | Dec 19: if the fallback runs, Mon 12/21 posts 05 (Opinion, SELL), Tue 12/22 is Stories only, and 03 goes back to reserve. Dec 27: idea 10 relabelled OPINION · #22 Contrarian Flip (it flips "the strongest offer wins"); cards unchanged. Changed in the plan and ONSCREEN-HOOKS. |
| If Sun Dec 13 used the wage-tax fallback (a Teach), Mon Dec 14's Teach repeats it. | Conditional reorder added: Mon 08, Tue 04, Wed 21, Thu 20. No repeats, and BUY/SELL still alternate. |
| "Seven segments in nine slots" counted sub-labels. | Now: four of REPORT's six segments in the seven fixed slots (local ×4, Philly, PA suburbs, North/Central NJ), with Military only as a fallback and Shore in January. |
| Header said ideas 01–20; Dec 17 was still described as a "new angle" with no research idea; the table said "new: Steven's fence". | Ideas 01–21; Dec 17 is idea 21 with Caption 21; table cell set to 21. |
| Dec 22 note and "Before filming" said 05/20/09/10 had no caption (also raised by the operator). | Both now point to the full captions; "Before filming" lists all nine planned ideas. |
| Stale one-liners: 20 "doesn't skip the town's requirements" (the overclaim ONSCREEN-HOOKS retired), 09 "different drives", 08 "lower than the NJ county you're eyeing", 03 "longer workday", and a note quoting the retired Lean "cheaper housing". | Rewritten to match the current hooks; the stale note removed. |
| Idea 20's trace to pain point #7 rests on a buyer question. | Noted in the slot: the seller angle is editorial. |
| Caption 03 point 5 relies on the Princeton train guide, which VERIFICATION-content says must be reopened. | Added to "Before filming". |
| Stories CTA says "DM me", while the rules say "exactly as voice.md". | Rule note added: Stories say "DM me" because Stories have no comments. |
| Hanukkah not mentioned. | Noted: it ended Dec 12, before the plan starts. |

`~/.claude/instagram/plan.md` was copied from the repo plan after these fixes, and `cmp` confirms the two are identical.

## 2. On-screen readability

**Passed for all 21:** the Context is alone at 0.0s, ≤2 lines per card, card lines ≤7 words, CAPS on one word per hook with no slogan lines, and all 63 beats match CONTENT-IDEAS word for word.

| Issue | Fix |
|---|---|
| Timing: the Lean was up 1.0s but runs 4–7 words (1.0–1.75s at 4.5 words/s), so it vanished before most people finished reading it. | Global windows are now Context alone 0.0–1.2s, Lean 1.2–2.7s, Snapback from 2.7s, label from 4.0s. Per-hook windows for 12 (Lean to 2.8s), 13 and 15 (Lean 1.4s), and 16 (Lean 1.6–3.2s). Applied to every card spec and the Proof template. Each hook is readable by about 4.5s, not 3s; see "Left for Steven". |
| With the source label, 01, 02, 07, 08, 09, 15, 16 and 19 showed 17–21 words at once; 15 showed 15 even without its label. | The label now arrives after the Snapback has been read, and the 14-word ceiling is defined as Context + Snapback. 15's Snapback was shortened ("Woodcrest's fare is 40 cents"). A script check confirms Context + Snapback ≤14 for all 21. |
| Labels on 01 and 02 were 8 words. | Shortened to "NJ Treasury · avg tax bill · 2025" and "NJ Treasury · Medford avg tax bill · 2025". |
| Safe zone: "below y=230" sits inside the ~250px top UI; the 230px right exclusion is wider than the ~120px rail; at 90–100px, BIG lines of 18–20 characters would not fit the usable width. | Now below y=250, right 150px, left margin 60px; BIG about 72px (60px for the 24-character lines in 13 and 16); medium about 52px. Steven should render one test frame before shooting (these are estimates). 03's Context re-broken as "Moving from / Middlesex to Mercer?". |
| 20's Lean "You want to sell it as-is." was one of the slowest. | "You're selling it as-is." |
| "The 44% skip rate came from ~20 words" has no source in the research files. | Reworded as Steven's Reel notes, not research. |

## 3. Truth and compliance

**Passed:** every figure matches the verified sources and periods: $12,400/$6,232 (2025), $83 and $1,773 gaps, Philly $286,000 vs the three county medians (Oct 2026), PATCO $3.00 vs $2.60, 3.425% from July 1 2026, "McGuire/Dix - 30 min", NJDEP "recommends". No school, safety, neighbourhood or people-type language; no analyst wording; REALTOR® not used; no brokerage line or hashtags on screen; no em dashes or AI-speak patterns in card text.

| Issue | Fix |
|---|---|
| 19 and 07 said "average bill" without "tax", which could be read as utility bills. | "2025 average tax bill" on the card; labels say "avg tax bill". |
| 08's "Philly's median sale price was actually LOWER" after "Moving from Philly to Jersey?" implied all of NJ, but the data covers only Burlington, Mercer and Camden. | "Philly's median was LOWER / than all 3 counties"; the label reads "Redfin median sale price · Oct 2026 / vs Burlington, Mercer, Camden". The plan's one-liner was narrowed the same way. |
| 14 read as if NJDEP recommends a septic inspection on every purchase. | "On SEPTIC? NJDEP recommends / an inspection before you buy". |
| 13's note claimed "some Burlington properties are on private wells", which nothing in the repo shows. | The note now cites only the Private Well Testing Act context, with no Burlington frequency. The card ("can mean") is unchanged. |
| 09 and 15 labels had no period. | "Military OneSource · opened Dec 2026", "PATCO one-way fares · Dec 2026"; 14's label is "NJDEP septic guidance". |
| 03's Lean ("the cheaper house") nearly repeated 08's ("a cheaper house"). | 03: "You want more house for less." |
| CONTENT-IDEAS had a stray "." line after every Snapback (21 places), and its reserve list still included 10. | Removed; 10 marked as the Dec 27 fallback. |
| Not changed (low risk, noted): 04 "the SELLER pays" (the statutory obligation; the contract can differ); 02 implies Jersey costs more than Bucks without a Bucks figure (it makes no direct claim); 20 is literally true, but the sources don't say a condo resale triggers a CCO. | Confirm 20 with Mount Laurel before filming (already in "Before filming"). |

## 4. Hook scores

Before fixes: the recorded block (CONTENT-IDEAS) and the 21 "One line" hooks pulled from ONSCREEN-HOOKS were each run through `python3 -I ~/.claude/skills/ig-reel/hookscore.py` (exit 0). All 21 texts were identical across the files, and every recorded score, word count, verdict and weakest check matched, including the "Was" scores.

After the fixes above, the input block was re-run (`python3 -I ~/.claude/skills/ig-reel/hookscore.py /tmp/V-fix/final.txt`, exit 0), and the scores, the plan-slot table, the CONTENT-IDEAS table and the range were updated. A script confirmed that the block is byte-identical in both files and matches every "One line".

| Idea | Before | After |
|---|---|---|
| 03 | 44.6 WEAK | 43.3 WEAK |
| 07 | 58.5 OK | 54.4 OK |
| 08 (Dec 15) | 54.4 OK | 41.8 WEAK |
| 14 | 48.6 WEAK | 42.9 WEAK |
| 15 | 31.2 WEAK | 36.9 WEAK |
| 19 | 58.5 OK | 54.4 OK |
| 20 (Dec 16) | 48.6 WEAK | 58.5 OK |

New range: 36.9–76.6; 02 is still top at 76.6. 08 lost score to become true. A higher-scoring candidate, "All 3 of my counties cost MORE." (54.4), was not used because "cost" loosely stands in for median sale price.

## Left for Steven

- Hooks are readable by about 4.5s, not 3s. Meeting 3s means about 13 words per hook, which would cut sentences he wants kept whole. His call.
- Render one 1080×1920 test frame with the longest lines (01, 15, 16) before the first shoot to confirm the font sizes.
- Still unverifiable from the repo: the NJDEP septic and well pages (13, 14), Bucks property-tax levels (02's implication), and whether a Mount Laurel condo resale triggers a CCO (20).
