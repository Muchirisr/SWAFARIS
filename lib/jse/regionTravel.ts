// lib/jse/regionTravel.ts
// Geography layer for the Journey Sequencing Engine (JSE).
// Pure data + pure functions. No DB access: zones are mapped in code by lodge id.
//
// Model:
//   - 15 zones, a road-hours matrix (hours_min / hours_max) for all 105 pairs
//     (91 base pairs + 14 zone-15 cells added when Mara East was split, 2026-10-03).
//   - Planning hours = min + 0.75 * (max - min), computed HERE (Gemini's
//     planning column is ignored).
//   - Tiers (1 <=3h, 2 <=5h, 3 >5h) are for hard caps and wording ONLY.
//     Route scoring must use continuous hours.
//   - Each lodge has an optional access offset in hours (default 0, may be
//     negative) added to its zone's travel time.
//   - UNPLACED lodges stay in the DB but are excluded from generated routes.
//
// Zone 1 anchor (KNOWN LIMITATION): treated as "Nairobi, city-side". Whether the original matrix
// anchored on JKIA or the city centre is unconfirmed. Travelers land at JKIA, which sits on the
// south-east (Mombasa Road) side, so JKIA is likely shorter toward Tsavo/Amboseli and longer toward
// Naivasha/Mara/Nakuru; magnitude unmeasured (guess 0.3-1.0h, i.e. 1-4 points at weight 4).
// Not corrected yet; revisit with measured JKIA readings.

// ---------------------------------------------------------------- zones
// Zone ids are labels, not an ordering: 15 (Mara Central) is a geographic neighbour of 8 and 9.
export type ZoneId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export const ZONES: Record<ZoneId, string> = {
  1: "Nairobi",
  2: "Naivasha",
  3: "Nakuru (incl. Elementaita)",
  4: "Aberdare",
  5: "Laikipia South",
  6: "Laikipia North/West",
  7: "Samburu",
  8: "Mara East (Oloolaimutia/Siana)",
  9: "Mara North/West",
  10: "Amboseli",
  11: "Tsavo West",
  12: "Tsavo East",
  13: "Coast South",
  14: "Coast North",
  15: "Mara Central (Talek)",
};

// ---------------------------------------------------------------- tuning
/** ASSUMPTION (confirm): a leg is never shorter than this, so same-zone legs
 *  and negative offsets cannot produce zero/negative travel. */
export const MIN_LEG_HOURS = 0.5;

const PLANNING_WEIGHT = 0.75; // planning = min + 0.75 * (max - min)

// ---------------------------------------------------------------- matrix
type Row = readonly [ZoneId, ZoneId, number, number]; // from, to, hours_min, hours_max

