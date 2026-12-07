/**
 * NJ seller fees used by /nj-seller-closing-costs/ (its tables and its estimator).
 *
 * Every rate comes from the NJ Division of Taxation (realty.shtml, the official
 * fee schedules feeschedunder350.pdf / feeschedover350.pdf, the Graduated
 * Percent Fee memo of July 2, 2025, and Form GIT/REP-1). Checked December 2026.
 * `npm run test:estimator` proves the results match the page's worked examples
 * to the cent. Re-check the sources before changing any number.
 *
 * All arithmetic is in whole cents so there is no floating-point drift.
 */

export interface FeeBand {
  /** Human label for the page's tables. */
  band: string;
  /** Upper bound of the band in dollars (Infinity for the last one). */
  upTo: number;
  /** Standard rate per $500 (or part of $500), in cents. */
  stdCents: number;
  /** Reduced rate per $500, in cents (Form RTF-1). */
  reducedCents: number;
}

/** Applies to the whole price when the price is $350,000 or less. */
export const SCHEDULE_UNDER_350: FeeBand[] = [
  { band: 'First $150,000', upTo: 150_000, stdCents: 200, reducedCents: 50 },
  { band: '$150,000 to $200,000', upTo: 200_000, stdCents: 335, reducedCents: 125 },
  { band: '$200,000 to $350,000', upTo: 350_000, stdCents: 390, reducedCents: 125 },
];

/** Applies to the whole price once the price is over $350,000. */
export const SCHEDULE_OVER_350: FeeBand[] = [
  { band: 'First $150,000', upTo: 150_000, stdCents: 290, reducedCents: 140 },
  { band: '$150,000 to $200,000', upTo: 200_000, stdCents: 425, reducedCents: 215 },
  { band: '$200,000 to $550,000', upTo: 550_000, stdCents: 480, reducedCents: 215 },
  { band: '$550,000 to $850,000', upTo: 850_000, stdCents: 530, reducedCents: 265 },
  { band: '$850,000 to $1,000,000', upTo: 1_000_000, stdCents: 580, reducedCents: 315 },
  { band: 'Above $1,000,000', upTo: Infinity, stdCents: 605, reducedCents: 340 },
];

/** Graduated Percent Fee (seller pays since July 10, 2025), on the entire price. */
export const GRADUATED_PERCENT_FEE: { band: string; over: number; percent: number }[] = [
  { band: 'Over $1,000,000 up to $2,000,000', over: 1_000_000, percent: 1 },
  { band: 'Over $2,000,000 up to $2,500,000', over: 2_000_000, percent: 2 },
  { band: 'Over $2,500,000 up to $3,000,000', over: 2_500_000, percent: 2.5 },
  { band: 'Over $3,000,000 up to $3,500,000', over: 3_000_000, percent: 3 },
  { band: 'Over $3,500,000', over: 3_500_000, percent: 3.5 },
];

/** GIT/REP-1: 10.75% of the gain, but never less than 2% of the sale price. */
export const EXIT_TAX_GAIN_RATE = 10.75;
export const EXIT_TAX_FLOOR_RATE = 2;

const UNIT = 500;

/** NJ Realty Transfer Fee in cents. The fee is charged per $500 or part of $500. */
export function realtyTransferFeeCents(price: number, reduced = false): number {
  if (!Number.isFinite(price) || price <= 0) return 0;
  const units = Math.ceil(price / UNIT);
  const schedule = price <= 350_000 ? SCHEDULE_UNDER_350 : SCHEDULE_OVER_350;
  let cents = 0;
  let from = 0;
  for (const b of schedule) {
    const top = b.upTo === Infinity ? units : Math.min(units, b.upTo / UNIT);
    if (top > from) cents += (top - from) * (reduced ? b.reducedCents : b.stdCents);
    from = top;
    if (from >= units) break;
  }
  return cents;
}

/** Graduated Percent Fee in cents (0 at $1,000,000 or less). */
export function graduatedPercentFeeCents(price: number): number {
  if (!Number.isFinite(price) || price <= 1_000_000) return 0;
  let percent = 0;
  for (const b of GRADUATED_PERCENT_FEE) if (price > b.over) percent = b.percent;
  // percent has at most one decimal, so percent * 10 is a whole number.
  return Math.round((Math.round(price * 100) * Math.round(percent * 10)) / 1000);
}

/** The 2%-of-price minimum GIT/REP estimated payment for a nonresident, in cents. */
export function exitTaxFloorCents(price: number): number {
  if (!Number.isFinite(price) || price <= 0) return 0;
  return Math.round(price * 100 * (EXIT_TAX_FLOOR_RATE / 100));
}

export interface SellerFeeEstimate {
  rtfCents: number;
  gpfCents: number;
  exitTaxFloorCents: number;
  totalCents: number;
}

export function estimateSellerFees(
  price: number,
  opts: { reduced?: boolean; nonresident?: boolean } = {},
): SellerFeeEstimate {
  const rtfCents = realtyTransferFeeCents(price, !!opts.reduced);
  const gpfCents = graduatedPercentFeeCents(price);
  const floor = opts.nonresident ? exitTaxFloorCents(price) : 0;
  return { rtfCents, gpfCents, exitTaxFloorCents: floor, totalCents: rtfCents + gpfCents + floor };
}

/** "$3,215" or "$2,739.80". */
export function formatCents(cents: number): string {
  const whole = cents % 100 === 0;
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  });
}
