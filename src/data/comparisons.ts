/**
 * Town comparison pairs for /market/[county]/compare/[townA]-vs-[townB]/ pages.
 * Hand-curated for meaningful, high-search-volume comparisons within each county.
 */

export interface ComparisonPair {
  county: string;
  countySlug: string;
  townA: string;
  townASlug: string;
  townAZip: string;
  townB: string;
  townBSlug: string;
  townBZip: string;
  /** Set when town B is in a different county from the pair's page. */
  townBCountySlug?: string;
  pairSlug: string; // used as [comparison] param
}

export const comparisonPairs: ComparisonPair[] = [
  // Burlington County
  {
    county: 'Burlington County',
    countySlug: 'burlington-county',
    townA: 'Marlton',
    townASlug: 'marlton',
    townAZip: '08053',
    townB: 'Mount Laurel',
    townBSlug: 'mount-laurel',
    townBZip: '08054',
    pairSlug: 'marlton-vs-mount-laurel',
  },
  {
    county: 'Burlington County',
    countySlug: 'burlington-county',
    townA: 'Moorestown',
    townASlug: 'moorestown',
    townAZip: '08057',
    townB: 'Cherry Hill',
    townBSlug: 'cherry-hill',
    townBZip: '08002',
    townBCountySlug: 'camden-county',
    pairSlug: 'moorestown-vs-cherry-hill',
  },
  {
    county: 'Burlington County',
    countySlug: 'burlington-county',
    townA: 'Medford',
    townASlug: 'medford',
    townAZip: '08055',
    townB: 'Marlton',
    townBSlug: 'marlton',
    townBZip: '08053',
    pairSlug: 'medford-vs-marlton',
  },
  {
    county: 'Burlington County',
    countySlug: 'burlington-county',
    townA: 'Mount Laurel',
    townASlug: 'mount-laurel',
    townAZip: '08054',
    townB: 'Moorestown',
    townBSlug: 'moorestown',
    townBZip: '08057',
    pairSlug: 'mount-laurel-vs-moorestown',
  },
  {
    county: 'Burlington County',
    countySlug: 'burlington-county',
    townA: 'Bordentown',
    townASlug: 'bordentown',
    townAZip: '08505',
    townB: 'Burlington',
    townBSlug: 'burlington',
    townBZip: '08016',
    pairSlug: 'bordentown-vs-burlington',
  },
  // Mercer County
  {
    county: 'Mercer County',
    countySlug: 'mercer-county',
    townA: 'Princeton',
    townASlug: 'princeton',
    townAZip: '08540',
    townB: 'Robbinsville',
    townBSlug: 'robbinsville',
    townBZip: '08691',
    pairSlug: 'princeton-vs-robbinsville',
  },
  {
    county: 'Mercer County',
    countySlug: 'mercer-county',
    townA: 'Hamilton',
    townASlug: 'hamilton',
    townAZip: '08610',
    townB: 'Ewing',
    townBSlug: 'ewing',
    townBZip: '08618',
    pairSlug: 'hamilton-vs-ewing',
  },
  {
    county: 'Mercer County',
    countySlug: 'mercer-county',
    townA: 'Robbinsville',
    townASlug: 'robbinsville',
    townAZip: '08691',
    townB: 'East Windsor',
    townBSlug: 'east-windsor',
    townBZip: '08520',
    pairSlug: 'robbinsville-vs-east-windsor',
  },
  {
    county: 'Mercer County',
    countySlug: 'mercer-county',
    townA: 'Princeton',
    townASlug: 'princeton',
    townAZip: '08540',
    townB: 'Lawrence',
    townBSlug: 'lawrence',
    townBZip: '08648',
    pairSlug: 'princeton-vs-lawrence',
  },
  // Camden County
  {
    county: 'Camden County',
    countySlug: 'camden-county',
    townA: 'Cherry Hill',
    townASlug: 'cherry-hill',
    townAZip: '08002',
    townB: 'Voorhees',
    townBSlug: 'voorhees',
    townBZip: '08043',
    pairSlug: 'cherry-hill-vs-voorhees',
  },
  {
    county: 'Camden County',
    countySlug: 'camden-county',
    townA: 'Haddonfield',
    townASlug: 'haddonfield',
    townAZip: '08033',
    townB: 'Collingswood',
    townBSlug: 'collingswood',
    townBZip: '08108',
    pairSlug: 'haddonfield-vs-collingswood',
  },
  {
    county: 'Camden County',
    countySlug: 'camden-county',
    townA: 'Cherry Hill',
    townASlug: 'cherry-hill',
    townAZip: '08002',
    townB: 'Haddonfield',
    townBSlug: 'haddonfield',
    townBZip: '08033',
    pairSlug: 'cherry-hill-vs-haddonfield',
  },
  {
    county: 'Camden County',
    countySlug: 'camden-county',
    townA: 'Haddon Heights',
    townASlug: 'haddon-heights',
    townAZip: '08035',
    townB: 'Collingswood',
    townBSlug: 'collingswood',
    townBZip: '08108',
    pairSlug: 'haddon-heights-vs-collingswood',
  },
  {
    county: 'Camden County',
    countySlug: 'camden-county',
    townA: 'Sicklerville',
    townASlug: 'sicklerville',
    townAZip: '08081',
    townB: 'Blackwood',
    townBSlug: 'blackwood',
    townBZip: '08012',
    pairSlug: 'sicklerville-vs-blackwood',
  },
];