// Gemini's 91 base pairs (hours only; its planning/confidence columns ignored).
// Zone 15 is NOT in this table: its 14 cells live in ZONE15_CELLS below.
const BASE_MATRIX: ReadonlyArray<Row> = [
  [1, 2, 1.75, 2.75], [1, 3, 2.75, 4.0], [1, 4, 2.5, 3.5], [1, 5, 3.25, 4.5],
  [1, 6, 4.5, 6.0], [1, 7, 5.0, 6.5], [1, 8, 4.5, 6.0], [1, 9, 5.0, 6.5],
  [1, 10, 3.5, 4.5], [1, 11, 4.0, 5.5], [1, 12, 5.0, 6.5], [1, 13, 7.5, 9.5],
  [1, 14, 8.0, 10.0],
  [2, 3, 1.0, 1.5], [2, 4, 2.0, 3.0], [2, 5, 3.0, 4.0], [2, 6, 3.5, 5.0],
  [2, 7, 5.0, 6.5], [2, 8, 4.0, 5.5], [2, 9, 4.25, 5.75], [2, 10, 5.0, 6.5],
  [2, 11, 5.5, 7.0], [2, 12, 6.5, 8.0], [2, 13, 9.0, 11.5], [2, 14, 9.5, 12.0],
  [3, 4, 2.0, 3.0], [3, 5, 2.75, 3.75], [3, 6, 2.75, 4.25], [3, 7, 4.5, 6.0],
  [3, 8, 4.25, 5.75], [3, 9, 4.0, 5.5], [3, 10, 6.0, 7.5], [3, 11, 6.5, 8.0],
  [3, 12, 7.5, 9.5], [3, 13, 10.0, 12.5], [3, 14, 10.5, 13.0],
  [4, 5, 1.0, 1.75], [4, 6, 2.25, 3.5], [4, 7, 2.5, 3.5], [4, 8, 6.0, 7.5],
  [4, 9, 6.25, 7.75], [4, 10, 5.75, 7.25], [4, 11, 6.0, 7.5], [4, 12, 7.25, 9.0],
  [4, 13, 9.5, 12.0], [4, 14, 10.0, 12.5],
  [5, 6, 2.0, 3.25], [5, 7, 1.75, 2.5], [5, 8, 6.5, 8.0], [5, 9, 6.5, 8.0],
  [5, 10, 6.25, 7.75], [5, 11, 6.75, 8.25], [5, 12, 8.0, 9.75],
  [5, 13, 10.25, 12.75], [5, 14, 10.75, 13.25],
  [6, 7, 3.0, 4.5], [6, 8, 7.25, 9.0], [6, 9, 7.0, 8.75], [6, 10, 7.5, 9.25],
  [6, 11, 8.0, 9.75], [6, 12, 9.25, 11.25], [6, 13, 11.5, 14.0], [6, 14, 12.0, 14.5],
  [7, 8, 8.25, 10.25], [7, 9, 8.0, 10.0], [7, 10, 8.0, 10.0], [7, 11, 8.5, 10.5],
  [7, 12, 9.75, 12.0], [7, 13, 12.0, 15.0], [7, 14, 12.5, 15.5],
  [8, 9, 2.0, 3.5], [8, 10, 7.5, 9.5], [8, 11, 8.0, 10.0], [8, 12, 9.25, 11.5],
  [8, 13, 11.5, 14.5], [8, 14, 12.0, 15.0],
  [9, 10, 8.0, 10.0], [9, 11, 8.5, 10.5], [9, 12, 9.75, 12.0],
  [9, 13, 12.0, 15.0], [9, 14, 12.5, 15.5],
  [10, 11, 2.5, 3.75], [10, 12, 3.75, 5.0], [10, 13, 6.0, 7.5], [10, 14, 6.5, 8.0],
  [11, 12, 1.75, 2.75], [11, 13, 4.5, 6.0], [11, 14, 4.75, 6.25],
  [12, 13, 3.25, 4.25], [12, 14, 2.83, 3.75],
  [13, 14, 2.25, 3.5],
];

interface Override {
  from: ZoneId;
  to: ZoneId;
  min: number;
  max: number;
  /** true = not yet confirmed from a primary source (route planner / operator page). */
  provisional?: boolean;
  note?: string;
}

// The 26 researched boundary cells. These REPLACE the base row of the same pair.
const OVERRIDES: ReadonlyArray<Override> = [
  { from: 1, to: 3, min: 2.5, max: 3.5 },
  { from: 1, to: 4, min: 2.5, max: 3.5, provisional: true,
    note: "Operator pages give Nyeri 2.5-3.5h and Mweiga 3.0-3.5h from the city centre. Planning 3.25h (tier 2). Awaiting a Maps reading." },
  { from: 1, to: 6, min: 5.5, max: 7.0 },
  { from: 1, to: 8, min: 4.75, max: 6.0 },
  { from: 1, to: 11, min: 3.5, max: 4.5 },
  { from: 1, to: 12, min: 4.5, max: 5.75, provisional: true,
    note: "2026-10-03: recalibrated. Voi Gate sources cluster at 4.5-6h (2026 guide 4.5-5.5h, operator 5-6h; a 6-8h figure includes stops and was discounted). Tier 3 on every credible reading. Awaiting a real Maps reading." },
  { from: 2, to: 4, min: 3.5, max: 4.5 },
  { from: 2, to: 5, min: 3.0, max: 4.0 },
  { from: 2, to: 7, min: 5.25, max: 6.5 },
  { from: 2, to: 8, min: 4.25, max: 5.5, provisional: true,
    note: "2026-10-03: Maps weekday 9:00 about 3.75-4.5h, lifted to match the Nairobi anchor. Triangulated, not measured. Tier 3." },
  { from: 2, to: 9, min: 4.75, max: 6.0, provisional: true,
    note: "Mara East cell + 0.5h (conservancy side). Thin evidence; Fairmont is mostly reached by air." },
  { from: 3, to: 4, min: 3.0, max: 3.75 },
  { from: 3, to: 5, min: 2.75, max: 3.75 },
  { from: 3, to: 6, min: 4.75, max: 6.25 },
  { from: 3, to: 7, min: 4.5, max: 5.5 },
  { from: 3, to: 8, min: 4.5, max: 6.0, provisional: true,
    note: "2026-10-03: Maps weekday 9:00 about 4.07-5.0h, same lift. Mau Narok route. Tier 3." },
  { from: 3, to: 9, min: 5.0, max: 6.5, provisional: true,
    note: "Mara East cell + 0.5h. Thin evidence." },
  { from: 4, to: 6, min: 3.0, max: 4.25 },
  { from: 4, to: 7, min: 3.0, max: 4.0 },
  { from: 5, to: 6, min: 2.0, max: 3.0 },
  { from: 8, to: 9, min: 2.0, max: 3.5, provisional: true },
  { from: 10, to: 11, min: 3.0, max: 4.0, provisional: true },
  { from: 11, to: 13, min: 5.0, max: 5.5 },
  { from: 11, to: 14, min: 5.25, max: 6.25 },
  { from: 12, to: 14, min: 3.25, max: 4.0 },
  { from: 13, to: 14, min: 3.0, max: 4.0 },
];

