/**
 * Weekly newsletter issues, sent after a lead finishes the 6-week series.
 * template_ids newsletter-<n>-<slug>; each issue is one campaign_steps row of
 * the 'newsletter' campaign (migration 019) and goes out ONCE, on the Tuesday
 * netlify/functions/schedule-newsletter.ts picks it.
 *
 * Adding an issue: add it here, register nothing else (NEWSLETTER is spread
 * into DRIP_TEMPLATES), then insert its campaign_steps row with the next
 * step_number. Steven is emailed when 2 or fewer unsent issues remain.
 *
 * Snapshot issues show the county figures bundled at deploy time
 * (data/processed/counties.json, the same file the site is built from). A row
 * with a missing figure leaves that cell out; nothing is invented.
 */
import * as React from "react";
import { Section, Text } from "@react-email/components";
import counties from "../../../data/processed/counties.json";
import { WeeklyLayout, type WeeklyContent, type WeeklyProps } from "../components/WeeklyLayout";

const SITE = "https://stevenfrato.com";

interface County {
  region: string;
  period_end?: string;
  median_sale_price: number | null;
  median_sale_price_yoy: number | null;
  median_dom: number | null;
  inventory: number | null;
}

const money = (v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);
const pct = (v: number) => `${v >= 0 ? "up" : "down"} ${Math.abs(v).toFixed(1)}% from a year ago`;

