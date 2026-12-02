// lib/ontology/vocabulary.ts
// Controlled vocabularies shared by the importer, the JSE and the audit scripts: ONE place for the
// exact words the engines understand. Add new countries and lodges against these lists; the importer
// refuses values outside them instead of letting the SME silently mis-score a lodge.
//
// Keep in step with lib/sme/scoreLodges.ts (its lookup tables) and SWA-DATA-002/003. The SME itself
// is locked, so scripts/sme-vocabulary-audit.ts asks the real SME whether each value scores.

/** Budget tiers, cheapest first. There is no sixth tier: "Budget" is retired and means "Value". */
export const BUDGET_TIERS = ["Value", "Mid-range", "Premium", "Luxury", "Ultra Luxury"] as const;
export type BudgetTierName = (typeof BUDGET_TIERS)[number];

/** Position of a tier on the scale (0 = Value), or -1 if the text is not exactly a canonical tier. */
export function budgetTierIndex(tier: string): number {
  return (BUDGET_TIERS as readonly string[]).indexOf(tier);
}

// Spelling variants that are safe to normalise: matched after lowercasing and removing spaces,
// hyphens and underscores. Anything else (including the retired "Budget") is NOT mapped.
const BUDGET_SPELLINGS: Record<string, BudgetTierName> = {
  value: "Value",
  midrange: "Mid-range",
  premium: "Premium",
  luxury: "Luxury",
  ultraluxury: "Ultra Luxury",
};

/** Canonical tier for a spelling variant ("Mid-Range", "Ultra-Luxury"), or null if it is not a known tier. */
export function normalizeBudgetTier(raw: unknown): BudgetTierName | null {
  if (typeof raw !== "string") return null;
  return BUDGET_SPELLINGS[raw.trim().toLowerCase().replace(/[\s_-]+/g, "")] ?? null;
}

/** "Balanced" and "Moderate" both mean the middle pace today; normalising to one word is a later decision. */
export const EXPERIENCE_PACES = ["Slow", "Balanced", "Moderate", "Fast"] as const;

/** "Private" and "Isolated" both mean the most private setting today. */
export const SOCIAL_DYNAMICS = ["Private", "Isolated", "Balanced", "Social", "Community-Based"] as const;

export const TRAVEL_FATIGUES = ["Extremely Low", "Very Low", "Low", "Medium", "High", "Very High"] as const;

export const JOURNEY_ROLES = [
  "Opening Immersion", "Adventure Peak", "Safari Climax", "Mid-Journey Transition",
  "Reflection", "Recovery", "Grand Finale",
] as const;