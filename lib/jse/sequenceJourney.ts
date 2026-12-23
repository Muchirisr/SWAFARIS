// lib/jse/sequenceJourney.ts
// Journey Sequencing Engine (JSE): arranges compatible lodges into journey acts,
// now geography-aware. Picks a ROUTE (a lodge per act) by trading compatibility
// against road travel, instead of taking the best-scoring lodge per act in isolation.
//
// Hard rules (lifted ONLY if no route exists, in this order):
//   1. at most 1 long (tier-3) road leg per route (2 on trips of 10+ days). The arrival leg
//      (Nairobi to the first lodge) counts toward this cap.
//   2. each zone appears at most once per route. If that is impossible, a zone may repeat ONLY
//      in consecutive stops (two lodges in one region stay together, never split by another region).
//   3. at most MAX_LODGES_PER_REGION (2) lodges per destination region (the Mara is one region across
//      zones 8, 9 and 15), and a region is never revisited after leaving it.
//   4. no doubling back: see doublesBack(). Never Naivasha > Nairobi > Nakuru.
//   5. budget band: no lodge more than MAX_TIERS_ABOVE_BUDGET (1) tier above, or more than
//      MAX_TIERS_BELOW_BUDGET (2) tiers below, the traveler's stated budget. Value sees Value + Mid-range;
//      Mid-range sees Value..Premium; Premium sees Value..Luxury; Luxury sees Mid-range..Ultra Luxury; Ultra Luxury
//      sees Premium..Ultra Luxury. (Founder rule: over-budget protects the traveler's wallet, under-budget
//      keeps the promise of the tier they pay for, in the under-promise, over-deliver spirit.) A lodge with
//      an unknown tier is excluded and logged. Lifted LAST of all, and the route is flagged.
// Never lifted: no single leg longer than MAX_LEG_HOURS, a zone is never revisited after leaving it,
// and Nairobi (the gateway zone) lodges may only be the FIRST stop.
//
// Objective for a route (higher is better):
//   sum(lodge score - act-fit penalty)
//   - TRAVEL_WEIGHT * sum(leg planning hours, including the arrival leg)   (continuous hours, never tiers)
//   - SAME_ZONE_PENALTY * (consecutive stops in the same zone; only matters if rule 2 was lifted)
// Tiers are used only for hard caps and wording.
//
// Arrival: the traveler is assumed to land in Nairobi (JKIA). The Nairobi-to-first-lodge leg is
// priced like any other leg (hours, tier-3 cap, MAX_LEG_HOURS, provisional flag), so a route cannot
// start in a far zone for free. The departure leg is NOT modeled.
//
// Gateway night: a Nairobi lodge as the first stop is a 1-night gateway stay (GATEWAY_STAY_DAYS).
// It still counts as a stop; the days it frees go to the other stops, climax first.
//
// STM -> SME stay untouched; this file keeps the public `sequenceJourney` signature
// (extra options are optional) so lib/sre/buildBlueprint.ts needs no change.

import type { TravelerProfile } from "@/types/stm";
import type { Lodge } from "@/types/edf";
import type { CompatibilityScore } from "@/types/sme";
import type { JourneyAct, JourneySequence, JourneySequenceEntry } from "@/types/jse";
import type { JourneyRole } from "@/types/common";
import { ARRIVAL_ZONE, arrivalLegHours, legHours, regionOfZone, zoneOf, type ZoneId } from "@/lib/jse/regionTravel";
import { BUDGET_TIERS, budgetTierIndex } from "@/lib/ontology/vocabulary";

const ACT_ORDER: JourneyAct[] = ["arrival", "immersion", "climax", "reflection", "farewell"];

export const ROLE_TO_ACT: Record<JourneyRole, JourneyAct> = {
  "Opening Immersion": "arrival",
  "Adventure Peak": "immersion",
  "Safari Climax": "climax",
  "Mid-Journey Transition": "immersion",
  "Reflection": "reflection",
  "Recovery": "reflection",
  "Grand Finale": "farewell",
};

