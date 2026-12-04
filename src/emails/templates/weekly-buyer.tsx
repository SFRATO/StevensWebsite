/**
 * Buyer weekly series: 6 emails, one a week, starting 7 days after signup.
 * template_ids buyerweekly-1..6 (campaign_steps, migration 019).
 *
 * No town or figures: checklist and town-matcher leads may have neither.
 */
import { weeklyTemplate, type WeeklyContent } from "../components/WeeklyLayout";

const SITE = "https://stevenfrato.com";

const SERIES: Record<string, WeeklyContent> = {
  "buyerweekly-1-budget": {
    preview: "Your mortgage payment is only part of what a home costs.",
    title: "Your real budget is more than the mortgage",
    blocks: [
      "First-time buyers usually budget for the mortgage payment and stop there. In New Jersey, that leaves out a lot.",
      "Plan for these too:",
      { list: ["**Property taxes**: in NJ they can be as big as a chunk of the mortgage itself, and they vary a lot from town to town.", "**Homeowners insurance**, plus flood insurance in some areas", "**PMI** if you put less than 20% down", "**Closing costs** on top of your down payment", "**Maintenance**: something always breaks the first year"] },
      { callout: "Build your budget around the **full monthly cost**, not the price on the listing. Two homes at the same price can cost very different amounts each month." },
      "Reply to this email and I'll help you add them up for the towns you're looking at.",
    ],
    cta: { label: "Ask me about your budget", href: `${SITE}/contact/` },
  },
  "buyerweekly-2-preapproval": {
    preview: "Do this before you fall in love with a house.",
    title: "Get pre-approved before you shop",
    blocks: [
      "A pre-approval is a lender actually checking your income, credit and assets and saying how much they'd lend you. It isn't the same as a quick online \"pre-qualification.\"",
      "Why it matters:",
      { list: ["**You'll know your real price range** before you see a house you can't buy.", "**Sellers take your offer seriously.** Most won't consider an offer without one.", "**You'll catch credit problems early**, while there's still time to fix them."] },
      "Talk to at least two or three lenders. Rates and fees really do differ, and a local lender who knows NJ closings can make the end of the process much smoother.",
    ],
    ps: "Want names of lenders my clients have had good experiences with? Just reply and ask.",
  },
  "buyerweekly-3-timeline": {
    preview: "What happens after your offer is accepted in New Jersey.",
    title: "The NJ buying timeline, step by step",
    blocks: [
      "Getting an offer accepted feels like the finish line. It's really the start. Here's what comes next in New Jersey:",
      { list: ["**Attorney review**: 3 business days where either side's attorney can change or cancel the contract.", "**Home inspection**: your chance to find problems and ask for repairs or a credit.", "**Appraisal**: your lender confirms the home is worth the price.", "**Mortgage commitment**: your loan gets final approval.", "**Final walkthrough**: you check the home is in the condition you agreed.", "**Closing**: you sign, pay and get the keys."] },
      "Accepted offer to keys is usually somewhere around 30 to 60 days. The biggest thing you can do to keep it on track: **answer your lender fast** and don't open new credit until after closing.",
    ],
  },
  "buyerweekly-4-offers": {
    preview: "Price matters, but it isn't the only thing that wins.",
    title: "How to write an offer that wins",
    blocks: [
      "When more than one buyer wants the same house, the highest price doesn't always win. Sellers care about **which offer is most likely to actually close**.",
      "What makes an offer stronger:",
      { list: ["**A solid pre-approval** from a lender the seller's agent can call", "**A meaningful deposit**, showing you're serious", "**Flexible timing** that fits the seller's move", "**Clean terms**: fewer extra requests and contingencies", "**Speed**: being ready to see the home and write an offer quickly"] },
      { callout: "Never give up protections you can't afford to lose, like your inspection. A good agent helps you compete without taking on risk you don't understand." },
    ],
  },
  "buyerweekly-5-programs": {
    preview: "Help for first-time buyers that a lot of people never ask about.",
    title: "First-time buyer help you might qualify for",
    blocks: [
      "A lot of first-time buyers assume they need 20% down. Most don't. Depending on your situation, you may have options like:",
      { list: ["**Low down payment loans** like FHA, and conventional loans with smaller down payments", "**VA and USDA loans** for those who qualify", "**NJHMFA programs**: New Jersey's housing agency offers down payment and closing cost help for eligible buyers", "**Seller credits** negotiated toward your closing costs"] },
      "Rules and amounts change, and they depend on your income, the home and the town. Ask your lender directly: **\"Which first-time buyer programs do I qualify for?\"**",
    ],
    ps: "If your lender isn't familiar with the NJ programs, that tells you something. I can point you to ones who are.",
  },
  "buyerweekly-6-call": {
    preview: "15 minutes, no pressure, and you leave with a plan.",
    title: "Ready to make a plan?",
    blocks: [
      "Over the last few weeks we've covered your real budget, pre-approval, the NJ timeline, winning offers and first-time buyer help. The next step is making it specific to **you**.",
      "On a quick 15-minute call we can cover:",
      { list: ["What price range makes sense for you", "Which towns fit your budget and commute", "A realistic timeline from here to keys"] },
      "No pressure and no obligation. Whether you're buying this spring or next year, you'll leave knowing exactly what to do next.",
    ],
    cta: { label: "Book a 15-minute call", href: `${SITE}/contact/` },
    ps: "Rather text? Send me a message at the number below. I usually reply the same day.",
  },
};

export const BUYER_WEEKLY = Object.fromEntries(Object.entries(SERIES).map(([id, c]) => [id, weeklyTemplate(c)]));
export const BUYER_WEEKLY_SUBJECTS: Record<string, string> = Object.fromEntries(
  Object.entries(SERIES).map(([id, c]) => [id, c.title]),
);
