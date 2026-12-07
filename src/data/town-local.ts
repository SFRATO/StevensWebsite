/**
 * Local housing-market notes for individual town pages
 * (/market/[county]/[town]/). A town gets the "local" tile only when it has an
 * entry here; every other town page renders exactly as before.
 *
 * TODO(Steven): add your own first-hand notes to these entries (streets you know,
 * what you see in showings, how particular neighborhoods compare). Keep them
 * factual and about places and houses. Nothing below is written as your personal
 * experience, so anything first-person has to come from you.
 *
 * Rules for this file:
 * - Fair Housing: describe places, houses and roads, never the people who live
 *   there. No "families", "safe", "quiet", demographic or religious references,
 *   and no value judgments about schools (naming the district is fine).
 * - No market-type labels (seller's/buyer's/balanced) and no figures typed in by
 *   hand. Prices and days on market come from data/processed/zipcodes.json via
 *   `zips`, which the page renders.
 * - Never mention commission.
 * - Stay on the housing-market angle. The moving guides (town-guides.ts) cover
 *   lifestyle; do not repeat their text here.
 * - `sources` is for maintainers only and is not rendered. Add a source for any
 *   new fact.
 */

export interface TownLocalSection {
  heading: string;
  paragraphs: string[];
}

export interface TownLocal {
  townName: string;
  intro: string;
  sections: TownLocalSection[];
  /** Every ZIP in the town. With two or more, the page shows a per-ZIP table. */
  zips?: string[];
  /** Extra questions appended to the page's existing FAQ list (same FAQPage schema). */
  faq?: { question: string; answer: string }[];
  sources: string[];
}