const TRIP_DURATION_DAYS: Record<string, number> = {
  "3-5 Days": 4, "6-8 Days": 7, "9-12 Days": 10, "13+ Days": 13,
};

const ARC_WORD: Record<JourneyAct, string> = {
  arrival: "Arrive", immersion: "Discover", climax: "Experience", reflection: "Reflect", farewell: "Return",
};

// ------------------------------------------------------------------ tuning
// Score-point values (SME scores are 0-100). Starting values, to be tuned with the
// persona comparison script - NOT researched data.
const NEIGHBOR_ACT_PENALTY = 8;    // lodge's native act is one step from the slot's act
const EXTRA_ACT_STEP_PENALTY = 20; // each further step (keeps routes always buildable)
const TRAVEL_WEIGHT = 3;           // points lost per planning hour on the road (4 -> 3 on 2026-10-06: sweep on the corrected lodge pool)
export const MAX_TIERS_ABOVE_BUDGET = 1;  // founder rule (2026-10-07): a lodge may sit at most 1 tier above the stated budget
export const MAX_TIERS_BELOW_BUDGET = 2;  // founder rule (2026-10-08): and at most 2 tiers below it
export const MAX_LODGES_PER_REGION = 2;   // founder rule: no more than 2 lodges in one destination region per route
const SAME_ZONE_PENALTY = 10;      // only applies when consecutive same-zone stops are allowed
const CANDIDATES_PER_ZONE = 3;     // per act slot, keep the best N lodges per zone
const BEAM_WIDTH = 400;            // distinct zone-sequence partial routes kept per step
const DEFAULT_MAX_ROUTES = 5;
export const DETOUR_SLACK_HOURS = 2.0;    // doubling back must cost MORE than this to be rejected (untuned starting value)
export const GATEWAY_STAY_DAYS = 1;       // a Nairobi first stop is a one-night gateway stay

/**
 * Hard ceiling on any single road leg, in planning hours. Founder intent: a safety ceiling that
 * must NOT limit a real journey. 14.75h is the longest zone pair in the matrix today (Samburu,
 * Mara North/West or Mara Central to Coast North). Lowering it makes long inland-to-coast road
 * legs unreachable (14.25 would block those three pairs; 14.0 would also block Mara East to Coast
 * North). Any future increase to a 14.75h cell needs this raised. Never lifted by the search.
 */
export const MAX_LEG_HOURS = 14.75;

const SLOW_PACE_BELOW = 34;       // same bucket edge as buildCompass (journeyPace < 34 = "Slow")
const HIGH_RECOVERY_FROM = 67;    // same bucket edge as buildCompass (recoveryNeed >= 67 = "Deep Renewal")
const MIN_STOPS = 2;
const MAX_STOPS = 5;
const MIN_STAY_DAYS = 2;
const SLOW_MIN_STAY_DAYS = 3;

/** Which acts a journey of N stops covers, in order. Order arrival -> farewell never breaks. */
function actsForStops(stops: number, profile: TravelerProfile): JourneyAct[] {
  switch (stops) {
    case 2: return ["arrival", "climax"];
    case 3: return ["arrival", "climax", "farewell"];
    case 4:
      return profile.dimensions.recoveryNeed >= HIGH_RECOVERY_FROM
        ? ["arrival", "climax", "reflection", "farewell"]
        : ["arrival", "immersion", "climax", "farewell"];
    default: return ACT_ORDER;
  }
}

const ACT_PRIORITY_FOR_EXTRA_DAYS: JourneyAct[] = ["climax", "immersion", "reflection", "arrival", "farewell"];

function pickTheme(profile: TravelerProfile): string {
  if (profile.dimensions.recoveryNeed > 70) return "From exhaustion to wonder.";
  if (profile.dimensions.travelIntention > 70) return "From curiosity to discovery.";
  return "From routine to remembering.";
}

