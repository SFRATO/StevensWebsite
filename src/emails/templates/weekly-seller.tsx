/**
 * Seller weekly series: 6 emails, one a week, starting 7 days after signup.
 * template_ids sellerweekly-1..6 (campaign_steps, migration 019). Track name
 * has no dash on purpose: trackOf() splits template_id on "-".
 *
 * No town or figures here: checklist leads have neither, and nothing is invented.
 */
import { weeklyTemplate, type WeeklyContent } from "../components/WeeklyLayout";

const SITE = "https://stevenfrato.com";

const SERIES: Record<string, WeeklyContent> = {
  "sellerweekly-1-worth": {
    preview: "The online estimate and the sale price are rarely the same number.",
    title: "What your home is worth vs. what it sells for",
    blocks: [
      "Most sellers start with an online estimate. It's a fine starting point, but it's a computer guessing from public records. It has never walked through your kitchen.",
      "What actually sets your price is **what buyers just paid for homes like yours, nearby, in the last few months**. Agents call those comps. Three things move the number the most:",
      { list: ["**Condition and updates** the records can't see", "**Exact location**: the same house can sell for very different prices a few streets apart", "**What's for sale right now** that a buyer will compare yours to"] },
      { callout: "Price it right from day one. Homes that sit and then drop their price usually sell for less than homes that were priced right at the start." },
      "If you want a real number, I'll pull the recent sales around you and walk you through them. It's free and there's no obligation.",
    ],
    cta: { label: "Get my home's value", href: `${SITE}/home-value/` },
  },
  "sellerweekly-2-prep": {
    preview: "Some prep pays you back. Some just costs you money.",
    title: "Prep that pays (and prep that doesn't)",
    blocks: [
      "Before you list, it's tempting to start a big project. Usually you shouldn't. Buyers pay for **clean, bright and cared-for**, not for a remodel done to someone else's taste.",
      "Worth it almost every time:",
      { list: ["**Declutter and depersonalize.** Fewer things make rooms look bigger in photos.", "**Fresh neutral paint** where walls are scuffed or bold.", "**Fix the small stuff**: dripping faucets, sticky doors, burnt-out bulbs, loose handles.", "**Curb appeal**: mow, edge, mulch, clean the front door."] },
      "Usually not worth it: full kitchen or bath remodels, new flooring everywhere, or anything you're doing just because you think buyers will want it.",
      { callout: "Not sure what's worth fixing in your home? Send me a few photos and I'll tell you honestly what I'd skip." },
    ],
  },
  "sellerweekly-3-timeline": {
    preview: "From listing to closing in New Jersey, step by step.",
    title: "The NJ selling timeline, step by step",
    blocks: [
      "Selling in New Jersey has a few steps that surprise people. Here's the usual order once you accept an offer:",
      { list: ["**Attorney review**: 3 business days where either side's attorney can change or cancel the contract.", "**Home inspection**: the buyer's inspector goes through the house, and repairs or credits may get negotiated.", "**Appraisal**: the buyer's lender checks that the price is supported.", "**Mortgage commitment**: the buyer's loan gets final approval.", "**Town certifications**: NJ requires a smoke alarm, carbon monoxide alarm and fire extinguisher certificate before closing. Some towns require more.", "**Final walkthrough and closing.**"] },
      "From accepted offer to closing, that's usually somewhere around 30 to 60 days. Most delays come from the steps above, which is why it pays to plan for them before you list.",
    ],
    ps: "Start your town's certification request early. In some towns the inspection books up weeks out.",
  },
  "sellerweekly-4-net": {
    preview: "The sale price isn't what lands in your account. Here's the difference.",
    title: "What you'll actually walk away with",
    blocks: [
      "The number that matters isn't the sale price. It's your **net**: what's left after everything is paid off at closing.",
      "The usual costs for a NJ seller:",
      { list: ["**Your mortgage payoff** (and any home equity line)", "**Real estate commission**, as set out in your listing agreement", "**NJ realty transfer fee**, a state fee the seller pays at closing", "**Your attorney's fee**", "**Town certification and any repairs or credits** agreed after inspection", "**Prorated property taxes and utilities**"] },
      { callout: "I'll build you a net sheet for your home: a line-by-line estimate of what you'd walk away with at a few different prices. Just reply to this email." },
    ],
  },
  "sellerweekly-5-agent": {
    preview: "Five questions that separate a good listing agent from a sign in the yard.",
    title: "How to pick the right listing agent",
    blocks: [
      "Whoever you hire, interview more than one agent. These questions show you a lot quickly:",
      { list: ["**\"Show me the sales you used to price my home.\"** A good agent brings comps, not just a number.", "**\"What will my home net after costs?\"** You should get a real estimate, not a shrug.", "**\"What's your marketing plan, beyond the MLS?\"** Photos, video, social, open houses.", "**\"How often will I hear from you?\"** Get a real answer, like weekly updates and feedback after showings.", "**\"What happens if it doesn't sell in the first few weeks?\"**"] },
      "Be careful with the agent who gives you the highest price. A price that's too high is how homes end up sitting on the market.",
    ],
    ps: "I'm happy to answer all five for your home, even if you're just comparing agents.",
  },
  "sellerweekly-6-call": {
    preview: "15 minutes, no pressure, and you leave with a plan.",
    title: "Want a plan for your home?",
    blocks: [
      "Over the last few weeks I've covered pricing, prep, the NJ timeline, your net and choosing an agent. The next step is making it specific to **your** home.",
      "On a quick 15-minute call we can cover:",
      { list: ["What your home could realistically sell for right now", "What, if anything, is worth fixing first", "A rough timeline that works with your next move"] },
      "No pressure and no obligation. Whether you're selling next month or next year, you'll leave with a clear plan.",
    ],
    cta: { label: "Book a 15-minute call", href: `${SITE}/contact/` },
    ps: "Rather text? Send me a message at the number below. I usually reply the same day.",
  },
};

export const SELLER_WEEKLY = Object.fromEntries(Object.entries(SERIES).map(([id, c]) => [id, weeklyTemplate(c)]));
export const SELLER_WEEKLY_SUBJECTS: Record<string, string> = Object.fromEntries(
  Object.entries(SERIES).map(([id, c]) => [id, c.title]),
);