// Zone 15 split from zone 8 on 2026-10-03 (founder-approved, 15 zones / 105 pairs).
// DERIVED, not measured: each cell = the matching zone-8 cell + 0.5h, the Talek-vs-Sekenani
// gate gap. The two intra-Mara cells are weakly sourced. All REQUIRES_VERIFICATION.
const Z15 = "Derived: zone-8 cell + 0.5h (Talek gate ~0.5h beyond Sekenani). Not measured.";
const ZONE15_CELLS: ReadonlyArray<Override> = [
  { from: 1, to: 15, min: 5.25, max: 6.5, provisional: true, note: Z15 },
  { from: 2, to: 15, min: 4.75, max: 6.0, provisional: true, note: Z15 },
  { from: 3, to: 15, min: 5.0, max: 6.5, provisional: true, note: Z15 },
  { from: 4, to: 15, min: 6.5, max: 8.0, provisional: true, note: Z15 },
  { from: 5, to: 15, min: 7.0, max: 8.5, provisional: true, note: Z15 },
  { from: 6, to: 15, min: 7.75, max: 9.5, provisional: true, note: Z15 },
  { from: 7, to: 15, min: 8.75, max: 10.75, provisional: true, note: Z15 },
  { from: 8, to: 15, min: 1.0, max: 2.0, provisional: true,
    note: "Eastern boundary to Talek side, inside the reserve. Weak sources." },
  { from: 9, to: 15, min: 1.0, max: 2.0, provisional: true,
    note: "Talek side to Olare Orok/Aitong conservancies. Weak sources." },
  { from: 10, to: 15, min: 8.0, max: 10.0, provisional: true, note: Z15 },
  { from: 11, to: 15, min: 8.5, max: 10.5, provisional: true, note: Z15 },
  { from: 12, to: 15, min: 9.75, max: 12.0, provisional: true, note: Z15 },
  { from: 13, to: 15, min: 12.0, max: 15.0, provisional: true, note: Z15 },
  { from: 14, to: 15, min: 12.5, max: 15.5, provisional: true,
    note: Z15 + " Ties MAX_LEG_HOURS exactly (14.75h)." },
];

export interface ZoneLeg {
  min: number;
  max: number;
  planning: number;
  tier: 1 | 2 | 3;
  source: "base" | "researched" | "derived";
  provisional: boolean;
  note?: string;
}

export function planningHours(min: number, max: number): number {
  return min + PLANNING_WEIGHT * (max - min);
}

/** Tiers: 1 up to 3h, 2 up to 5h, 3 above. Caps and wording ONLY, never scoring. */
export function tierOf(hours: number): 1 | 2 | 3 {
  if (hours <= 3) return 1;
  if (hours <= 5) return 2;
  return 3;
}