// ------------------------------------------------------------------ stop count
export interface StopRange {
  min: number;
  max: number;
  /** Default stop count; going above it triggers a fatigue note. */
  recommended: number;
  totalDays: number;
  minStayDays: number;
}

/** Stops range from 2 to floor(days / 2), capped at 5. Recommended uses the pace-based minimum stay. */
export function getStopRange(profile: TravelerProfile): StopRange {
  const totalDays = TRIP_DURATION_DAYS[profile.tripDuration] ?? 7;
  const minStayDays = profile.dimensions.journeyPace < SLOW_PACE_BELOW ? SLOW_MIN_STAY_DAYS : MIN_STAY_DAYS;
  const max = Math.min(MAX_STOPS, Math.max(MIN_STOPS, Math.floor(totalDays / MIN_STAY_DAYS)));
  const recommended = Math.min(max, Math.max(MIN_STOPS, Math.floor(totalDays / minStayDays)));
  return { min: MIN_STOPS, max, recommended, totalDays, minStayDays };
}

// ------------------------------------------------------------------ types
export interface SequenceOptions {
  /** Requested stop count; clamped into getStopRange(). Defaults to the recommended count. */
  stops?: number;
  /** Signatures (zone sequences) already shown to the traveler; routes with these are skipped (re-do). */
  excludeSignatures?: string[];
  /** How many ranked routes to return. Default 5. */
  maxRoutes?: number;
  /** Override TRAVEL_WEIGHT (score points lost per road hour). For tuning scripts only; leave unset in the app. */
  travelWeight?: number;
  /** Override NEIGHBOR_ACT_PENALTY (lodge's native act one step from the slot). Tuning scripts only. */
  neighborActPenalty?: number;
  /** Override EXTRA_ACT_STEP_PENALTY (each further step). Tuning scripts only. */
  extraActStepPenalty?: number;
}

export interface RouteLeg {
  fromLodgeId: string;
  toLodgeId: string;
  hours: number;       // continuous planning hours
  tier: 1 | 2 | 3;     // wording / caps only
  provisional: boolean;
}

/** The Nairobi-to-first-lodge leg. Priced and counted toward the long-leg cap, but kept apart from `legs`. */
export interface ArrivalLeg {
  toLodgeId: string;
  hours: number;
  tier: 1 | 2 | 3;
  provisional: boolean;
}

export interface RankedRoute {
  sequence: JourneySequence;
  /** Zone sequence, e.g. "1>10>4". Used to keep re-do routes distinct. */
  signature: string;
  stops: number;
  /** Legs between stops only: legs[i] runs from stop i to stop i+1. The arrival leg is separate. */
  legs: RouteLeg[];
  /** Nairobi to the first lodge. */
  arrivalLeg: ArrivalLeg;
  /** Road hours between stops only (arrival excluded). */
  totalRoadHours: number;
  /** Road hours between stops plus the arrival leg. */
  totalRoadHoursWithArrival: number;
  /** True when the first stop is a Nairobi lodge, kept to a one-night gateway stay. */
  gatewayNight: boolean;
  /** Set when stops exceed the recommended count for this trip length and pace. */
  fatigueNote: string | null;
  usesProvisionalLegs: boolean;
  /** True when the long-leg cap had to be lifted to find any route. */
  longLegCapRelaxed: boolean;
  /** True when "each zone at most once" had to be eased: a zone repeats, but only in consecutive stops. */
  zoneRuleRelaxed: boolean;
  /** True when the no-doubling-back rule had to be lifted to find any route (last resort). */
  backtrackRuleRelaxed: boolean;
  /** True when the per-region cap / no-revisit-region rule had to be lifted to find any route. */
  regionRuleRelaxed: boolean;
  /** True when the budget band had to be lifted: some lodge sits outside 1 tier above to 2 tiers below the stated budget. */
  budgetRuleRelaxed: boolean;
  /** Internal ranking value; never expose to the traveler. */
  objective: number;
}

