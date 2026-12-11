# Shared brief: mover Reels

Steven Frato, NJ real estate agent (Burlington, Mercer, Camden). Never call him an analyst. His words:
"create Instagram content that will have B-roll footage with an on-screen text hook that leads the
viewer to the caption which then lays out five points that address the pain point or question ... for
the strong pain points for each section and the top three questions ... use strong hook formats for
retention and to pique interest."

He has rejected, in order: all-caps slogans; chopped fragments ("Want lower taxes? / Count more than the
train."); flat hooks ("You want lower costs."); tax-memo captions; hedging; a 22-page PDF of mockups.
Boring is the failure mode here. So is untrue.

## Read first
- `~/.claude/skills/ig-reel/SKILL.md` and `hooks.json` (run its tools; on-screen rules apply, spoken-script rules don't: there is NO voiceover)
- `~/.claude/instagram/voice.md`, and in `~/.claude/projects/-Users-stevie-Documents-GitHub-Steven-Website/memory/`: `instagram-reel-format.md`, `steven-caption-voice.md`, `steven-voice-and-brand.md`, `script-ai-speak-qa.md`
- `../mover-origins-2026-12/MOVER-REPORT.md`, then your groups' files there and their REVIEW file. Where they disagree, the review wins.

## The Reel: 7 to 10 seconds, silent, trending audio
Three shots of B-roll. Text hook on screen. The payoff is ONLY in the caption, so the video loops while they read.

### On-screen hook: three beats, three cards
1. **Context.** Up at frame 1, alone, biggest. The viewer knows "that's me" in under a second: where they're from or what's happening to them. 7 words max.
2. **Lean.** Their own frustration, hope or plan, how they'd say it to a friend. 8 words max.
3. **Snapback.** Turns on the lean and leaves a question only the caption answers. 8 words max, ends with 👇.

Total 18 words or fewer. Sentence case, at most one word in CAPS. Natural speech.

**What makes it work**
- Open a loop. After card 3 the viewer must NEED one specific thing that's in the caption. If card 3 gives the answer away, it fails. If it's vague ("it's complicated"), it fails.
- Specific beats general: a town, a dollar figure, a number, a named tax.
- True, literally, for the person in card 1.
- Use a real formula from hooks.json, and vary them. Nobody should see the same shape twice in a row.
- Banned: "nobody tells you", "what they don't want you to know", "here's the truth", "you won't believe", "It's not X, it's Y", "let's talk about", fake urgency.

**The bar.** Match or beat these; use one if it's yours, improved if you can:
- Camden County taxes driving you nuts? / Burlington might fix that. / Just not in every town 👇
- Leaving Philly to dodge the wage tax? / Keep your job there and you still pay it. / But a different tax disappears 👇
- The train to New York takes an hour. / So your commute is an hour, right? / Add it up 👇
- Moving from Edison to Robbinsville? / You'd think it's cheaper down here. / We checked 👇
- Coming home to New Jersey? / Burlington houses were $240,000 when you left in 2019. / Sit down before you read this 👇
Weak, don't: "Moving to Mercer? / You want cheaper housing. / Your workday can get longer."

**Method per Reel:** write three hooks from three different formulas. Score each as one line with
`python3 -I ~/.claude/skills/ig-reel/hookscore.py --hook "..."`. Then pick with your own judgment: would a
tired person on a couch stop and tap "more"? Prefer 60+; never ship under 50 without saying why.

### B-roll
Three shots Steven can film alone on a phone this week, matched to the cards. Shot 1 has movement in the first
frame. No client listings, no paperwork props, no stock. Driving shots from the passenger seat. Vary them:
no two Reels in your set open on the same shot.

### Caption: his voice, five points
- Starts straight at 1️⃣. No intro. Five keycap points, 1 to 3 short sentences each, about 30 words max.
- **Point 1 pays off the hook.** Its first 8 words show before "more", so make them pull.
- Each point teaches one thing they can use. At least three carry a specific fact: a number, a place, a rule. No point may be "do your research", "call a lender", "it depends" on its own.
- Point 5 is the one they'd screenshot or send to somebody.
- Blunt and funny, first person, the way his viral caption reads. Jokes about the house, the process, the bill, New Jersey. Never about people or places. At most one stock phrase of his per caption (Sorry. / Trust me. / I don't care how...). One CAPS word per point at most.
- Last line exactly: `Comment "BUY" for my first time home buyer checklist!` or `Comment "SELL" for my seller's checklist!`
- No hashtags, no brokerage line. The only personal story he's told is the fence ($20k, tree branch, 2 months after moving in). Never invent another.

### Facts
Only facts that survived review, or that you open at an official source now. Give the period when it matters.
Houses here sell for about the asking price: never say over asking. Typical-house prices are houses only
(Jan to Oct 2026): Mercer $514,000, Burlington $448,000, Camden $400,000; don't mix in the all-homes figures.
Leave mortgage rates out of captions (they change weekly). Tax savings math: say "have your tax person check".
He's licensed in New Jersey only: never imply he'll sell a Pennsylvania or New York house.
Fair Housing: nothing about schools, safety, kids or families as a selling point, who lives somewhere, or which
area is better. Towns only by tax rate, price, drive or train. Don't run down where people are leaving.

## Template, exactly (a script reads it)
````
## L1 | South Jersey locals | Pain point | BUY
Answers: <the pain point or question, from the report>
Idea: <one line: the surprising thing this Reel is about>

### On screen
- 0.0s | Context | <text>
- 1.5s | Lean | <text>
- 3.2s | Snapback | <text> 👇

### B-roll
1. <shot for card 1>
2. <shot for card 2>
3. <shot for card 3, held to the end>

### Caption
```text
1️⃣ ...

2️⃣ ...

3️⃣ ...

4️⃣ ...

5️⃣ ...

Comment "BUY" for my first time home buyer checklist!
```

### Sources
1. <fact> | <link> | <date>

### Hook notes
Formula #<n> <name>, score <n>. Also tried: "<hook>" (<score>); "<hook>" (<score>).
````

## Before you claim
Run one fresh subagent with the verbatim 7-rule prompt in `script-ai-speak-qa.md` (tone: blunt, funny,
conversational; facts exact) over all hooks and captions. Fix, then reread every hook out loud. Commit your
one file on your assigned branch. No posting, spending or logging in anywhere. Use at most three subagents.

## The 26 Reels
**South Jersey locals.** L1 Pain: Camden County owners fed up with the tax bill (check these five things before you move for taxes). L2 Q: Will I really pay less tax in Burlington? (town by town). L3 Q: Do I sell first or buy first? SELL. L4 Q: Can I keep my low rate? SELL.
**Philadelphia.** P1 Pain: outgrew the rowhouse, want a yard. P2 Q: How much more is the property tax? P3 Q: Do I still pay the city wage tax? P4 Q: Do I have to sell my Philly house first?
**North Jersey.** N1 Pain: priced out, tired of losing houses. N2 Q: How much cheaper is it, really? N3 Q: Will my property taxes go down? N4 Q: Is it really that different down there?
**New York.** Y1 Pain: scared of the commute (how people with 2 or 3 office days make it work). Y2 Q: How long is the train, door to door? Y3 Q: Do I still pay New York tax? Y4 Q: Do I need a car?
**Central Jersey** (no strong pain point survived). C1 Q: How much more house do I get? C2 Q: Is Edison to Robbinsville a good idea? C3 Q: Will my property taxes go down?
**PA suburbs** (no strong pain point survived). B1 Q: How bad are the property taxes? B2 Q: Why are prices so low, what's the catch? B3 Q: I work in Philly, does Jersey cost me more?
**Out of state and military.** O1 Pain: military priced out of rentals near the base. O2 Q: How much have prices gone up since I left? O3 Q: What does $350,000 buy now? O4 Q: Can we buy from far away?

All BUY unless marked. Several cover taxes or prices: use that group's own towns, numbers and worry so no two feel alike.
