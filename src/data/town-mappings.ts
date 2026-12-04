/**
 * Town to Zipcode Mappings
 * Human-curated mapping of town names to zip codes for programmatic SEO pages.
 * Extracted for reuse across areas page, search, and analytics.
 */

export interface TownMapping {
  name: string;
  zipcode: string;
}

export interface ServiceAreas {
  [county: string]: TownMapping[];
}

export const serviceAreas: ServiceAreas = {
  'Burlington County': [
    { name: 'Beverly', zipcode: '08010' },
    { name: 'Bordentown', zipcode: '08505' },
    { name: 'Browns Mills', zipcode: '08015' },
    { name: 'Burlington', zipcode: '08016' },
    { name: 'Cinnaminson', zipcode: '08077' },
    { name: 'Columbus', zipcode: '08022' },
    { name: 'Delran', zipcode: '08075' },
    { name: 'Eastampton', zipcode: '08060' },
    { name: 'Edgewater Park', zipcode: '08010' },
    { name: 'Evesham', zipcode: '08053' },
    { name: 'Florence', zipcode: '08518' },
    { name: 'Fort Dix', zipcode: '08640' },
    { name: 'Hainesport', zipcode: '08036' },
    { name: 'Jobstown', zipcode: '08041' },
    { name: 'Joint Base MDL', zipcode: '08641' },
    { name: 'Juliustown', zipcode: '08042' },
    { name: 'Lumberton', zipcode: '08048' },
    { name: 'Manahawkin', zipcode: '08050' },
    { name: 'Maple Shade', zipcode: '08052' },
    { name: 'Marlton', zipcode: '08053' },
    { name: 'Medford', zipcode: '08055' },
    { name: 'Medford Lakes', zipcode: '08055' },
    { name: 'Moorestown', zipcode: '08057' },
    { name: 'Mount Holly', zipcode: '08060' },
    { name: 'Mount Laurel', zipcode: '08054' },
    { name: 'New Lisbon', zipcode: '08064' },
    { name: 'Palmyra', zipcode: '08065' },
    { name: 'Pemberton', zipcode: '08068' },
    { name: 'Rancocas', zipcode: '08073' },
    { name: 'Riverside', zipcode: '08075' },
    { name: 'Riverton', zipcode: '08077' },
    { name: 'Roebling', zipcode: '08554' },
    { name: 'Shamong', zipcode: '08088' },
    { name: 'Southampton', zipcode: '08088' },
    { name: 'Tabernacle', zipcode: '08088' },
    { name: 'Westampton', zipcode: '08060' },
    { name: 'Willingboro', zipcode: '08046' },
    { name: 'Woodland Township', zipcode: '08019' },
    { name: 'Wrightstown', zipcode: '08562' },
  ],
  'Camden County': [
    { name: 'Atco', zipcode: '08004' },
    { name: 'Audubon', zipcode: '08106' },
    { name: 'Barrington', zipcode: '08007' },
    { name: 'Bellmawr', zipcode: '08031' },
    { name: 'Berlin', zipcode: '08009' },
    { name: 'Blackwood', zipcode: '08012' },
    { name: 'Camden', zipcode: '08102' },
    { name: 'Camden', zipcode: '08103' },
    { name: 'Camden', zipcode: '08104' },
    { name: 'Camden', zipcode: '08105' },
    { name: 'Cherry Hill', zipcode: '08002' },
    { name: 'Cherry Hill', zipcode: '08003' },
    { name: 'Cherry Hill', zipcode: '08034' },
    { name: 'Clementon', zipcode: '08021' },
    { name: 'Collingswood', zipcode: '08108' },
    { name: 'Gibbsboro', zipcode: '08026' },
    { name: 'Glendora', zipcode: '08029' },
    { name: 'Gloucester City', zipcode: '08030' },
    { name: 'Haddon Heights', zipcode: '08035' },
    { name: 'Haddon Township', zipcode: '08108' },
    { name: 'Haddonfield', zipcode: '08033' },
    { name: 'Laurel Springs', zipcode: '08021' },
    { name: 'Lawnside', zipcode: '08045' },
    { name: 'Lindenwold', zipcode: '08021' },
    { name: 'Magnolia', zipcode: '08049' },
    { name: 'Merchantville', zipcode: '08109' },
    { name: 'Mount Ephraim', zipcode: '08059' },
    { name: 'Oaklyn', zipcode: '08107' },
    { name: 'Pennsauken', zipcode: '08110' },
    { name: 'Pennsauken', zipcode: '08109' },
    { name: 'Pine Hill', zipcode: '08021' },
    { name: 'Runnemede', zipcode: '08078' },
    { name: 'Sicklerville', zipcode: '08081' },
    { name: 'Somerdale', zipcode: '08083' },
    { name: 'Stratford', zipcode: '08084' },
    { name: 'Voorhees', zipcode: '08043' },
    { name: 'Waterford Works', zipcode: '08089' },
    { name: 'West Berlin', zipcode: '08091' },
  ],
  'Mercer County': [
    { name: 'Cream Ridge', zipcode: '08514' },
    { name: 'East Windsor', zipcode: '08520' },
    { name: 'Ewing', zipcode: '08618' },
    { name: 'Ewing', zipcode: '08638' },
    { name: 'Hamilton', zipcode: '08610' },
    { name: 'Hamilton', zipcode: '08620' },
    { name: 'Hamilton', zipcode: '08629' },
    { name: 'Hamilton Square', zipcode: '08690' },
    { name: 'Hightstown', zipcode: '08520' },
    { name: 'Lawrence', zipcode: '08648' },
    { name: 'Mercerville', zipcode: '08619' },
    { name: 'Pennington', zipcode: '08534' },
    { name: 'Princeton', zipcode: '08540' },
    { name: 'Princeton', zipcode: '08542' },
    { name: 'Princeton', zipcode: '08543' },
    { name: 'Princeton Junction', zipcode: '08550' },
    { name: 'Robbinsville', zipcode: '08691' },
    { name: 'Titusville', zipcode: '08560' },
    { name: 'Trenton', zipcode: '08608' },
    { name: 'Trenton', zipcode: '08609' },
    { name: 'Trenton', zipcode: '08611' },
    { name: 'West Trenton', zipcode: '08628' },
    { name: 'West Windsor', zipcode: '08550' },
  ],
};