// ------------------------------------------------------------------ search
interface Candidate { lodgeId: string; zone: ZoneId; value: number }
interface Partial {
  picks: Candidate[];
  value: number;
  tier3: number;
  provisional: boolean;
  key: string;      // zone sequence
  tieKey: string;   // lodge ids, for deterministic tie-breaks
}

interface ActPenalties { neighbor: number; extra: number }

function actPenalty(native: JourneyAct, slot: JourneyAct, pen: ActPenalties): number {
  const d = Math.abs(ACT_ORDER.indexOf(native) - ACT_ORDER.indexOf(slot));
  if (d === 0) return 0;
  return pen.neighbor + pen.extra * (d - 1);
}

/**
 * Doubling back: going A -> B -> C where C is NEARER to A than B is (you went past C and came
 * back), and routing via B costs more than DETOUR_SLACK_HOURS over going A -> C directly.
 * Hours are planning hours. A one-way circuit (Nairobi > Amboseli > Tsavo West) is NOT doubling
 * back, because there C is not nearer to A than B is, however long the triangle's detour.
 */
export function doublesBack(hoursAB: number, hoursBC: number, hoursAC: number): boolean {
  return hoursAC < hoursAB && hoursAB + hoursBC - hoursAC > DETOUR_SLACK_HOURS;
}

const warnedTiers = new Set<string>();
function warnUnknownTier(what: string, tier: string): void {
  const key = `${what}:${tier}`;
  if (warnedTiers.has(key)) return;
  warnedTiers.add(key);
  console.error(`[JSE] ${what} has budgetTier "${tier}", outside the budget scale. Run scripts/sme-vocabulary-audit.ts and fix the data.`);
}

function candidatesForAct(
  act: JourneyAct, eligible: CompatibilityScore[], lodgeMap: Map<string, Lodge>, allowGateway: boolean,
  pen: ActPenalties
): Candidate[] {
  const byZone = new Map<ZoneId, Candidate[]>();
  for (const s of eligible) {
    const zone = zoneOf(s.lodgeId)!;
    if (zone === ARRIVAL_ZONE && !allowGateway) continue; // Nairobi lodges: first stop only
    const native = ROLE_TO_ACT[lodgeMap.get(s.lodgeId)!.experienceDNA.journeyRole];
    const c: Candidate = { lodgeId: s.lodgeId, zone, value: s.score - actPenalty(native, act, pen) };
    const list = byZone.get(zone) ?? [];
    list.push(c);
    byZone.set(zone, list);
  }
  const out: Candidate[] = [];
  for (const list of byZone.values()) {
    list.sort((a, b) => b.value - a.value || a.lodgeId.localeCompare(b.lodgeId));
    out.push(...list.slice(0, CANDIDATES_PER_ZONE));
  }
  return out;
}

