/**
 * Schema.org Structured Data Generators
 * Generate JSON-LD markup for SEO enhancement
 *
 * Removed: generatePersonSchema() and generateOrganizationSchema(). Both were
 * dead (no call sites), both named a brand affiliation that no longer applies,
 * and the latter pointed `logo` at /images/century21-logo.svg, which has never
 * existed in public/images/.
 *
 * Steven is a service-area agent: no street address is published anywhere in
 * this file. The only PostalAddress with a streetAddress is a LISTING's own
 * address in generateListingSchema(), which is a different thing entirely.
 */

/** The three counties served. Counties are AdministrativeArea, not City. */
const AREA_SERVED = ['Burlington County', 'Mercer County', 'Camden County'].map((name) => ({
  '@type': 'AdministrativeArea',
  name: `${name}, NJ`,
  containedInPlace: { '@type': 'State', name: 'New Jersey' },
}));

/**
 * Profiles that are Steven's own and already linked from the site (Footer,
 * first-time-seller-checklist). Add a Google Business Profile or Zillow/
 * Realtor.com agent profile here only once it exists and is his.
 */
const SAME_AS = [
  'https://www.linkedin.com/in/steven-frato/',
  'https://www.instagram.com/steven_frato_realestate/',
];

/** Stable entity id so every page's schema points at one Steven Frato. */
export const AGENT_ID = 'https://www.stevenfrato.com/#agent';

/**
 * Generate RealEstateAgent schema
 */
export function generateRealEstateAgentSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    '@id': AGENT_ID,
    name: 'Steven Frato',
    description:
      'Steven Frato is a New Jersey real estate agent (Real Estate Salesperson, NJ License #2567370) with Real Broker, LLC, Licensed Real Estate Broker, serving Burlington, Mercer and Camden Counties.',
    image: 'https://www.stevenfrato.com/images/headshot-2026.jpg',
    // The licence is already disclosed on every page (N.J.A.C. 11:5-6.1).
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'license',
      name: 'New Jersey Real Estate Salesperson License',
      identifier: '2567370',
      recognizedBy: {
        '@type': 'GovernmentOrganization',
        name: 'New Jersey Real Estate Commission',
      },
    },
    // Steven is a salesperson licensed through Real Broker, LLC. Declaring the
    // brokerage in structured data mirrors what N.J.A.C. 11:5-6.1(b) requires
    // on the visible page, and gives search engines the affiliation explicitly
    // rather than leaving it to be inferred from the footer text.
    worksFor: {
      '@type': 'RealEstateOrganization',
      name: 'Real Broker, LLC',
      url: 'https://www.onereal.com/',
    },
    parentOrganization: {
      '@type': 'RealEstateOrganization',
      name: 'Real Broker, LLC',
      url: 'https://www.onereal.com/',
    },
    // Active NAR member (confirmed Dec 2026), so the REALTOR® designation is accurate.
    memberOf: {
      '@type': 'Organization',
      name: 'National Association of REALTORS®',
      url: 'https://www.nar.realtor/',
    },
    telephone: '+1-609-496-3330',
    email: 'sf@stevenfrato.com',
    // Service-area business: no street address is published. A PostalAddress
    // without streetAddress is valid and still satisfies Google's `address`
    // requirement structurally; areaServed below carries the local signal.
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bordentown',
      addressRegion: 'NJ',
      postalCode: '08505',
      addressCountry: 'US',
    },
    areaServed: AREA_SERVED,
    // No priceRange or opening hours: Steven works by appointment as a
    // service-area agent (decided Dec 2026). Don't add replacements.
    knowsAbout: ['Residential Real Estate', 'First-Time Homebuyers', 'Property Investment'],
    url: 'https://www.stevenfrato.com',
    sameAs: SAME_AS,
  };
}

/**
 * Generate LocalBusiness schema
 */
export function generateLocalBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Steven Frato',
    image: 'https://www.stevenfrato.com/images/headshot-2026.jpg',
    '@id': 'https://www.stevenfrato.com',
    url: 'https://www.stevenfrato.com',
    // Steven is a salesperson licensed through Real Broker, LLC. Declaring the
    // brokerage in structured data mirrors what N.J.A.C. 11:5-6.1(b) requires
    // on the visible page, and gives search engines the affiliation explicitly
    // rather than leaving it to be inferred from the footer text.
    worksFor: {
      '@type': 'RealEstateOrganization',
      name: 'Real Broker, LLC',
      url: 'https://www.onereal.com/',
    },
    parentOrganization: {
      '@type': 'RealEstateOrganization',
      name: 'Real Broker, LLC',
      url: 'https://www.onereal.com/',
    },
    telephone: '+1-609-496-3330',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bordentown',
      addressRegion: 'NJ',
      postalCode: '08505',
      addressCountry: 'US',
    },
    areaServed: AREA_SERVED,
    // No geo point: Steven is a service-area agent with no office, and the
    // coordinates that used to sit here (40.0583, -74.4057) were in Ocean
    // County, outside every county he serves.
    // No openingHoursSpecification or priceRange: Steven works by appointment
    // as a service-area agent (decided Dec 2026). Don't add replacements.
    sameAs: SAME_AS,
  };
}

/**
 * Generate Property Listing schema
 */
export function generateListingSchema(listing: {
  title: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  description: string;
  images: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SingleFamilyResidence',
    name: listing.title,
    address: {
      '@type': 'PostalAddress',
      streetAddress: listing.address,
      addressLocality: listing.city,
      addressRegion: listing.state,
      postalCode: listing.zipCode,
      addressCountry: 'US',
    },
    numberOfRooms: listing.beds,
    numberOfBathroomsTotal: listing.baths,
    floorSize: {
      '@type': 'QuantitativeValue',
      value: listing.sqft,
      unitCode: 'FTK', // Square feet
    },
    description: listing.description,
    image: listing.images,
    offers: {
      '@type': 'Offer',
      price: listing.price,
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'RealEstateAgent',
        name: 'Steven Frato',
      },
    },
  };
}

