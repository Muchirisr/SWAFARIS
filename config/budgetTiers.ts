// config/budgetTiers.ts
// THE one place that defines what the five budget levels cost, and how a lodge's price becomes a level.
// The onboarding cards, the lodge tier and (later) the lodge-card price all read from here, so they cannot disagree.
// The five level NAMES live in lib/ontology/vocabulary.ts (BUDGET_TIERS); this file adds the money.
// After any edit run: npx tsx scripts/budget-bands-check.ts
//
// THE RATE RULES (apply to every lodge, including lodges added later):
//   1. Non-resident USD, per person, per night, sharing a room. Resident (KES) rates are not used.
//   2. The lodge's own standard published rate on the board basis it sells by default
//      (full board, game package, B&B ...). The board basis is recorded and shown on the lodge card.
//   3. LOW = the lowest standard-season rate, HIGH = the highest standard-season rate.
//      Festive and Christmas supplements, single supplements and one-off peaks are NOT included.
//   4. The level comes from the MIDPOINT of LOW and HIGH (the same midpoint rule as the ontology).
//      A lodge whose LOW and HIGH fall in different levels is flagged ("spans"), and its card shows the real range.
//   5. Park, conservancy and reserve fees, transfers and flights are NOT in the rate. They are recorded in a fees note.
//   6. A price is shown to travellers only when its status is "verified": the lodge confirmed it, or two independent
//      sources agree. A "provisional" rate (one source, or a single "from" figure) is not shown. "unverified" has no rate.
//   7. A rate older than STALE_AFTER_DAYS (or from a rate sheet older than last year) is flagged for re-checking.

import { BUDGET_TIERS, type BudgetTierName } from "@/lib/ontology/vocabulary";

export interface BudgetBand {
  tier: BudgetTierName;
  /** Lowest per-person nightly USD rate in this level (inclusive). */
  minUsd: number;
  /** Lowest rate of the NEXT level (exclusive upper bound). null for the top level, which has no ceiling. */
  maxUsd: number | null;
  /** The exact wording of the onboarding card. scripts/budget-bands-check.ts keeps the cards equal to this. */
  label: string;
}

export const BUDGET_BANDS: readonly BudgetBand[] = [
  { tier: "Value", minUsd: 0, maxUsd: 150, label: "Value (under $150)" },
  { tier: "Mid-range", minUsd: 150, maxUsd: 300, label: "Mid-range ($150 \u2013 $299)" },
  { tier: "Premium", minUsd: 300, maxUsd: 500, label: "Premium ($300 \u2013 $499)" },
  { tier: "Luxury", minUsd: 500, maxUsd: 800, label: "Luxury ($500 \u2013 $799)" },
  { tier: "Ultra Luxury", minUsd: 800, maxUsd: null, label: "Ultra Luxury ($800 or more)" },
];

export const PRICE_BASES = ["per_person_sharing", "per_room_for_two", "exclusive_use"] as const;
export type PriceBasis = (typeof PRICE_BASES)[number];

export const PRICE_STATUSES = ["verified", "provisional", "unverified"] as const;
export type PriceStatus = (typeof PRICE_STATUSES)[number];

/** A rate older than this many days since it was checked is flagged for re-checking. */
export const STALE_AFTER_DAYS = 365;

/** Per-person nightly rate for a published rate. null when there is no per-person figure (a whole house). */
export function perPersonRate(rate: number, basis: PriceBasis): number | null {
  if (!Number.isFinite(rate) || rate < 0) throw new Error(`perPersonRate: invalid rate ${rate}`);
  if (basis === "per_person_sharing") return rate;
  if (basis === "per_room_for_two") return rate / 2;
  return null; // exclusive_use
}

/** The level for a per-person nightly USD rate. */
export function tierForPerPersonRate(usd: number): BudgetTierName {
  if (!Number.isFinite(usd) || usd < 0) throw new Error(`tierForPerPersonRate: invalid rate ${usd}`);
  for (const b of BUDGET_BANDS) if (b.maxUsd === null || usd < b.maxUsd) return b.tier;
  return BUDGET_BANDS[BUDGET_BANDS.length - 1].tier;
}

export interface RangeVerdict {
  lowUsd: number;
  highUsd: number;
  midpointUsd: number;
  /** The level the lodge is filed under (from the midpoint). */
  tier: BudgetTierName;
  lowTier: BudgetTierName;
  highTier: BudgetTierName;
  /** How many levels the range covers: 1 means low and high are in the same level. */
  levelsSpanned: number;
  spans: boolean;
}

/** The level and the seasonal spread for a lodge's per-person LOW and HIGH rates. */
export function assessRange(lowUsd: number, highUsd: number): RangeVerdict {
  if (!Number.isFinite(lowUsd) || !Number.isFinite(highUsd)) throw new Error("assessRange: rates must be numbers");
  if (lowUsd > highUsd) throw new Error(`assessRange: low ${lowUsd} is above high ${highUsd}`);
  const midpointUsd = (lowUsd + highUsd) / 2;
  const lowTier = tierForPerPersonRate(lowUsd);
  const highTier = tierForPerPersonRate(highUsd);
  const levelsSpanned = BUDGET_TIERS.indexOf(highTier) - BUDGET_TIERS.indexOf(lowTier) + 1;
  return { lowUsd, highUsd, midpointUsd, tier: tierForPerPersonRate(midpointUsd), lowTier, highTier, levelsSpanned, spans: levelsSpanned > 1 };
}

/** Whether a price may be shown to travellers (rule 6). */
export function priceIsShowable(status: string | null | undefined): boolean {
  return status === "verified";
}

/** Whether a rate needs re-checking (rule 7). */
export function rateIsStale(checkedOn: Date, rateYear: number | null, today: Date = new Date()): boolean {
  const ageDays = (today.getTime() - checkedOn.getTime()) / 86_400_000;
  if (ageDays > STALE_AFTER_DAYS) return true;
  return rateYear !== null && rateYear < today.getFullYear() - 1;
}