function search(
  slotCandidates: Candidate[][], maxTier3: number, zonesOnce: boolean, travelWeight: number,
  noBacktrack: boolean, regionRule: boolean
): Partial[] {
  // zonesOnce=true: a zone may appear once. false: a zone may repeat only immediately after itself (never revisited).
  let beam: Partial[] = [{ picks: [], value: 0, tier3: 0, provisional: false, key: "", tieKey: "" }];

  for (const candidates of slotCandidates) {
    const next = new Map<string, Partial>(); // best partial per zone sequence
    for (const p of beam) {
      const prev = p.picks[p.picks.length - 1];
      for (const c of candidates) {
        if (p.picks.some((x) => x.lodgeId === c.lodgeId)) continue;
        if (p.picks.some((x) => x.zone === c.zone) && (zonesOnce || prev.zone !== c.zone)) continue;
        if (regionRule) {
          // At most MAX_LODGES_PER_REGION lodges per destination region, and a region is never
          // revisited after leaving it (two lodges of one region stay together).
          const region = regionOfZone(c.zone);
          const sameRegion = p.picks.filter((x) => regionOfZone(x.zone) === region);
          if (sameRegion.length >= MAX_LODGES_PER_REGION) continue;
          if (sameRegion.length > 0 && regionOfZone(prev.zone) !== region) continue;
        }
        let value = p.value + c.value;
        let tier3 = p.tier3;
        let provisional = p.provisional;
        if (prev) {
          const leg = legHours(prev.lodgeId, c.lodgeId);
          if (!leg) continue; // unplaced lodge: never routable
          if (leg.hours > MAX_LEG_HOURS) continue; // hard ceiling, never lifted
          if (noBacktrack) {
            // The previous two stops (or Nairobi arrival and the first stop) against this one.
            let hoursAB: number;
            let hoursAC: number;
            if (p.picks.length >= 2) {
              const a = p.picks[p.picks.length - 2];
              hoursAB = legHours(a.lodgeId, prev.lodgeId)!.hours;
              hoursAC = legHours(a.lodgeId, c.lodgeId)!.hours;
            } else {
              hoursAB = arrivalLegHours(prev.lodgeId)!.hours;
              hoursAC = arrivalLegHours(c.lodgeId)!.hours;
            }
            if (doublesBack(hoursAB, leg.hours, hoursAC)) continue;
          }
          if (leg.tier === 3) tier3 += 1;
          if (tier3 > maxTier3) continue;
          value -= travelWeight * leg.hours;
          if (prev.zone === c.zone) value -= SAME_ZONE_PENALTY;
          provisional = provisional || leg.provisional;
        } else {
          // First stop: price the arrival leg from Nairobi like any other leg.
          const arrival = arrivalLegHours(c.lodgeId);
          if (!arrival) continue; // unplaced lodge: never routable
          if (arrival.hours > MAX_LEG_HOURS) continue; // hard ceiling, never lifted
          if (arrival.tier === 3) tier3 += 1;
          if (tier3 > maxTier3) continue;
          value -= travelWeight * arrival.hours;
          provisional = provisional || arrival.provisional;
        }
        const key = p.key ? `${p.key}>${c.zone}` : `${c.zone}`;
        const tieKey = p.tieKey ? `${p.tieKey}|${c.lodgeId}` : c.lodgeId;
        const cand: Partial = { picks: [...p.picks, c], value, tier3, provisional, key, tieKey };
        const cur = next.get(key);
        if (!cur || value > cur.value || (value === cur.value && tieKey < cur.tieKey)) next.set(key, cand);
      }
    }
    beam = [...next.values()]
      .sort((a, b) => b.value - a.value || a.tieKey.localeCompare(b.tieKey))
      .slice(0, BEAM_WIDTH);
    if (beam.length === 0) return [];
  }
  return beam;
}

// ------------------------------------------------------------------ days
/**
 * Every stop gets the minimum stay (or less only if the trip cannot afford it); extra days go to the
 * climax first. A Nairobi gateway first stop is fixed at GATEWAY_STAY_DAYS and takes no extra days.
 */
function allocateDays(acts: JourneyAct[], totalDays: number, minStay: number, gatewayFirst: boolean): number[] {
  const n = acts.length;
  const lens = new Array<number>(n).fill(0);
  let days = totalDays;
  let start = 0;
  if (gatewayFirst && n > 1) {
    lens[0] = GATEWAY_STAY_DAYS;
    days -= GATEWAY_STAY_DAYS;
    start = 1;
  }
  const m = n - start;
  const base = Math.min(minStay, Math.floor(days / m));
  for (let i = start; i < n; i++) lens[i] = base;
  let left = days - base * m;
  const order = acts
    .map((_, i) => i)
    .filter((i) => i >= start)
    .sort((i, j) => ACT_PRIORITY_FOR_EXTRA_DAYS.indexOf(acts[i]) - ACT_PRIORITY_FOR_EXTRA_DAYS.indexOf(acts[j]));
  for (let k = 0; left > 0; k++, left--) lens[order[k % order.length]] += 1;
  return lens;
}

