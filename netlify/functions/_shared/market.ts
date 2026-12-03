/**
 * Market figures for email, read from the same JSON the pages are built from.
 *
 * The file is bundled into each function at deploy time, so emails and pages
 * always show the same figures and update in the same deploy. This replaces
 * the Supabase zipcode_data copy, which was refreshed by sync-zipcode-data
 * seven minutes after each data deploy.
 */
import zipcodes from "../../../data/processed/zipcodes.json";
import { serviceAreas } from "../../../src/data/town-mappings";

type MarketType = "seller" | "buyer" | "balanced";

export interface ZipFigures {
  zipcode: string;
  town: string | null;
  county: string;
  medianSalePrice: number | null;
  medianSalePriceYoy: number | null; // percent
  medianDom: number | null;
  inventory: number | null;
  soldAboveListPct: number | null;
  /** undefined when the data is too thin to classify (marketType.ts "unknown"). */
  marketType: MarketType | undefined;
}

interface RawZip {
  zipcode: string;
  city: string;
  county: string;
  median_sale_price: number | null;
  median_sale_price_yoy: number | null;
  median_dom: number | null;
  inventory: number | null;
  sold_above_list_pct: number | null;
  market_type: MarketType | "unknown" | null;
}

const zipToTown = new Map<string, string>();
for (const towns of Object.values(serviceAreas)) {
  for (const { name, zipcode } of towns) if (!zipToTown.has(zipcode)) zipToTown.set(zipcode, name);
}

const byZip = new Map<string, ZipFigures>(
  (zipcodes as RawZip[]).map((z) => [
    z.zipcode,
    {
      zipcode: z.zipcode,
      town: zipToTown.get(z.zipcode) ?? (z.city || null),
      county: z.county,
      medianSalePrice: z.median_sale_price,
      medianSalePriceYoy: z.median_sale_price_yoy,
      medianDom: z.median_dom,
      inventory: z.inventory,
      soldAboveListPct: z.sold_above_list_pct,
      marketType:
        z.market_type === "seller" || z.market_type === "buyer" || z.market_type === "balanced"
          ? z.market_type
          : undefined,
    },
  ]),
);

export function getZipFigures(zipcode: string | null | undefined): ZipFigures | null {
  return zipcode ? byZip.get(zipcode.trim()) ?? null : null;
}

export function formatCurrency(value: number | null | undefined): string | undefined {
  return value == null
    ? undefined
    : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export function formatPercentChange(value: number | null | undefined): string | undefined {
  return value == null ? undefined : `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}