/**
 * Generate Breadcrumb schema
 */
export function generateBreadcrumbSchema(breadcrumbs: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/**
 * Generate Market Data schema for programmatic SEO pages
 */
export function generateMarketDataSchema(data: {
  location: string;
  locationType: 'county' | 'zipcode';
  state: string;
  medianPrice: number | null;
  priceChange: number | null;
  inventory: number | null;
  /**
   * Canonical page URL. Required for town pages: deriving it from `location`
   * produced /market/Moorestown/-style URLs that do not exist (hence the
   * /market/<Town>/ redirects in netlify.toml).
   */
  url?: string;
  /** ISO 8601 interval the figures cover, from dataPeriodSchema(). */
  temporalCoverage?: string;
  /** Source's last-updated date (YYYY-MM-DD), from dataPeriodSchema(). */
  dateModified?: string;
}) {
  const derivedUrl = `https://www.stevenfrato.com/market/${data.locationType === 'county' ? data.location.toLowerCase().replace(/\s+/g, '-') : data.location}/`;
  const pageUrl = data.url ?? derivedUrl;
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: `${data.location} Real Estate Market Data`,
    description: `Current real estate market statistics for ${data.location}, ${data.state} including median home prices, inventory levels, and market trends.`,
    keywords: [
      `${data.location} real estate`,
      `${data.location} housing market`,
      `${data.location} home prices`,
      `${data.location} homes for sale`,
    ],
    url: pageUrl,
    // Data dates: Steven reversed the old no-dates rule in Dec 2026. Both
    // come from the processed JSON (see src/data/dataSource.ts) and are
    // omitted when the row has none.
    ...(data.temporalCoverage ? { temporalCoverage: data.temporalCoverage } : {}),
    ...(data.dateModified ? { dateModified: data.dateModified } : {}),
    // No geo point: one fixed central-NJ coordinate was attached to every
    // county, town and ZIP, which was wrong for all but one of them.
    spatialCoverage: {
      '@type': 'Place',
      name: `${data.location}, ${data.state}`,
    },
    // Where the figures come from (see src/data/dataSource.ts).
    isBasedOn: {
      '@type': 'Dataset',
      name: 'Redfin Data Center',
      url: 'https://www.redfin.com/news/data-center/',
    },
    creator: {
      '@type': 'RealEstateAgent',
      '@id': AGENT_ID,
      name: 'Steven Frato',
      url: 'https://www.stevenfrato.com',
    },
    distribution: {
      '@type': 'DataDownload',
      contentUrl: pageUrl,
      encodingFormat: 'text/html',
    },
    variableMeasured: [
      {
        '@type': 'PropertyValue',
        name: 'Median Sale Price',
        value: data.medianPrice,
        unitCode: 'USD',
      },
      {
        '@type': 'PropertyValue',
        name: 'Year-over-Year Price Change',
        value: data.priceChange,
        unitCode: 'P1',
      },
      {
        '@type': 'PropertyValue',
        name: 'Active Inventory',
        value: data.inventory,
      },
    ],
  };
}

/**
 * Generate SoftwareApplication schema for interactive tool pages
 */
export function generateSoftwareApplicationSchema(tool: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    description: tool.description,
    url: tool.url,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    provider: {
      '@type': 'RealEstateAgent',
      name: 'Steven Frato',
      url: 'https://www.stevenfrato.com',
    },
  };
}

/**
 * Generate Place schema for town-level market pages
 */
export function generatePlaceSchema(town: string, county: string, state: string, zipcode: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'City',
    name: `${town}, ${state}`,
    containedInPlace: {
      '@type': 'AdministrativeArea',
      name: `${county}, ${state}`,
    },
    postalCode: zipcode,
    addressRegion: state,
    addressCountry: 'US',
  };
}

/**
 * Generate FAQPage schema for market pages
 */
export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * Generate WebSite schema with SearchAction
 * Enables Google Sitelinks Search Box — a search bar under your homepage result.
 */
export function generateWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Steven Frato — NJ Real Estate',
    url: 'https://www.stevenfrato.com',
    description: 'NJ real estate market figures by county, town and ZIP code, plus guides for buyers and sellers in Burlington, Mercer and Camden Counties, from real estate agent Steven Frato of Real Broker, LLC.',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://www.stevenfrato.com/market/?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
    publisher: {
      '@type': 'RealEstateAgent',
      name: 'Steven Frato',
      url: 'https://www.stevenfrato.com',
    },
  };
}

/**
 * Generate HowTo schema for step-by-step process pages.
 * Example: "How to sell your house in NJ", "How to buy a home in Burlington County"
 * Shows numbered steps directly in Google search results.
 */
export function generateHowToSchema(data: {
  name: string;
  description: string;
  totalTime?: string; // ISO 8601 duration, e.g. "P30D" for 30 days
  steps: Array<{ name: string; text: string; url?: string }>;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: data.name,
    description: data.description,
    ...(data.totalTime && { totalTime: data.totalTime }),
    step: data.steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
      ...(step.url && { url: step.url }),
    })),
    author: {
      '@type': 'RealEstateAgent',
      name: 'Steven Frato',
      url: 'https://www.stevenfrato.com',
    },
  };
}

/**
 * Helper to stringify schema for <script type="application/ld+json">
 */
export function stringifySchema(schema: any): string {
  return JSON.stringify(schema, null, 2);
}