// ------------------------------------------------------------------ public API
export function rankJourneyRoutes(
  profile: TravelerProfile,
  scores: CompatibilityScore[],
  lodges: Lodge[],
  options: SequenceOptions = {}
): RankedRoute[] {
  const lodgeMap = new Map(lodges.map((l) => [l.id, l]));
  const eligible = scores
    .filter((s) => s.tier !== "excluded" && lodgeMap.has(s.lodgeId) && zoneOf(s.lodgeId) !== null)
    .sort((a, b) => b.score - a.score || a.lodgeId.localeCompare(b.lodgeId));
  if (eligible.length === 0) return [];

  // Budget pool: keep lodges within the traveler's budget band (1 tier above to 2 tiers below).
  const budgetIdx = budgetTierIndex(String(profile.budgetTier));
  if (budgetIdx < 0) warnUnknownTier("traveler profile", String(profile.budgetTier));
    const topIdx = BUDGET_TIERS.length - 1; // the top tier has no price ceiling
  const budgetPool = budgetIdx < 0
    ? eligible
    : eligible.filter((s) => {
        const tier = String(lodgeMap.get(s.lodgeId)!.budgetTier);
        const idx = budgetTierIndex(tier);
        if (idx < 0) { warnUnknownTier(`lodge ${s.lodgeId}`, tier); return false; }
                // The top tier has no price ceiling, so only travellers who chose it are shown those lodges.
        if (idx === topIdx && budgetIdx < topIdx) return false;
        return idx - budgetIdx <= MAX_TIERS_ABOVE_BUDGET && budgetIdx - idx <= MAX_TIERS_BELOW_BUDGET;
      });

  const range = getStopRange(profile);
  const stops = Math.min(range.max, Math.max(range.min, Math.round(options.stops ?? range.recommended)));
  const acts = actsForStops(stops, profile);
  const pen: ActPenalties = {
    neighbor: options.neighborActPenalty ?? NEIGHBOR_ACT_PENALTY,
    extra: options.extraActStepPenalty ?? EXTRA_ACT_STEP_PENALTY,
  };

  // Strictest first. Order of lifting when no route exists: long-leg cap, zone rule, region rule,
  // no-doubling-back, and the budget rule LAST. Never lifted: MAX_LEG_HOURS, "no revisiting a zone
  // after leaving it", and Nairobi lodges only as the first stop.
  // Any lodge set that works scattered also works grouped by zone, so grouped repeats are always
  // reachable and no scattered fallback is needed.
  const travelWeight = options.travelWeight ?? TRAVEL_WEIGHT;
  const cap = range.totalDays >= 10 ? 2 : 1;
  const attempts = [
    { zonesOnce: true, cap, zoneRelaxed: false, capRelaxed: false },
    { zonesOnce: true, cap: Number.POSITIVE_INFINITY, zoneRelaxed: false, capRelaxed: true },
    { zonesOnce: false, cap, zoneRelaxed: true, capRelaxed: false },
    { zonesOnce: false, cap: Number.POSITIVE_INFINITY, zoneRelaxed: true, capRelaxed: true },
  ];
  let partials: Partial[] = [];
  let capRelaxed = false;
  let zoneRelaxed = false;
  let backtrackRelaxed = false;
  let regionRelaxed = false;
  let budgetRelaxed = false;
  search_attempts:
  for (const budgetRule of [true, false]) {
    const pool = budgetRule ? budgetPool : eligible;
    const slotCandidates = acts.map((a, i) => candidatesForAct(a, pool, lodgeMap, i === 0, pen));
    if (slotCandidates.some((c) => c.length === 0)) continue;
    for (const noBacktrack of [true, false]) {
      for (const regionRule of [true, false]) {
        for (const a of attempts) {
          partials = search(slotCandidates, a.cap, a.zonesOnce, travelWeight, noBacktrack, regionRule);
          if (partials.length > 0) {
            capRelaxed = a.capRelaxed;
            zoneRelaxed = a.zoneRelaxed;
            regionRelaxed = !regionRule;
            backtrackRelaxed = !noBacktrack;
            budgetRelaxed = !budgetRule;
            break search_attempts;
          }
        }
      }
    }
  }

  const excluded = new Set(options.excludeSignatures ?? []);
  const maxRoutes = options.maxRoutes ?? DEFAULT_MAX_ROUTES;

  const routes: RankedRoute[] = [];
  for (const p of partials) {
    if (excluded.has(p.key)) continue;

    const gatewayFirst = p.picks[0].zone === ARRIVAL_ZONE;
    const lens = allocateDays(acts, range.totalDays, range.minStayDays, gatewayFirst);

    let cursor = 1;
    const entries: JourneySequenceEntry[] = p.picks.map((c, idx) => {
      const start = cursor;
      const end = start + lens[idx] - 1;
      cursor = end + 1;
      return {
        lodgeId: c.lodgeId,
        act: acts[idx],
        order: idx,
        dayRange: start === end ? `Day ${start}` : `Days ${start}-${end}`,
      };
    });

    const legs: RouteLeg[] = [];
    for (let i = 1; i < p.picks.length; i++) {
      const leg = legHours(p.picks[i - 1].lodgeId, p.picks[i].lodgeId)!;
      legs.push({
        fromLodgeId: p.picks[i - 1].lodgeId, toLodgeId: p.picks[i].lodgeId,
        hours: leg.hours, tier: leg.tier, provisional: leg.provisional,
      });
    }

    const firstId = p.picks[0].lodgeId;
    const arrival = arrivalLegHours(firstId)!;
    const arrivalLeg: ArrivalLeg = {
      toLodgeId: firstId, hours: arrival.hours, tier: arrival.tier, provisional: arrival.provisional,
    };
    const interStopHours = legs.reduce((s, l) => s + l.hours, 0);

    const avgDays = (range.totalDays / stops).toFixed(1);
    const fatigueNote = stops > range.recommended
      ? `${stops} stops in ${range.totalDays} days leaves about ${avgDays} days per stop; ${range.recommended} is recommended for your pace.`
      : null;

    routes.push({
      sequence: {
        theme: pickTheme(profile),
        emotionalArc: entries.map((e) => ARC_WORD[e.act]),
        entries,
      },
      signature: p.key,
      stops,
      legs,
      arrivalLeg,
      totalRoadHours: Math.round(interStopHours * 100) / 100,
      totalRoadHoursWithArrival: Math.round((interStopHours + arrival.hours) * 100) / 100,
      gatewayNight: gatewayFirst,
      fatigueNote,
      usesProvisionalLegs: p.provisional,
      longLegCapRelaxed: capRelaxed,
      zoneRuleRelaxed: zoneRelaxed,
      backtrackRuleRelaxed: backtrackRelaxed,
      regionRuleRelaxed: regionRelaxed,
      budgetRuleRelaxed: budgetRelaxed,
      objective: p.value,
    });
    if (routes.length >= maxRoutes) break;
  }
  return routes;
}

/** Best route as a plain JourneySequence. Same signature the SRE already calls. */
export function sequenceJourney(
  profile: TravelerProfile,
  scores: CompatibilityScore[],
  lodges: Lodge[],
  options: SequenceOptions = {}
): JourneySequence {
  const best = rankJourneyRoutes(profile, scores, lodges, { ...options, maxRoutes: 1 })[0];
  if (best) return best.sequence;
  return { theme: pickTheme(profile), emotionalArc: [], entries: [] };
}