const key = (a: ZoneId, b: ZoneId) => (a < b ? `${a}-${b}` : `${b}-${a}`);

const MATRIX: Map<string, ZoneLeg> = (() => {
  const m = new Map<string, ZoneLeg>();
  for (const [a, b, min, max] of BASE_MATRIX) {
    const planning = planningHours(min, max);
    m.set(key(a, b), { min, max, planning, tier: tierOf(planning), source: "base", provisional: false });
  }
  for (const o of OVERRIDES) {
    const k = key(o.from, o.to);
    if (!m.has(k)) throw new Error(`regionTravel: override for unknown pair ${k}`);
    const planning = planningHours(o.min, o.max);
    m.set(k, {
      min: o.min, max: o.max, planning, tier: tierOf(planning),
      source: "researched", provisional: o.provisional ?? false, note: o.note,
    });
  }
  for (const o of ZONE15_CELLS) {
    const planning = planningHours(o.min, o.max);
    m.set(key(o.from, o.to), {
      min: o.min, max: o.max, planning, tier: tierOf(planning),
      source: "derived", provisional: o.provisional ?? false, note: o.note,
    });
  }
  return m;
})();

// Completeness check: adding a zone silently risks a missing pair that would only crash at runtime.
(() => {
  const ids = Object.keys(ZONES).map(Number) as ZoneId[];
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++)
      if (!MATRIX.has(key(ids[i], ids[j])))
        throw new Error(`regionTravel: missing matrix pair ${ids[i]}-${ids[j]}`);
})();

/** Zone-to-zone road leg. Same zone returns zero hours (offsets and MIN_LEG_HOURS apply in legHours). */
export function zoneLeg(a: ZoneId, b: ZoneId): ZoneLeg {
  if (a === b) return { min: 0, max: 0, planning: 0, tier: 1, source: "base", provisional: false };
  const leg = MATRIX.get(key(a, b));
  if (!leg) throw new Error(`regionTravel: no matrix entry for zones ${a}-${b}`);
  return leg;
}

// ---------------------------------------------------------------- lodges
export type ZoneAssignment = ZoneId | "UNPLACED";

interface LodgePlacement {
  zone: ZoneAssignment;
  /** Hours added to this lodge's zone travel time. Default 0; may be negative. */
  offset?: number;
  /** Offset is a placeholder (0) until measured. */
  requiresVerification?: boolean;
}

const V = true; // shorthand: offset REQUIRES_VERIFICATION