const MarketSnapshot: React.FC = () => {
  const rows = (counties as County[]).filter((c) => c.median_sale_price != null || c.median_dom != null || c.inventory != null);
  if (!rows.length) return null;
  const period = rows[0].period_end
    ? new Date(`${rows[0].period_end}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
    : undefined;
  return (
    <Section style={box}>
      <Text style={boxHead}>Market snapshot{period ? `: ${period}` : ""}</Text>
      {rows.map((c) => (
        <Section key={c.region} style={row}>
          <Text style={county}>{c.region}</Text>
          {c.median_sale_price != null && (
            <Text style={fig}>
              Median sale price: <strong>{money(c.median_sale_price)}</strong>
              {c.median_sale_price_yoy != null ? `, ${pct(c.median_sale_price_yoy)}` : ""}
            </Text>
          )}
          {c.median_dom != null && <Text style={fig}>Typical time to sell: <strong>{Math.round(c.median_dom)} days</strong></Text>}
          {c.inventory != null && <Text style={fig}>Homes for sale: <strong>{c.inventory.toLocaleString("en-US")}</strong></Text>}
        </Section>
      ))}
      <Text style={source}>Source: Redfin Data Center, monthly county figures.</Text>
    </Section>
  );
};

interface Issue {
  content: WeeklyContent;
  snapshot?: boolean;
}

const ISSUES: Record<string, Issue> = {
  "newsletter-1-snapshot": {
    snapshot: true,
    content: {
      preview: "Prices, time on market and inventory in Burlington, Mercer and Camden.",
      title: "Your NJ market check-in",
      blocks: [
        "Here's the latest from the three counties I work in, in plain numbers. **Median sale price** is the middle sale. **Time to sell** is how long a typical home took to go under contract.",
      ],
      cta: { label: "See your town's numbers", href: `${SITE}/market/` },
    },
  },
  "newsletter-2-renovate": {
    content: {
      preview: "Renovate first or sell as-is? It depends on one question.",
      title: "Renovate before selling, or sell as-is?",
      blocks: [
        "I get this question a lot. The honest answer: **most big renovations right before a sale don't pay for themselves.** You pay full price for the work and buyers only pay for part of it.",
        "Selling as-is makes sense when:",
        { list: ["The fixes are big (roof, foundation, systems) and you'd rather price them in", "You need to move on a schedule", "Your buyer pool is investors or people who want to make it their own"] },
        "Fixing first makes sense when the repairs are **small and visible**: paint, fixtures, a few things a buyer's inspector would flag.",
        { callout: "Reply with what you're weighing and I'll tell you what I'd do with your house." },
      ],
    },
  },
  "newsletter-3-snapshot": {
    snapshot: true,
    content: {
      preview: "The latest county numbers, and what to read into them.",
      title: "Market numbers, and how to read them",
      blocks: [
        "The county numbers below are useful, but don't read too much into one month. Look at the **direction over a few months** and at your own town, because the county average blends very different neighborhoods together.",
      ],
      cta: { label: "Look up your town", href: `${SITE}/market/` },
    },
  },
  "newsletter-4-taxes": {
    content: {
      preview: "If your assessment looks high, you can challenge it.",
      title: "Think your property taxes are too high?",
      blocks: [
        "Property taxes in New Jersey are based on your home's **assessed value**. If the assessment is higher than what your home would actually sell for, you can file a **tax appeal** with your county tax board.",
        "What to know:",
        { list: ["The deadline is **usually April 1** each year (May 1 in towns that just had a revaluation).", "Your best evidence is **recent sales of similar homes** nearby.", "The assessment is compared to market value using your town's ratio, so a high-looking number isn't always too high."] },
        "I can pull the recent sales near you for free, so you can see whether an appeal is worth it.",
      ],
      ps: "Check the exact rules and deadline with your county tax board, since they set them.",
    },
  },
  "newsletter-5-snapshot": {
    snapshot: true,
    content: {
      preview: "What the latest numbers mean if you're buying or selling.",
      title: "This month's numbers in Burlington, Mercer and Camden",
      blocks: [
        "Quick read on what these mean for you:",
        { list: ["**Selling?** Time to sell tells you how long to plan for. Price your home off recent sales, not last year's.", "**Buying?** More homes for sale means more choice and more room to negotiate. Fewer means be ready to move quickly."] },
      ],
      cta: { label: "Get my home's value", href: `${SITE}/home-value/` },
    },
  },
  "newsletter-6-rent-vs-buy": {
    content: {
      preview: "The honest math on renting vs. buying.",
      title: "Rent vs. buy: the honest math",
      blocks: [
        "\"Renting is throwing money away\" isn't quite true, and neither is \"buying always wins.\" The honest version is simpler:",
        { list: ["**Buying usually wins the longer you stay.** Closing costs on the way in and selling costs on the way out take a few years to earn back.", "**Compare full monthly costs**: mortgage, taxes, insurance and upkeep against rent plus renter's insurance.", "**Part of each mortgage payment is savings**, because it pays down what you owe."] },
        "If you're planning to stay put for several years, buying is often worth a serious look. If you might move soon, renting can be the smarter call.",
      ],
      cta: { label: "Talk it through with me", href: `${SITE}/contact/` },
    },
  },
  "newsletter-7-snapshot": {
    snapshot: true,
    content: {
      preview: "Fresh county figures for Burlington, Mercer and Camden.",
      title: "Where the market is now",
      blocks: [
        "Here's the latest. If you want the numbers for your town or ZIP code, they're all on my site and updated twice a month.",
      ],
      cta: { label: "Browse town reports", href: `${SITE}/market/` },
    },
  },
  "newsletter-8-next-year": {
    content: {
      preview: "Thinking about moving in the next year? Start here.",
      title: "Moving in the next year? Start now",
      blocks: [
        "The people with the smoothest moves usually started planning 6 to 12 months out. Not to rush, just to avoid surprises.",
        { list: ["**Selling?** Get a value estimate now so you know your numbers, and start on small repairs early.", "**Buying?** Talk to a lender now. Fixing credit or saving more takes time.", "**Both?** Decide whether you'll sell first, buy first or line them up together. That changes everything else."] },
        "If any of that is you, a 15-minute call is the easiest place to start.",
      ],
      cta: { label: "Book a 15-minute call", href: `${SITE}/contact/` },
    },
  },
};

const issueTemplate = ({ content, snapshot }: Issue) => {
  const T = ((props: WeeklyProps) => (
    <WeeklyLayout {...props} content={content}>
      {snapshot && <MarketSnapshot />}
    </WeeklyLayout>
  )) as React.FC<WeeklyProps> & { PreviewProps: WeeklyProps };
  T.PreviewProps = { name: "Pat Lee", unsubscribeUrl: "https://stevenfrato.com/.netlify/functions/unsubscribe?token=preview" };
  return T;
};

export const NEWSLETTER = Object.fromEntries(Object.entries(ISSUES).map(([id, i]) => [id, issueTemplate(i)]));
export const NEWSLETTER_SUBJECTS: Record<string, string> = Object.fromEntries(
  Object.entries(ISSUES).map(([id, i]) => [id, i.content.title]),
);

const box: React.CSSProperties = { border: "1px solid #D5DBE5", padding: "16px 18px", margin: "6px 0 18px" };
const boxHead: React.CSSProperties = { fontSize: "13px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "#1F5FD6", margin: "0 0 10px" };
const row: React.CSSProperties = { borderTop: "1px solid #E6EAF0", padding: "10px 0 4px" };
const county: React.CSSProperties = { fontSize: "16px", fontWeight: 700, color: "#0B1F3A", margin: "0 0 4px" };
const fig: React.CSSProperties = { fontSize: "15px", lineHeight: "1.5", color: "#1F2937", margin: "0 0 2px" };
const source: React.CSSProperties = { fontSize: "12px", color: "#5B6676", margin: "10px 0 0" };
