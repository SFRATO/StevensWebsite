/**
 * The one definition of seller's / balanced / buyer's market. Pages, tools and
 * the data update all use it, so a label can never disagree with the months of
 * supply printed beside it.
 *
 * Months of supply = how long today's homes for sale would last at the current
 * pace of sales. LOW supply means homes are scarce, which favours SELLERS.
 */

export type MarketType = 'seller' | 'balanced' | 'buyer' | 'unknown';

export const SELLER_BELOW = 4;
export const BUYER_ABOVE = 6;
/** With fewer sales than this, one or two deals can flip the label. */
export const MIN_SALES_FOR_LABEL = 10;

export function marketTypeFor(
  monthsOfSupply: number | null,
  homesSold: number | null,
): MarketType {
  if (monthsOfSupply === null || homesSold === null || homesSold < MIN_SALES_FOR_LABEL) {
    return 'unknown';
  }
  if (monthsOfSupply < SELLER_BELOW) return 'seller';
  if (monthsOfSupply > BUYER_ABOVE) return 'buyer';
  return 'balanced';
}

const LABELS: Record<MarketType, string> = {
  seller: "Seller's Market",
  balanced: 'Balanced Market',
  buyer: "Buyer's Market",
  unknown: 'Limited Data',
};

/** "Seller's Market", for badges and headings. */
export const marketLabel = (type: MarketType | null | undefined): string =>
  LABELS[type ?? 'unknown'];

/** "a seller's market", for sentences. Do not call it for unknown markets. */
export const marketPhrase = (type: Exclude<MarketType, 'unknown'>): string =>
  `a ${LABELS[type].toLowerCase()}`;

export const SUPPLY_RULE =
  `Under ${SELLER_BELOW} months of supply favors sellers, ${SELLER_BELOW} to ${BUYER_ABOVE} is balanced, ` +
  `and over ${BUYER_ABOVE} favors buyers.`;