export const townLocal: Record<string, TownLocal> = {
  'cherry-hill': {
    townName: 'Cherry Hill',
    intro:
      'Cherry Hill covers about 24 square miles, and its housing changes with the era in which each part of the township was built. Price comparisons hold up best within one era and one neighborhood.',
    sections: [
      {
        heading: 'Neighborhoods and housing stock',
        paragraphs: [
          'The older sections sit on the western side. Colwick, along the Pennsauken and Maple Shade borders, was laid out in the 1920s with brick houses on generous lots. Erlton, in western Cherry Hill, is another neighborhood that predates the postwar boom.',
          'After World War II, farmland across what was then Delaware Township became planned subdivisions. Kingston Estates, Brookfield and Downs Farm were built out with split-levels and ranches in the 1950s, and Woodcrest followed from 1955. Barclay Farm, near the Haddonfield border, was built with larger colonial-style houses. The population rose from about 10,000 in 1950 to about 64,000 in 1970, so much of the housing dates from those two decades.',
          'New building today is mostly custom houses on individual lots or the reuse of commercial land, such as the former Garden State Park racetrack on Route 70, which ran its last race in 2001 and has been redeveloped for mixed use.',
        ],
      },
      {
        heading: 'Getting around',
        paragraphs: [
          'PATCO stops at Woodcrest station, off I-295 Exit 31, with service to Center City Philadelphia. NJ Transit’s Atlantic City Line stops at Cherry Hill station near Route 70. I-295 has three exits in the township (Route 70, Haddonfield-Berlin Road and Woodcrest), and Routes 70, 38, 41 and 154 cross it. The New Jersey Turnpike passes through without an exit; the nearest is Exit 4 at Route 73 in Mount Laurel. NJ Transit buses 317, 404 and 406 run to Philadelphia.',
        ],
      },
      {
        heading: 'School district',
        paragraphs: [
          'Cherry Hill Public Schools runs two main high schools, Cherry Hill High School East and Cherry Hill High School West, and three middle schools. Attendance areas split the township, and they do not follow ZIP code lines, so the district is the place to confirm the assignment for a specific address.',
        ],
      },
      {
        heading: 'What sellers should know',
        paragraphs: [
          'The township has three ZIP codes, and the headline figures on this page are for 08002. Within town, price follows the house, the lot and the neighborhood more than the ZIP code. A 1950s split-level in a planned subdivision and a newer custom house a mile away are different markets, so the useful comparisons are recent sales from the same neighborhood and the same era of construction. Buyers also weigh how close a house sits to Route 70, Route 38 or I-295 against how easily it reaches them.',
        ],
      },
    ],
    zips: ['08002', '08003', '08034'],
    faq: [
      {
        question: 'Which ZIP codes cover Cherry Hill, NJ?',
        answer:
          'Cherry Hill has three ZIP codes: 08002, 08003 and 08034. ZIP lines do not follow neighborhood or school attendance lines, so it is worth checking a specific address with USPS and with Cherry Hill Public Schools.',
      },
    ],
    sources: [
      'Cherry Hill Township, "History" (chnj.gov/DocumentCenter/View/499): Colwick 1920s brick homes on generous lots along Pennsauken/Maple Shade borders; Kingston Estates, Brookfield, Downs Farm postwar; Brookfield 1950s split-levels; Barclay Farm larger classic homes near Haddonfield; Garden State Park on Route 70, final race 2001, redeveloped as mixed-use town center; 1961 rename from Delaware Township.',
      'Wikipedia, "Cherry Hill, New Jersey": 24.20 sq mi; population 10,358 (1950) and 64,395 (1970); I-295 exits 34A/B, 32, 31; Routes 38, 41, 154; Turnpike has no interchange, nearest Exit 4 in Mount Laurel; NJ Transit buses 317, 404, 406; Cherry Hill station (Atlantic City Line); Woodcrest station (PATCO); high schools East and West, middle schools Beck, Carusi, Rosa; new growth mostly custom houses or reuse of commercial areas; ZIPs 08002, 08003, 08034.',
      'Wikipedia, "Woodcrest, New Jersey": development began 1955.',
      'Wikipedia, "Erlton-Ellisburg, New Jersey": two neighborhoods in western Cherry Hill. Cherry Hill planning document (via search) describes Erlton as an older garden-suburb layout with institutions from the 1920s.',
    ],
  },

  moorestown: {
    townName: 'Moorestown',
    intro:
      'Moorestown covers about 15 square miles in western Burlington County, and a single ZIP code, 08057, covers the whole township. Its housing runs from eighteenth-century buildings on Main Street to postwar and recent construction.',
    sections: [
      {
        heading: 'Neighborhoods and housing stock',
        paragraphs: [
          'The oldest housing is along Main Street. The Moorestown Historic District, listed on the National Register of Historic Places in 1990, runs along Main Street and north up Chester Avenue, with 351 contributing buildings dating from about 1720 to 1940.',
          'The railroad reached Moorestown in 1867, with stops at Stanwick Road, Chester Avenue, Church Street and Lenola Road, and the neighborhoods around the town center were laid out between 1875 and 1910. In West Moorestown, streets off Lenola Road were built with bungalows and American foursquares. Outside that core, including most of the area south of Main Street, the housing is newer; the eastern and western parts of the township stayed largely agricultural into the twentieth century.',
        ],
      },
      {
        heading: 'Historic preservation rules',
        paragraphs: [
          'In April 2025 the township adopted Ordinance 06-2025, which created a Historic Preservation Commission and a local historic district centered on downtown. Work on properties in that district, including demolition and new construction, goes through the commission, which issues certificates of appropriateness. National Register listing on its own does not restrict what a private owner does; the local ordinance is what applies.',
        ],
      },
      {
        heading: 'Getting around',
        paragraphs: [
          'Moorestown has no rail station; the nearest rail is the River Line at Palmyra and PATCO in Camden County. Route 38 crosses the township east to west, past Moorestown Mall. Main Street (County Route 537) runs parallel to it through downtown, and Route 73 runs along the western side. The I-295 interchange at Route 38 and New Jersey Turnpike Exit 4 at Route 73 are both just over the line in Mount Laurel. NJ Transit buses 317, 407, 413 and 457 serve the township.',
        ],
      },
      {
        heading: 'School district',
        paragraphs: [
          'Moorestown Township Public Schools serves the whole township, with Moorestown High School as its only high school and William Allen Middle School for the middle grades. Elementary assignment depends on the address.',
        ],
      },
      {
        heading: 'What sellers should know',
        paragraphs: [
          'Because one ZIP code covers all of Moorestown, the figures on this page mix every part of town: houses in the historic district, early-1900s houses near downtown, postwar neighborhoods and new construction. A township-wide median says little about any one of them. Recent sales from the same part of town and the same era of house are the better guide. For a house in the local historic district, buyers will ask what commission review covers, so keep any certificates of appropriateness for past work on hand.',
        ],
      },
    ],
    zips: ['08057'],
    faq: [
      {
        question: 'Is downtown Moorestown a historic district?',
        answer:
          'Yes. The Moorestown Historic District along Main Street and Chester Avenue has been on the National Register of Historic Places since 1990. In April 2025 the township also adopted a local historic district centered on downtown, where work such as demolition and new construction is reviewed by the Historic Preservation Commission.',
      },
    ],
    sources: [
      'Moorestown Township, Historic Preservation Plan Element of the Master Plan, adopted Feb 20, 2025: railroad 1867; stops at N. Stanwick Rd, Chester Ave, N. Church St, Lenola Rd; town-center neighborhoods laid out 1875-1910; eastern and western parts remained agricultural; district boundary along Main St and north along Chester Ave, "modern housing characterizes the remaining area south of Main Street"; West Moorestown near Lenola Rd bungalows and American foursquares; National Register listing gives no protection from private actions.',
      'Wikipedia, "Moorestown, New Jersey": 14.94 sq mi; Moorestown Historic District NRHP Aug 30, 1990, 351 contributing buildings, significance 1720-1940; Route 38, CR 537 parallel to Route 38, Route 73; no train station, nearest PATCO and River Line at Palmyra; NJ Transit buses 317, 407, 413, 457; Moorestown Township Public Schools, Moorestown High School, William Allen Middle School.',
      'South Jersey Media, "Council adopts historic preservation ordinance": Ordinance 06-2025 adopted April 7, 2025, creating the Historic Preservation Commission; district centered on downtown.',
      'moorestown.nj.us/712/Historic-Preservation-Commission: certificate of appropriateness application; design guidelines pending adoption (2026).',
      'NJDOT straight-line diagram / Wikipedia "New Jersey Route 38": I-295/Route 38 interchange in Mount Laurel. Wikipedia "New Jersey Turnpike": Exit 4 at Route 73 in Mount Laurel. Wikipedia "County Route 537": becomes Main Street in Moorestown.',
    ],
  },
};

export function getTownLocal(townSlug: string): TownLocal | undefined {
  return townLocal[townSlug];
}
