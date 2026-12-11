# REVIEW-X3: adversarial review of reels-3.md (Central Jersey, PA suburbs, out of state)

December 11, 2026. I didn't write `reels-3.md`. I started by assuming it would flop. All fixes are made
in place in that file, and the template is unchanged (the W3 template check still passes).

## How it was attacked

Three subagents ran separately. None of them saw the others' findings.

1. **Scroller.** It saw only the three on-screen cards for each Reel, pasted in without the file. It
   decided stop or scroll, guessed what the caption says, and scored curiosity from 1 to 10. Every Reel
   under 7 got three new from-scratch options. The same scroller re-judged those options once.
2. **Steven's ear.** It saw only the captions with their hooks, checked against `voice.md` and the
   7-rule AI-speak prompt. Each point was marked keep or rewrite, with a reason.
3. **Fact and Fair Housing checker.** It reopened the sources and recomputed the math. It also checked
   whether each hook is literally true for the person in card 1, and swept for steering, schools,
   safety, invented stories, and any hint that Steven sells outside New Jersey.

After that, I rescored every rewritten hook with `hookscore.py`. A fourth, fresh subagent then ran
the verbatim 7-rule AI-speak prompt over all hooks and captions. It flagged one line (O1 #1, "X, not Y"),
which I fixed.

## Verdicts

| Reel | Scroller before → after | hookscore after | Ear (as received) | Verdict |
|---|---|---|---|---|
| C1 Somerset townhouse vs Exit 7 | 4 → **7** | 58 | 7 | **Post it** |
| C2 Edison to Robbinsville | 6 → **7** | 48.6 | 5 | **Post it** |
| C3 Middlesex to Mercer, six dollars | 5 → 5 | 40.6 | 8 | **Cut as a Reel** (caption kept, see below) |
| B1 The uncle | 6 → **7** | 57.2 | 8 | **Post it** |
| B2 $120,000 cheaper | 4 → **7** | 57.4 | 8 | **Post with a check** |
| B3 Bucks, Philly job | 7 (kept) | 56 | 6 | **Post with a check** |
| O1 McGuire orders | 5 → **7** | 73 | 5 | **Post with a check** |
| O2 Moving back | 3 → 6 | 46.6 | 7 | **Post with a check**, last in the set |
| O3 $350,000, ten towns | 8 → 8 | 58 | 6 | **Post it** |
| O4 Buying over FaceTime | 7 (kept) | 54 | 8 | **Post it** |

**Shoot first** (the scroller's order): O3, O4, B3, then the four that are now 7s.

The ear's scores are for the captions as they arrived. I didn't send the edited captions back to it,
because the brief asks for one re-judge and that one belongs to the scroller.

**Hooks under 50.** Three ship under 50, and here is why:
- **C2 (48.6):** hookscore never counts a proper noun as the payload, and here the town is the payload.
  The scroller tapped on it.
- **O2 (46.6):** the scroller rated it best of three, at 6.
- **C3 (40.6):** it's cut anyway.

## Per Reel

### C1: post it (4 → 7)
- **Fact, must fix.** The Middlesex townhouse-condo figure ($462,500) is broken. NJ REALTORS counts 188
  townhouse-condo sales this year against 882 last year (-78.7%), while house sales rose 16%, which looks
  like the category was refiled. I confirmed this in the October 2026 report. The hook and caption now
  use Somerset County instead: townhouse-condo median $460,000 on 765 sales, stable. The typical
  Burlington County house is still cheaper, at $448,000.
- **Hook.** Old: "The typical Middlesex townhouse is $462,500. / You'll still hear your neighbor sneeze.
  / Take that money to Exit 7 👇". The scroller said it read as a salesman's order and the loop was
  dead. New: "Townhouse shopping in Somerset? / $460,000 and we share a wall? / Whole houses cost less
  at this exit 👇". The scroller asked for "Somerset" in card 1 so the number stays honest.
- **Caption.**
  - Point 1 opens "Exit 7 is Burlington County" and says "townhouse or condo".
  - Point 3 now uses Somerset's tax bill ($12,004).
  - Point 5 is stacked into three lines.
  - The sneeze and "(They already heard you reading it.)" are kept.

### C2: post it (6 → 7)
- **Hook.** "You're off by one town" confused the scroller: off in price, distance or direction? New:
  "Moving from Edison to Robbinsville? / You'd pocket the difference, right? / Nope. The town next door
  saves you $226,000 👇". The $226,000 is Edison's average ($640,332) minus Hamilton's ($413,512). Point 1
  now says it's measured from Edison.
- **Point 5 was a 12-price paragraph.** It's now the seven Mercer towns that average less than Edison,
  one per line, ending "Princeton's $1.54 million, so I stopped typing." The cutoff (under Edison) is
  objective and applies to every town, so it isn't a picked list.
- **Other caption changes.**
  - Point 2, a tax memo, now ends "The gap is a used car every year. (A bad one.)"
  - Point 4's podcast joke repeated C1's, so it's now "You're going to know the conductor's birthday."
- **Facts.** All 12 Mercer averages, the tax bills, ZIP 08691 and the 20 to 30 minute train gap are
  confirmed. Point 5 now names the period (July 2025 to June 2026 usable sales).

### C3: cut as a Reel (5 → 5)
- **Hook.** None of the three rewrites reached 7. In the scroller's words, every version "gives away
  that the answer is barely anything." The file carries the best of them, at 5: "Moving to Mercer for
  the taxes? / The Middlesex bill is killing us. / You'd save one sandwich. Guess which 👇"
- **Caption.** "Six dollars" plus the Taylor ham aside is kept word for word. The ear called it the best
  opener in the set. Points 3 and 4 were de-memo'd, and point 3 now says "works out to" because 2.43% and
  1.75% are effective rates (the posted rates are 3.708 and 1.678; the claim holds either way). Point 5 is
  stacked.
- **What I'd do.** Don't post this as its own Reel. If Steven wants the six-dollar joke, it's the
  ready-made point 1 for any Middlesex tax Reel whose hook promises a bigger number (Burlington's $147 or
  Camden's $183 a month). That needs a new hook and a new scroller pass.

### B1: post it (6 → 7)
- **Hook.** "Show him this number" was too vague ("a number of what?"). New: "Leaving Bucks for Jersey? /
  Uncle swears it's $1,000 a month more. / Make him guess again 👇". The $1,000 is the uncle's guess. The
  real gap is $180, so the dare is safe.
- **Fact, must fix.** ANCHOR goes to the home you owned on October 1 of the benefit year, and the 2025
  benefit started paying September 15, 2026. A newcomer doesn't get it right away. Point 2 now says "Own
  the house by October 1, apply, then wait about a year."
- **Caption.**
  - Point 1 is trimmed to the joke ("he made it sound like a kidney").
  - Point 3 says "works out to".
  - Point 5 is stacked one county per line. The ear called it the most sendable list in the set.

### B2: post with a check (4 → 7)
- **The Lead's question.** "It comes in the mail" is the best hook, so does point 1 pay it off fast
  enough? Point 1 paid it off in five words. The problem is that the card answers its own riddle. The
  scroller guessed "the tax bill" exactly and scrolled (4). Two "mail" variants scored 6 and 4. The
  number in card 1 is the strongest thing here, so the new hook puts the loop on it: "Burlington
  County's $120,000 cheaper than Bucks. / Sure, until the taxes eat it. / That'd take how many years?
  👇" (7).
- **Point 1** now opens "55 YEARS." That's $120,000 ÷ ($180 × 12) = 55.6 on taxes, and 43 with one car's
  insurance added.
- **Point 2** carries the honesty line: October's typical sale, condos included, and $50 a month per car
  more than in Pennsylvania.
- **Point 4 retirement.** It's now "Pennsylvania usually won't tax..." and "especially if you're under 62
  or make over $100,000". New Jersey's exclusion is full up to $100,000 and partial to $150,000.
- **Point 5** drops its "Send this to" opener, one of five in the set. "We charge you to leave" stands
  alone.
- **Check before posting:**
  - The Experian insurance figures (November 2026) and the "usually split" part of Pennsylvania's
    transfer tax weren't reopened. Pennsylvania's own page only says both sides are liable.
  - The B-roll mailbox shot still works for the tax bill.

### B3: post with a check (7, hook kept)
- **The Lead's question, for a Bucks resident keeping a Philly job:**

  | Household (all pay earned in the city) | Income tax saved | Net after the $2,157 property tax gap |
  |---|---|---|
  | Couple, $100,000 | $3,070 | +$913 |
  | Couple, $150,000 | $4,340 | +$2,184 |
  | Single, $60,000 | $1,842 | -$315 |
  | Single, $100,000 | $2,315 | +$158 |

  - Pennsylvania's 3.07% stops: New Jersey residents' Pennsylvania wages are exempt under the reciprocal
    agreement, and REV-419 tells payroll.
  - The Philadelphia nonresident wage tax (3.425% since July 1, 2026) stays, and New Jersey credits it
    up to the New Jersey tax on that income. At $100,000 joint, that wipes out the New Jersey tax.
  - The Bucks local earned income tax is already offset by the Philly wage tax under the Sterling Act /
    Act 32 credit, so a Bucks commuter pays no residual EIT and has nothing to lose there. This rests on
    secondary sources.
  - Payroll taxes follow the work state.
  - I recomputed the New Jersey tax for the $100,000 couple by hand ($2,640 before credit, $0 after) and
    for the $100,000 single ($755 owed after credit). Both match.
- **Is "$800 ahead" safe to say?** No. It holds only for a $100,000 couple with every dollar earned in
  the city, and a single person at $60,000 comes out behind. The old point 5 also double-counted: 133
  trips × $6 already is the $800, before car insurance. New point 5: "Income tax: down about $3,000.
  Property tax, Bucks to Burlington: up about $2,200. Close to a tie, and the bridge eats the rest. Earn
  less and Jersey can cost you more." Point 2 now says "all of it in the city".
- **Point 4.** A Burlington County commuter is likelier to cross the Tacony-Palmyra, which is $3 with
  E-ZPass, charged Pennsylvania-bound only (bcbridges.org, read today). Point 4 now names it next to the
  $6 DRPA bridges and keeps "a cover charge to go to work". The PATCO line went: Collingswood and
  Haddonfield are Camden County stops, and this Reel is Bucks to Burlington. The B-roll opening on a PATCO
  train is now the Tacony-Palmyra toll lanes.
- **Check before posting:**
  - DRPA voted on its 2027 budget on December 9, and I didn't find whether tolls changed.
  - "Have your tax person check" stays in point 2.

### O1: post with a check (5 → 7)
- **The Lead's question.** Is "You're searching for the wrong thing" true for a family that needs a
  house? Not as written. The worse problem was card 2. "The rent's already over your BAH" is false for
  many families: an E-5 with dependents gets $2,823 in 2026, and HUD's FY2027 fair market rents for the
  area are $1,860 for two bedrooms and $2,216 for three.
- **New hook:** "Orders to McGuire? / Can't find a house to rent? / Add four letters to your search 👇".
  It rests on the base guide's own words: single-family rentals are "limited and difficult to find at
  reasonable rates". Point 1 pays it off: "T-O-W-N. Stick it in front of 'houses' and search again."
- **For the family that does need a house,** point 3 now opens "Need a whole house? Apply for base
  housing the minute you get orders."
- **The fence aside** now explains itself ("A tree branch took out mine. RIP 20k."), so viewers who've
  never heard the story get it. It's Steven's own story, not an invented one.
- **Point 5**, the worst wall in the set (17 towns in one paragraph), is now stacked by drive time:
  seven short lines.
- **Check before posting.** The 2027 BAH rates post in mid-December, so recheck $2,823 and the
  "about $7,000" in point 2. The BAH site didn't load, and the rate rests on REVIEW-A4 plus matching
  secondary sites.

### O2: post with a check, last in the set (3 → 6)
- **Hook.** "Sit down for this one" fits any video ever made (3). Per the Lead, I kept the carpet energy
  and moved it on screen: "Coming home to Burlington County? / Houses were $240,000 back in 2019. / Same
  carpet now. Guess the price 👇" (6). The scroller says bad news for someone who wants to come home
  tops out around 6. Point 1's "half of them still have the same carpet" is kept as the callback.
- **Caption.**
  - Point 2 lost "got the memo too", which the ear said he'd never say.
  - Point 3 adds the income limit for the $10,000 ($134,600 for one or two people in Burlington, per
    the checker).
  - Point 4's "past water" is fixed.
  - Point 5 now goes to "whoever's moving back with you", because the person asking when you're coming
    home already lives here. "(Some things are sacred.)" is replaced by "stay in the car at the gas
    station".
- **Check before posting.** The flood form's March 20, 2024 start was confirmed only through search
  results, and the bag-ban page showed no readable text.

### O3: post it (8 → 8)
- **The Lead's questions.** The 25-sale cutoff wasn't right. It kept Beverly at exactly 25 and dropped
  Florence at 24, which looks picked, and dropping a qualifying town is the real steering risk in a
  price list. The cutoff is now 10 sales, the site's own thin-data line, and Florence ($271,628) joins.
  - "Ten Burlington County towns disagree" scored the same 8.
  - Fieldsboro (6 sales) is still out, and the Sources say why.
- **Price only.**
  - The towns stay alphabetical.
  - Old point 5 listed all nine tax bills sorted low to high, which reads as a ranking. It's now one line
    for the whole group: "The average 2025 tax bill is under $7,200 in all ten. The county average is
    $8,197."
  - The B-roll welcome sign is now Beverly's (first alphabetically), so no town is singled out.
- **Period named.** "July 2025 to June 2026" (the state table's usable sales). Mount Holly averages
  about $358,000 since July, so the period matters.
- **Point 2** now ends on a joke ("check the couch cushions") instead of a third price.

### O4: post it (7, hook kept)
- **Fact, should fix.** Attorney review runs three business days from when both sides have the signed
  contract, and the seller's lawyer can cancel too. Point 1 now says both.
- **Payoff.** The hook promises a basement smell the caption never paid off. Point 2 now pays it off:
  "I don't care how good it looked on FaceTime, fly in for the inspection and smell the basement
  yourself." That's his one stock phrase in this caption.
- **Point 4** now ends "Wear pants anyway."

## Across the set
- **Fair Housing.** Nothing on schools, safety, kids or who lives where, and no better-area language. No
  over-asking claims, no "analyst", and nothing suggesting he sells outside New Jersey. The only steering
  risk was O3's cutoff, which is fixed. The only personal story is the fence.
- **Number walls.** Every point 5 that was a paragraph of numbers is now either stacked one per line
  (C1, C2, C3, B1, O1) or cut to one line (O3).
- **"Send this to" openers.** There were five. B2's is gone, and C1, B1, B3 and O2 keep theirs.
- **Kept on purpose, per the Lead:**
  - C3's six dollars.
  - The carpet line.
  - Jokes about merging, tolls and gas pumps.
- **New jokes in the same vein:** "used car every year (A bad one.)", "conductor's birthday",
  "couch cushions", "Wear pants anyway", "so I stopped typing".

## Not verified here
- The official BAH table (site down).
- DRPA's 2027 tolls.
- The bag-ban page.
- The flood form's start date (search results only).
- Experian car insurance.
- The Pennsylvania transfer-tax "usually split".
- The Bucks EIT offset (secondary sources).