// Get all counties sorted alphabetically
export function getSortedCounties(): string[] {
  return Object.keys(serviceAreas).sort();
}

// Get all towns as a flat array with county info
export function getAllTowns(): Array<TownMapping & { county: string }> {
  const towns: Array<TownMapping & { county: string }> = [];
  for (const [county, countyTowns] of Object.entries(serviceAreas)) {
    for (const town of countyTowns) {
      towns.push({ ...town, county });
    }
  }
  return towns.sort((a, b) => a.name.localeCompare(b.name));
}

// Get town name by zipcode (returns first match if multiple towns share a zip)
export function getTownNameByZipcode(zipcode: string): string | null {
  for (const countyTowns of Object.values(serviceAreas)) {
    const town = countyTowns.find((t) => t.zipcode === zipcode);
    if (town) return town.name;
  }
  return null;
}

// Get all towns for a specific zipcode (some zips serve multiple towns)
export function getTownsByZipcode(zipcode: string): TownMapping[] {
  const towns: TownMapping[] = [];
  for (const countyTowns of Object.values(serviceAreas)) {
    const matches = countyTowns.filter((t) => t.zipcode === zipcode);
    towns.push(...matches);
  }
  return towns;
}

// --- Autocomplete helper types and functions ---

export interface TownZipMapping {
  town: string;
  zipcode: string;
  county: string;
  displayTown: string; // For shared zips, shows "Town1 / Town2"
}

// Get all mappings with shared-zip info for autocomplete
// Note: For towns with multiple zipcodes (e.g., Hamilton has 08610, 08620, 08629),
// we only keep the first zipcode to simplify selection
export function getTownZipMappings(): TownZipMapping[] {
  const mappings: TownZipMapping[] = [];
  const seenTowns = new Set<string>();

  for (const [county, countyTowns] of Object.entries(serviceAreas)) {
    for (const town of countyTowns) {
      // Skip if we've already added this town (use first zipcode for multi-zip towns)
      if (seenTowns.has(town.name)) continue;
      seenTowns.add(town.name);

      // Find all towns that share this zipcode
      const sharedTowns = getTownsByZipcode(town.zipcode);
      const displayTown = sharedTowns.length > 1
        ? sharedTowns.map(t => t.name).join(' / ')
        : town.name;

      mappings.push({
        town: town.name,
        zipcode: town.zipcode,
        county,
        displayTown,
      });
    }
  }

  return mappings.sort((a, b) => a.town.localeCompare(b.town));
}

// Get first zipcode for multi-zip towns (e.g., Hamilton → 08610)
export function getFirstZipcodeForTown(townName: string): string | null {
  for (const countyTowns of Object.values(serviceAreas)) {
    const town = countyTowns.find((t) => t.name === townName);
    if (town) return town.zipcode;
  }
  return null;
}

// Get all valid zipcodes for validation
export function getAllValidZipcodes(): string[] {
  const zipcodes = new Set<string>();
  for (const countyTowns of Object.values(serviceAreas)) {
    for (const town of countyTowns) {
      zipcodes.add(town.zipcode);
    }
  }
  return Array.from(zipcodes).sort();
}

// Get display name for a zipcode (joined town names if shared)
export function getDisplayTownForZipcode(zipcode: string): string | null {
  const towns = getTownsByZipcode(zipcode);
  if (towns.length === 0) return null;
  return towns.map(t => t.name).join(' / ');
}

// Convert a town name to a URL-safe slug
export function getTownSlug(townName: string): string {
  return townName
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

// Get all unique towns for a given county slug (e.g., "burlington-county")
// Returns unique towns (deduped by name, using first zipcode for multi-zip towns)
export function getTownsByCountySlug(countySlug: string): Array<TownMapping & { slug: string }> {
  const countyName = Object.keys(serviceAreas).find(
    (c) => c.toLowerCase().replace(/\s+/g, '-') === countySlug
  );
  if (!countyName) return [];

  const towns = serviceAreas[countyName];
  const seen = new Set<string>();
  const result: Array<TownMapping & { slug: string }> = [];

  for (const town of towns) {
    if (seen.has(town.name)) continue;
    seen.add(town.name);
    result.push({ ...town, slug: getTownSlug(town.name) });
  }

  return result.sort((a, b) => a.name.localeCompare(b.name));
}

// Get county name from its slug
export function getCountyNameFromSlug(countySlug: string): string | null {
  return Object.keys(serviceAreas).find(
    (c) => c.toLowerCase().replace(/\s+/g, '-') === countySlug
  ) ?? null;
}
