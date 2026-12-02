// lib/stm/scoreProfile.ts
// Swafaris Traveler Model (STM): converts raw onboarding answers into a
// scored TravelerProfile — the traveler's identity + emotional profile.
//
// 2026-10-18 (third approved engine exception, scope: signal weights and tie-breaking only):
//  - "Luxury Adventurers" now needs a real luxury signal (Premium-or-above budget, or an Exclusive/Adventure Luxury
//    comfort choice). Before, any adventurous answer pile made a Value-budget student "The Untamed Elite".
//  - Mid-range, Premium and Luxury budgets now carry signals (before only Value and Ultra Luxury did).
//  - Neutral answers (Balanced energy, Comfort Luxury, Classic Experience) no longer feed Families.
//  - Ties are broken by a fixed order (specific archetypes first) instead of by answer order.
//  - A few weights were adjusted so the golden personas in scripts/identity-golden-test.ts resolve as agreed.
import type { OnboardingAnswers, STMDimensionScores, TravelerProfile } from "@/types/stm";
import type { TravelerArchetype } from "@/types/common";
import { classifySubArchetype, applySubArchetypeNudge } from "./subArchetypes";

const TRAVEL_INTENTION_SCALE: Record<string, number> = {
  Discovery: 55, Adventure: 90, Connection: 40, Recovery: 15,
  Celebration: 60, Learning: 45, Transformation: 65,
};
const TRANSFORMATION_GOAL_SCALE: Record<string, number> = {
  "Feel refreshed": 80, "Reconnect with someone": 50, "Create memories": 55,
  "Rediscover yourself": 70, "Gain perspective": 65, "Celebrate a milestone": 60,
  "Experience something unforgettable": 85,
};
const RECOVERY_STATE_SCALE: Record<string, number> = {
  Energized: 10, Curious: 20, Inspired: 15, "Burned out": 95,
  Overwhelmed: 90, "Seeking clarity": 75, "Need to disconnect": 85,
};
const ENERGY_LEVEL_SCALE: Record<string, number> = { Restorative: 15, Balanced: 50, "High Energy": 90 };
const PACE_SCALE: Record<string, number> = { "Slow Immersion": 15, "Balanced Exploration": 50, "Fast Expedition": 90 };
const NATURE_SCALE: Record<string, number> = {
  "Scenic Appreciation": 30, "Wildlife Interest": 55, "Nature Immersion": 80, "Conservation Connection": 95,
};
const SOCIAL_SCALE: Record<string, number> = { "Private Escape": 10, "Balanced Connection": 50, "Social Exploration": 90 };
const AUTHENTICITY_SCALE: Record<string, number> = {
  "Classic Experience": 20, "Curious Explorer": 45, "Hidden Gem Seeker": 75, "Deep Cultural Immersion": 95,
};

