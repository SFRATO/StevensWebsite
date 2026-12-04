/**
 * Drip email rendering: template_id (campaign_steps.template_id) -> React Email
 * component in src/emails/templates. This replaces the 25 hand-written HTML
 * templates in supabase/functions/send-scheduled-emails.
 *
 * Every template receives the same props. React ignores the ones a template does
 * not declare, so the registry is only a lookup. Missing figures stay undefined
 * and the templates leave those blocks out; nothing falls back to sample values.
 */
import { createElement, type ComponentType } from "react";
import { render } from "@react-email/components";

import WelcomeReport from "../../../../src/emails/templates/1-welcome-report";
import MarketDeepDive from "../../../../src/emails/templates/2-market-deep-dive";
import PricingStrategy from "../../../../src/emails/templates/3-pricing-strategy";
import PreparationTips from "../../../../src/emails/templates/5-preparation-tips";
import ConsultationCta from "../../../../src/emails/templates/7-consultation-cta";
import Both1 from "../../../../src/emails/templates/both-1-welcome";
import Both2 from "../../../../src/emails/templates/both-2-timing";
import Both3 from "../../../../src/emails/templates/both-3-value";
import Both4 from "../../../../src/emails/templates/both-4-search";
import Both5 from "../../../../src/emails/templates/both-5-coordination";
import Both6 from "../../../../src/emails/templates/both-6-consultation";
import Buyer1 from "../../../../src/emails/templates/buyer-1-welcome";
import Buyer2 from "../../../../src/emails/templates/buyer-2-neighborhoods";
import Buyer3 from "../../../../src/emails/templates/buyer-3-strategy";
import Buyer4 from "../../../../src/emails/templates/buyer-4-financing";
import Buyer5 from "../../../../src/emails/templates/buyer-5-consultation";
import General1 from "../../../../src/emails/templates/general-1-welcome";
import General2 from "../../../../src/emails/templates/general-2-overview";
import General3 from "../../../../src/emails/templates/general-3-services";
import General4 from "../../../../src/emails/templates/general-4-available";
import Investor1 from "../../../../src/emails/templates/investor-1-welcome";
import Investor2 from "../../../../src/emails/templates/investor-2-roi";
import Investor3 from "../../../../src/emails/templates/investor-3-opportunities";
import Investor4 from "../../../../src/emails/templates/investor-4-tax";
import Investor5 from "../../../../src/emails/templates/investor-5-consultation";
import { SELLER_WEEKLY } from "../../../../src/emails/templates/weekly-seller";
import { BUYER_WEEKLY } from "../../../../src/emails/templates/weekly-buyer";
import { NEWSLETTER } from "../../../../src/emails/templates/newsletter";

import { formatCurrency, formatPercentChange, getZipFigures } from "../market";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyTemplate = ComponentType<any>;

export const DRIP_TEMPLATES: Record<string, AnyTemplate> = {
  "seller-1-welcome": WelcomeReport,
  "seller-2-market-deep-dive": MarketDeepDive,
  "seller-3-pricing-strategy": PricingStrategy,
  "seller-4-preparation-tips": PreparationTips,
  "seller-5-consultation": ConsultationCta,
  "both-1-welcome": Both1,
  "both-2-timing": Both2,
  "both-3-value": Both3,
  "both-4-search": Both4,
  "both-5-coordination": Both5,
  "both-6-consultation": Both6,
  "buyer-1-welcome": Buyer1,
  "buyer-2-neighborhoods": Buyer2,
  "buyer-3-strategy": Buyer3,
  "buyer-4-financing": Buyer4,
  "buyer-5-consultation": Buyer5,
  "general-1-welcome": General1,
  "general-2-overview": General2,
  "general-3-services": General3,
  "general-4-available": General4,
  "investor-1-welcome": Investor1,
  "investor-2-roi": Investor2,
  "investor-3-opportunities": Investor3,
  "investor-4-tax": Investor4,
  "investor-5-consultation": Investor5,
  // Weekly series + newsletter (migration 019). Tracks: sellerweekly, buyerweekly, newsletter.
  ...SELLER_WEEKLY,
  ...BUYER_WEEKLY,
  ...NEWSLETTER,
};

export const trackOf = (templateId: string): string => templateId.split("-")[0];

export interface DripLead {
  name: string | null;
  address: string | null;
  town: string | null;
  zipcode: string | null;
  county: string | null;
}

export interface RenderedDrip {
  subject: string;
  html: string;
  text: string;
}

const clean = (v: string | null | undefined): string | undefined => {
  const t = v?.trim();
  return t ? t : undefined;
};

export async function renderDrip(
  templateId: string,
  subjectTemplate: string,
  lead: DripLead,
  unsubscribeUrl: string,
): Promise<RenderedDrip> {
  const Template = DRIP_TEMPLATES[templateId];
  if (!Template) throw new Error(`No drip template registered for '${templateId}'`);

  const zip = getZipFigures(lead.zipcode);
  const town = clean(lead.town) ?? zip?.town ?? undefined;
  const county = clean(lead.county) ?? zip?.county ?? undefined;
  const name = clean(lead.name);
  const dom = zip?.medianDom ?? undefined;

  const props = {
    name,
    recipientName: name,
    town,
    location: town ?? county,
    county,
    zipcode: clean(lead.zipcode),
    address: clean(lead.address),
    medianPrice: formatCurrency(zip?.medianSalePrice),
    priceChange: formatPercentChange(zip?.medianSalePriceYoy),
    daysOnMarket: dom == null ? undefined : String(Math.round(dom)),
    medianDom: dom == null ? undefined : Math.round(dom),
    inventory: zip?.inventory ?? undefined,
    soldAboveListPct: zip?.soldAboveListPct == null ? undefined : Math.round(zip.soldAboveListPct),
    marketType: zip?.marketType,
    unsubscribeUrl,
  };

  // Same placeholders the Deno sender accepted: {town}, {county}, {name}.
  const subject = subjectTemplate
    .replace(/\{town\}/g, town ?? "your area")
    .replace(/\{county\}/g, county ?? "your county")
    .replace(/\{name\}/g, name ?? "there");

  const element = createElement(Template, props);
  const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
  return { subject, html, text };
}