export const LODGE_PLACEMENT: Record<string, LodgePlacement> = {
  // Aberdare (4)
  "aberdare-country-club": { zone: 4 }, "bantu-africa-resort": { zone: 4 },
  "le-pristine-hotel": { zone: 4 }, "outspan-hotel-nyeri": { zone: 4 },
  "rhino-watch-safari-lodge": { zone: 4 }, "treetops-lodge": { zone: 4 },
  "white-rhino-hotel": { zone: 4 },
  // Amboseli (10)
  "kibo-safari-camp": { zone: 10 }, "little-amanya-camp": { zone: 10 },
  "amboseli-sopa-lodge": { zone: 10 }, "nyati-safari-camp": { zone: 10 },
  "ol-tukai-lodge": { zone: 10 }, "penety-amboseli-resort": { zone: 10 },
  "sentrim-amboseli-lodge": { zone: 10 },
  // Coast South (13)
  "almanara-luxury-boutique-hotel-diani": { zone: 13 },
  "baobab-beach-resort-spa-diani": { zone: 13 },
  "diani-sea-resort-diani": { zone: 13 }, "galu-ecolodge-diani": { zone: 13 },
  "papillon-lagoon-reef-hotel-diani": { zone: 13 },
  // Coast North (14)
  "eco-villas-watamu-watamu": { zone: 14 }, "hemingways-watamu-watamu": { zone: 14 },
  "prideinn-flamingo-beach-resort-spa-mombasa": { zone: 14, requiresVerification: V },
  "severin-sea-lodge-mombasa": { zone: 14, requiresVerification: V },
  "travellers-beach-hotel-spa-mombasa": { zone: 14, requiresVerification: V },
  // Kilifi County, between Mombasa and Watamu: judgment placements, offsets are 0 placeholders (founder-approved 2026-12-28)
  "cardamom-house-kilifi": { zone: 14, requiresVerification: V },
  "mnarani-beach-club-kilifi": { zone: 14, requiresVerification: V },
  // UNPLACED: in the DB, excluded from generated routes
  "delta-dunes-malindi": { zone: "UNPLACED" },
  "manda-bay-island-resort-lamu": { zone: "UNPLACED" },
  // Laikipia South (5)
  "borana-lodge": { zone: 5, requiresVerification: V },
  "laragai-house": { zone: 5, requiresVerification: V },
  "lewa-wilderness": { zone: 5, requiresVerification: V },
  "sirai-house": { zone: 5, requiresVerification: V }, // Borana Conservancy, NOT Lewa
  "villa-napaiyan": { zone: 5 }, "ol-pejeta-safari-cottages": { zone: 5 },
  // Laikipia North/West (6)
  "loisaba-tented-camp": { zone: 6 }, "ol-malo": { zone: 6 },
  // Suyian: reached via Rumuruti, ~1.5h closer than the Loisaba (via Nanyuki) anchor
  // for southern/western origins. SIMPLIFICATION (founder-accepted): one scalar
  // offset also applies to legs toward Samburu/Laikipia South, where it understates travel.
  "suyian-lodge": { zone: 6, offset: -1.5 },
  // Mara East (8): Oloolaimutia / Siana eastern boundary
  "swafaris_ke_mara_explore_nature_001": { zone: 8 }, "swafaris_ke_mara_lenchada_002": { zone: 8 },
  // Olderkesi Conservancy, south-east border, gate Oloolaimutia: judgment placement (founder-approved 2026-12-28)
  "instinct-of-the-mara": { zone: 8, requiresVerification: V },
  "alama-camp-mara": { zone: 8 }, "enchoro-wildlife-camp": { zone: 8 },
  "enkorok-mara-camp": { zone: 8 }, "entumoto-safari-camp": { zone: 8 },
  "mara-olodare-camp": { zone: 8 },
  // Mara Central (15): Talek side. Entim is a judgment placement (DB lists Sekenani and Talek gates).
  "entim-mara-camp": { zone: 15 }, "mara-intrepids": { zone: 15 },
  "zebra-plains-mara-camp": { zone: 15 },
  // Naboisho Conservancy, Ol Seki airstrip: judgment placement, closest anchor looks like Talek (founder-approved 2026-12-28)
  "hemingways-ol-seki-mara": { zone: 15, requiresVerification: V },
  // Mara North/West (9)
  "fairmont-mara-safari-club": { zone: 9 }, "mahali-mzuri": { zone: 9 },
  // Mara North Conservancy: same zone as Mahali Mzuri (founder-approved 2026-12-28)
  "hemingways-river-camp-mara": { zone: 9 },
  // Nairobi (1)
  "argyle-grand-hotel-nairobi": { zone: 1 }, "tamarind-tree-hotel-nairobi": { zone: 1 },
  "villa-rosa-kempinski-nairobi": { zone: 1 }, "hemingways-nairobi": { zone: 1 },
  // Karen / Langata, same zone as Hemingways Nairobi (founder-approved 2026-12-28)
  "hemingways-eden-residence": { zone: 1 },
  // Naivasha (2)
  "avian-court-hotel": { zone: 2 }, "blooming-suites": { zone: 2 },
  "elmer-resort-and-spa-naivasha": { zone: 2 }, "enashipai-resort-and-spa": { zone: 2 },
  "hotel-chambai-safari": { zone: 2 }, "the-watch-tower-sanctuary-farm": { zone: 2 },
  // Nakuru (3)
  "buraha-zenoni-hotel-and-resort": { zone: 3 }, "hillcourt-resort-and-spa": { zone: 3 },
  "lake-nakuru-lodge": { zone: 3 }, "sawela-capella-lodge": { zone: 3 },
  "the-cliff": { zone: 3 },
  // Samburu (7)
  "ashnil-samburu-camp": { zone: 7 }, "elephant-bedroom-camp": { zone: 7 },
  "saruni-samburu": { zone: 7 }, "soroi-larsens-camp": { zone: 7 },
  // Tsavo West (11) / Tsavo East (12)
  "kilaguni-serena-safari-lodge": { zone: 11 }, "severin-safari-camp": { zone: 11 },
  "salt-lick-safari-lodge": { zone: 12, requiresVerification: V }, // moved from Tsavo West; Taita Hills sits off the Voi anchor
  "voi-wildlife-lodge": { zone: 12 },
  // Mbulia Conservancy, about a 3-hour game drive from Kilaguni airstrip: offset is a 0 placeholder until measured
  "kipalo-hills": { zone: 11, requiresVerification: V },
};