// Point-based archetype signal table. Each answer contributes points toward
// one or more archetypes. Top two by total points become primary/secondary.
type ArchetypePoints = Partial<Record<TravelerArchetype, number>>;
const SIGNALS: Record<string, ArchetypePoints> = {
  "travelIntention:Discovery": { "First-Time Safari Travelers": 2, "Solo Explorers": 1 },
  "travelIntention:Adventure": { "Luxury Adventurers": 2, "Solo Explorers": 1, Students: 1 },
  "travelIntention:Connection": { Families: 2, "Social Explorers": 1 },
  "travelIntention:Recovery": { "Burned-Out Executives": 2 },
  "travelIntention:Celebration": { Honeymooners: 2, Families: 1, "Social Explorers": 1 },
  "travelIntention:Learning": { Students: 2, "Nature Photographers": 1 },
  "travelIntention:Transformation": { "Slow Travelers": 2, "Burned-Out Executives": 1 },

  "transformationGoal:Feel refreshed": { "Burned-Out Executives": 2 },
  "transformationGoal:Reconnect with someone": { Honeymooners: 3, Families: 1 },
  "transformationGoal:Create memories": { Families: 2 },
  "transformationGoal:Rediscover yourself": { "Solo Explorers": 2, "Slow Travelers": 1 },
  "transformationGoal:Gain perspective": { "Nature Photographers": 1, "Slow Travelers": 1 },
  "transformationGoal:Celebrate a milestone": { Honeymooners: 2 },
  "transformationGoal:Experience something unforgettable": { "Luxury Adventurers": 2, "First-Time Safari Travelers": 1 },

  "recoveryState:Burned out": { "Burned-Out Executives": 3 },
  "recoveryState:Overwhelmed": { "Burned-Out Executives": 2 },
  "recoveryState:Seeking clarity": { "Slow Travelers": 1, "Solo Explorers": 1 },
  "recoveryState:Need to disconnect": { "Burned-Out Executives": 1, "Solo Explorers": 1 },
  "recoveryState:Energized": { "Luxury Adventurers": 1 },
  "recoveryState:Curious": { "First-Time Safari Travelers": 1 },
  "recoveryState:Inspired": { "Nature Photographers": 1 },

  "desiredEnergyLevel:High Energy": { "Luxury Adventurers": 2, "Social Explorers": 1 },
  "desiredEnergyLevel:Restorative": { "Burned-Out Executives": 1, "Slow Travelers": 1 },

  "journeyPace:Slow Immersion": { "Slow Travelers": 2 },
  "journeyPace:Fast Expedition": { "Luxury Adventurers": 1, "First-Time Safari Travelers": 1 },
  "journeyPace:Balanced Exploration": { "Bleisure Explorers": 1 },

  "natureConnection:Conservation Connection": { "Nature Photographers": 2, "Slow Travelers": 2 },
  "natureConnection:Nature Immersion": { "Slow Travelers": 1, "Nature Photographers": 1 },
  "natureConnection:Wildlife Interest": { "First-Time Safari Travelers": 1 },
  "natureConnection:Scenic Appreciation": { Families: 1 },

  "comfortPhilosophy:Exclusive Luxury": { "Luxury Adventurers": 1, Honeymooners: 1 },
  "comfortPhilosophy:Quiet Luxury": { "Burned-Out Executives": 1, Honeymooners: 1 },
  "comfortPhilosophy:Adventure Luxury": { "Luxury Adventurers": 1 },
  "comfortPhilosophy:Authentic Luxury": { "Slow Travelers": 1 },
  "comfortPhilosophy:Comfort Luxury": { "Bleisure Explorers": 1 },

  "socialPreference:Private Escape": { Honeymooners: 2, "Solo Explorers": 1, "Burned-Out Executives": 1 },
  "socialPreference:Balanced Connection": { Families: 1 },
  "socialPreference:Social Exploration": { "Social Explorers": 3, Students: 1 },

  "authenticityAppetite:Deep Cultural Immersion": { "Slow Travelers": 2, "Nature Photographers": 1 },
  "authenticityAppetite:Hidden Gem Seeker": { "Solo Explorers": 1, "Slow Travelers": 1 },
  "authenticityAppetite:Curious Explorer": { "First-Time Safari Travelers": 1 },
  "authenticityAppetite:Classic Experience": { "First-Time Safari Travelers": 1 },

  "budgetTier:Value": { Students: 3 },
  "budgetTier:Mid-range": { "First-Time Safari Travelers": 1, Families: 1 },
  "budgetTier:Premium": { Families: 1 },
  "budgetTier:Luxury": { "Burned-Out Executives": 1, "Luxury Adventurers": 1 },
  "budgetTier:Ultra Luxury": { "Luxury Adventurers": 1, Honeymooners: 1, "Burned-Out Executives": 1 },
};

// "Luxury Adventurers" needs a real luxury signal: a Premium-or-above budget, or an Exclusive/Adventure Luxury comfort choice.
const LUXURY_BUDGETS = new Set(["Premium", "Luxury", "Ultra Luxury"]);
const LUXURY_COMFORT = new Set(["Exclusive Luxury", "Adventure Luxury"]);

