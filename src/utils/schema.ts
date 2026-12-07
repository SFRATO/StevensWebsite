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

/**
 * Generate RealEstateAgent schema
 */
export function generateRealEstateAgentSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Steven Frato',
    image: 'https://www.stevenfrato.com/images/headshot-2026.jpg',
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
    areaServed: [
      {
        '@type': 'City',
        name: 'Burlington County, NJ',
      },
      {
        '@type': 'City',
        name: 'Mercer County, NJ',
      },
      {
        '@type': 'City',
        name: 'Camden County, NJ',
      },
    ],
    priceRange: '$$',
    knowsAbout: ['Residential Real Estate', 'First-Time Homebuyers', 'Property Investment'],
    url: 'https://www.stevenfrato.com',
    sameAs: [
      'https://www.linkedin.com/in/steven-frato/',
      // Add Facebook, Instagram, etc. when available
    ],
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
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bordentown',
      addressRegion: 'NJ',
      postalCode: '08505',
      addressCountry: 'US',
    },
    areaServed: [
      { '@type': 'City', name: 'Burlington County, NJ' },
      { '@type': 'City', name: 'Mercer County, NJ' },
      { '@type': 'City', name: 'Camden County, NJ' },
    ],
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '40.0583',
      longitude: '-74.4057',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '10:00',
        closes: '16:00',
      },
    ],
    sameAs: [
      'https://www.linkedin.com/in/steven-frato/',
    ],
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
}) {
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
    url: `https://www.stevenfrato.com/market/${data.locationType === 'county' ? data.location.toLowerCase().replace(/\s+/g, '-') : data.location}/`,
    // No dateModified: the site deliberately never publishes a data date, in
    // structured data or anywhere else. Trade-off: gives up the recency signal
    // Google uses on these pages. Reversible in one line.
    spatialCoverage: {
      '@type': 'Place',
      name: `${data.location}, ${data.state}`,
      geo: {
        '@type': 'GeoCoordinates',
        // Central NJ coordinates
        latitude: '40.2171',
        longitude: '-74.7429',
      },
    },
    creator: {
      '@type': 'RealEstateAgent',
      name: 'Steven Frato',
      url: 'https://www.stevenfrato.com',
    },
    distribution: {
      '@type': 'DataDownload',
      contentUrl: `https://www.stevenfrato.com/market/${data.locationType === 'county' ? data.location.toLowerCase().replace(/\s+/g, '-') : data.location}/`,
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
    description: 'NJ real estate market data, free calculators, and expert guidance for buyers and sellers in Burlington, Mercer, and Camden Counties.',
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