/** Zone for a lodge id, or null if UNPLACED / not in the map. */
export function zoneOf(lodgeId: string): ZoneId | null {
  const p = LODGE_PLACEMENT[lodgeId];
  if (!p || p.zone === "UNPLACED") return null;
  return p.zone;
}

/** True when the lodge may appear in a generated route. */
export function isRoutable(lodgeId: string): boolean {
  return zoneOf(lodgeId) !== null;
}

export function offsetOf(lodgeId: string): number {
  return LODGE_PLACEMENT[lodgeId]?.offset ?? 0;
}

/** Lodge ids whose offset is a 0 placeholder awaiting a measured value. */
export const OFFSETS_REQUIRING_VERIFICATION: string[] = Object.entries(LODGE_PLACEMENT)
  .filter(([, p]) => p.requiresVerification)
  .map(([id]) => id);

export interface LodgeLeg {
  hours: number;      // continuous planning hours for scoring
  tier: 1 | 2 | 3;    // for hard caps and wording only
  provisional: boolean;
}

/**
 * Road hours between two lodges: zone planning hours + both lodges' offsets,
 * floored at MIN_LEG_HOURS. Returns null if either lodge is unplaced.
 */
export function legHours(fromId: string, toId: string): LodgeLeg | null {
  const za = zoneOf(fromId);
  const zb = zoneOf(toId);
  if (za === null || zb === null) return null;
  const leg = zoneLeg(za, zb);
  const hours = Math.max(MIN_LEG_HOURS, leg.planning + offsetOf(fromId) + offsetOf(toId));
  return { hours, tier: tierOf(hours), provisional: leg.provisional };
}

// ---------------------------------------------------------------- regions
/**
 * Destination regions: zones that a traveler experiences as one place (Mara East, Central and North
 * are all "the Mara"). The JSE caps lodges per region and never revisits a region after leaving it.
 * Typed as Record<ZoneId, ...> so adding a zone without a region is a compile error.
 */
export type RegionId =
  | "Nairobi" | "Naivasha" | "Nakuru" | "Aberdare" | "Laikipia"
  | "Samburu" | "Mara" | "Amboseli" | "Tsavo" | "Coast";

const REGION_OF_ZONE: Record<ZoneId, RegionId> = {
  1: "Nairobi", 2: "Naivasha", 3: "Nakuru", 4: "Aberdare",
  5: "Laikipia", 6: "Laikipia", 7: "Samburu",
  8: "Mara", 9: "Mara", 15: "Mara",
  10: "Amboseli", 11: "Tsavo", 12: "Tsavo",
  13: "Coast", 14: "Coast",
};

export function regionOfZone(zone: ZoneId): RegionId {
  return REGION_OF_ZONE[zone];
}

// ---------------------------------------------------------------- arrival leg
/** The traveler is assumed to land in Nairobi (JKIA); the arrival leg runs from this zone. */
export const ARRIVAL_ZONE: ZoneId = 1;

/**
 * Road hours from the Nairobi anchor to a lodge, priced like any other leg so a route cannot
 * start in a far zone for free. A first stop in Nairobi costs 0 (no MIN_LEG_HOURS floor here:
 * the airport transfer is not counted). Returns null if the lodge is unplaced.
 * The departure leg is NOT modeled.
 */
export function arrivalLegHours(toId: string): LodgeLeg | null {
  const z = zoneOf(toId);
  if (z === null) return null;
  const leg = zoneLeg(ARRIVAL_ZONE, z);
  const hours = Math.max(0, leg.planning + offsetOf(toId));
  return { hours, tier: tierOf(hours), provisional: leg.provisional };
}

// ---------------------------------------------------------------- exports for tests/audits
export const __testing = { BASE_MATRIX, OVERRIDES, ZONE15_CELLS, MATRIX };
