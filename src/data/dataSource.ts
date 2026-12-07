/**
 * How the market data is described to visitors.
 *
 * Steven reversed the old "never show a data date" rule in Dec 2026: market
 * pages now state the period the figures cover ("Redfin figures through
 * October 2026", "Redfin sales, August–October 2026"), and the Dataset schema
 * carries `temporalCoverage` and `dateModified`. The period comes only from
 * `period_end` / `period_months` in data/processed/*.json, so it is never
 * wrong even when a refresh slips. It is a coverage period, not a "last
 * updated" stamp. When a row has no period, nothing is shown.
 *
 * Note: `src/pages/privacy.astro` has its own "Last updated" date. That is the
 * policy's revision date, unrelated to market data.
 */

export const DATA_SOURCE = 'Redfin';

/** Slots into "Updated {DATA_FRESHNESS}" and "updated {DATA_FRESHNESS}". */
export const DATA_FRESHNESS = 'monthly';

/** Ready-made attribution line for footers and data-source notes. */
export const DATA_ATTRIBUTION = `Market data provided by ${DATA_SOURCE}, updated ${DATA_FRESHNESS}.`;

export interface PeriodFields {
  period_end?: string | null;
  period_months?: number | null;
  last_updated?: string | null;
  /** When present and null, the row has no current figures: no period is shown. */
  median_sale_price?: number | null;
}

/** A row whose figures were dropped as stale keeps its period_end; don't date it. */
function hasFigures(row: PeriodFields): boolean {
  return !('median_sale_price' in row) || row.median_sale_price != null;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function monthName(year: number, monthIndex: number): string {
  return new Date(Date.UTC(year, monthIndex, 15)).toLocaleDateString('en-US', {
    month: 'long',
    timeZone: 'UTC',
  });
}

interface Period {
  start: string; // YYYY-MM-DD, first day of the first month
  end: string; // YYYY-MM-DD, as published
  label: string;
}

function periodOf(row: PeriodFields | null | undefined): Period | null {
  if (!row || !hasFigures(row)) return null;
  const end = row.period_end;
  if (!end || !ISO_DATE.test(end)) return null;
  const months = row.period_months && row.period_months > 0 ? Math.round(row.period_months) : 1;
  const [y, m] = end.split('-').map(Number);
  const endIdx = m - 1;
  const startDate = new Date(Date.UTC(y, endIdx - (months - 1), 1));
  const sy = startDate.getUTCFullYear();
  const sm = startDate.getUTCMonth();
  const start = `${sy}-${String(sm + 1).padStart(2, '0')}-01`;
  const endMonth = monthName(y, endIdx);
  let label: string;
  if (months === 1) {
    label = `${DATA_SOURCE} figures through ${endMonth} ${y}`;
  } else {
    const startMonth = monthName(sy, sm);
    label = sy === y
      ? `${DATA_SOURCE} sales, ${startMonth}–${endMonth} ${y}`
      : `${DATA_SOURCE} sales, ${startMonth} ${sy}–${endMonth} ${y}`;
  }
  return { start, end, label };
}

/**
 * The period one row of figures covers, for display, or null when the row
 * has no usable `period_end`.
 */
export function dataPeriodLabel(row: PeriodFields | null | undefined): string | null {
  return periodOf(row)?.label ?? null;
}

/**
 * The period shared by every row, or null if any row lacks one or they
 * disagree (a page mixing periods must not claim a single one).
 */
export function commonDataPeriodLabel(rows: PeriodFields[]): string | null {
  if (rows.length === 0) return null;
  const labels = new Set(rows.map((r) => dataPeriodLabel(r)));
  if (labels.size !== 1 || labels.has(null)) return null;
  return [...labels][0];
}

/**
 * Schema.org dates for a row: `temporalCoverage` as an ISO 8601 interval and
 * `dateModified` from the source's own `last_updated` (Redfin's LAST UPDATED
 * column). Fields are omitted when the data does not support them.
 */
export function dataPeriodSchema(row: PeriodFields | null | undefined): {
  temporalCoverage?: string;
  dateModified?: string;
} {
  const out: { temporalCoverage?: string; dateModified?: string } = {};
  const p = periodOf(row);
  if (!p) return out;
  out.temporalCoverage = `${p.start}/${p.end}`;
  const updated = row?.last_updated?.slice(0, 10);
  if (updated && ISO_DATE.test(updated)) out.dateModified = updated;
  return out;
}