// Ties go to the more specific archetype; the broad, common ones come last.
const TIE_ORDER: TravelerArchetype[] = [
  "Honeymooners", "Burned-Out Executives", "Students", "Nature Photographers", "Luxury Adventurers", "Social Explorers",
  "Solo Explorers", "Slow Travelers", "First-Time Safari Travelers", "Bleisure Explorers", "Families",
];

const FIELDS: (keyof OnboardingAnswers)[] = [
  "travelIntention", "transformationGoal", "recoveryState", "desiredEnergyLevel",
  "journeyPace", "natureConnection", "comfortPhilosophy", "socialPreference",
  "authenticityAppetite", "budgetTier",
];

/** Ranked archetype points for a set of answers (highest first, ties by TIE_ORDER). Exported for tests and diagnostics. */
export function explainArchetypes(answers: OnboardingAnswers): [TravelerArchetype, number][] {
  const points: ArchetypePoints = {};
  for (const field of FIELDS) {
    const signal = SIGNALS[`${field}:${answers[field]}`];
    if (!signal) continue;
    for (const [archetype, value] of Object.entries(signal)) {
      points[archetype as TravelerArchetype] = (points[archetype as TravelerArchetype] ?? 0) + value;
    }
  }
  if (!LUXURY_BUDGETS.has(answers.budgetTier) && !LUXURY_COMFORT.has(answers.comfortPhilosophy)) {
    delete points["Luxury Adventurers"];
  }
  const rank = (a: TravelerArchetype) => { const i = TIE_ORDER.indexOf(a); return i < 0 ? TIE_ORDER.length : i; };
  return (Object.entries(points) as [TravelerArchetype, number][]).sort((a, b) => b[1] - a[1] || rank(a[0]) - rank(b[0]));
}

function resolveArchetypes(answers: OnboardingAnswers): { primary: TravelerArchetype; secondary: TravelerArchetype } {
  const ranked = explainArchetypes(answers);
  const primary = ranked[0]?.[0] ?? "First-Time Safari Travelers";
  const secondary = ranked[1]?.[0] ?? "Slow Travelers";
  return { primary, secondary };
}

export function scoreProfile(answers: OnboardingAnswers): TravelerProfile {
  const dimensions: STMDimensionScores = {
    travelIntention: TRAVEL_INTENTION_SCALE[answers.travelIntention] ?? 50,
    transformationGoal: TRANSFORMATION_GOAL_SCALE[answers.transformationGoal] ?? 50,
    recoveryNeed: RECOVERY_STATE_SCALE[answers.recoveryState] ?? 50,
    energyLevel: ENERGY_LEVEL_SCALE[answers.desiredEnergyLevel] ?? 50,
    journeyPace: PACE_SCALE[answers.journeyPace] ?? 50,
    natureConnection: NATURE_SCALE[answers.natureConnection] ?? 50,
    socialPreference: SOCIAL_SCALE[answers.socialPreference] ?? 50,
    authenticityAppetite: AUTHENTICITY_SCALE[answers.authenticityAppetite] ?? 50,
  };

  const archetypes = resolveArchetypes(answers);
  // Sub-archetype is classified within the PRIMARY archetype only, from
  // the un-nudged dimensions, then its nudge is applied. Traveler-side
  // refinement only — see lib/stm/subArchetypes.ts for scope notes.
  const subArchetype = classifySubArchetype(archetypes.primary, dimensions, answers);
  const nudgedDimensions = applySubArchetypeNudge(dimensions, subArchetype);

  return {
    archetypes,
    subArchetype,
    dimensions: nudgedDimensions,
    comfortPhilosophy: answers.comfortPhilosophy,
    hiddenIntent: answers.hiddenIntent,
    budgetTier: answers.budgetTier,
    tripDuration: answers.tripDuration,
  };
}