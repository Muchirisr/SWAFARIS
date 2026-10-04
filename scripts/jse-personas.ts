// scripts/jse-personas.ts
// Shared persona set for the JSE tuning scripts (compare-jse.ts, sweep-travel-weight.ts).
// Moved out of compare-jse.ts so both scripts score exactly the same 13 personas.

import type { OnboardingAnswers } from "@/types/stm";

const base = { hiddenIntent: "" };

// Every scored value below is a key of the scale tables in lib/stm/scoreProfile.ts.
// NOTE: onboardingAnswersSchema accepts any non-empty string for these fields and scoreProfile
// silently falls back to 50 for unknown strings, so assertScoredValues (below) is what actually
// protects the scripts from a mistyped value. Personas are designed by ANSWER PATTERN; the
// archetype scoreProfile actually resolves is printed and is never assumed from the label.
export const PERSONAS: Record<string, OnboardingAnswers> = {
  "Burned-out executive, 7d": { ...base, travelIntention: "Recovery", transformationGoal: "Feel refreshed", recoveryState: "Burned out",
    desiredEnergyLevel: "Restorative", journeyPace: "Slow Immersion", natureConnection: "Wildlife Interest", comfortPhilosophy: "Quiet Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Classic Experience", budgetTier: "Luxury", tripDuration: "6-8 Days" },
  "Adventure-luxury couple, 10d": { ...base, travelIntention: "Celebration", transformationGoal: "Rediscover yourself", recoveryState: "Energized",
    desiredEnergyLevel: "High Energy", journeyPace: "Fast Expedition", natureConnection: "Wildlife Interest", comfortPhilosophy: "Adventure Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Hidden Gem Seeker", budgetTier: "Ultra Luxury", tripDuration: "9-12 Days" },
  "First-time safari, 4d": { ...base, travelIntention: "Adventure", transformationGoal: "Feel refreshed", recoveryState: "Energized",
    desiredEnergyLevel: "Balanced", journeyPace: "Fast Expedition", natureConnection: "Wildlife Interest", comfortPhilosophy: "Comfort Luxury",
    socialPreference: "Social Exploration", authenticityAppetite: "Classic Experience", budgetTier: "Mid-range", tripDuration: "3-5 Days" },
  "Conservation slow traveler, 13d": { ...base, travelIntention: "Recovery", transformationGoal: "Rediscover yourself", recoveryState: "Burned out",
    desiredEnergyLevel: "Balanced", journeyPace: "Slow Immersion", natureConnection: "Conservation Connection", comfortPhilosophy: "Authentic Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Hidden Gem Seeker", budgetTier: "Premium", tripDuration: "13+ Days" },
  "Nature photographer, 10d": { ...base, travelIntention: "Adventure", transformationGoal: "Rediscover yourself", recoveryState: "Energized",
    desiredEnergyLevel: "Balanced", journeyPace: "Slow Immersion", natureConnection: "Wildlife Interest", comfortPhilosophy: "Authentic Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Hidden Gem Seeker", budgetTier: "Luxury", tripDuration: "9-12 Days" },
  "Social celebration group, 7d": { ...base, travelIntention: "Celebration", transformationGoal: "Feel refreshed", recoveryState: "Energized",
    desiredEnergyLevel: "High Energy", journeyPace: "Fast Expedition", natureConnection: "Wildlife Interest", comfortPhilosophy: "Comfort Luxury",
    socialPreference: "Social Exploration", authenticityAppetite: "Classic Experience", budgetTier: "Mid-range", tripDuration: "6-8 Days" },
  "Budget student, 7d": { ...base, travelIntention: "Adventure", transformationGoal: "Rediscover yourself", recoveryState: "Energized",
    desiredEnergyLevel: "High Energy", journeyPace: "Fast Expedition", natureConnection: "Conservation Connection", comfortPhilosophy: "Comfort Luxury",
    socialPreference: "Social Exploration", authenticityAppetite: "Hidden Gem Seeker", budgetTier: "Value", tripDuration: "6-8 Days" },
  "Exclusive restoration, 13d": { ...base, travelIntention: "Recovery", transformationGoal: "Feel refreshed", recoveryState: "Burned out",
    desiredEnergyLevel: "Restorative", journeyPace: "Slow Immersion", natureConnection: "Wildlife Interest", comfortPhilosophy: "Exclusive Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Classic Experience", budgetTier: "Ultra Luxury", tripDuration: "13+ Days" },

  // --- added: balanced-pace and transformation-led personas ---
  "Reconnecting couple, balanced pace, 8d": { ...base, travelIntention: "Connection", transformationGoal: "Reconnect with someone", recoveryState: "Seeking clarity",
    desiredEnergyLevel: "Balanced", journeyPace: "Balanced Exploration", natureConnection: "Nature Immersion", comfortPhilosophy: "Authentic Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Curious Explorer", budgetTier: "Luxury", tripDuration: "6-8 Days" },
  "Family milestone, balanced pace, 10d": { ...base, travelIntention: "Connection", transformationGoal: "Create memories", recoveryState: "Inspired",
    desiredEnergyLevel: "Balanced", journeyPace: "Balanced Exploration", natureConnection: "Scenic Appreciation", comfortPhilosophy: "Comfort Luxury",
    socialPreference: "Balanced Connection", authenticityAppetite: "Classic Experience", budgetTier: "Premium", tripDuration: "9-12 Days" },
  "Cultural immersion explorer, 13d": { ...base, travelIntention: "Discovery", transformationGoal: "Gain perspective", recoveryState: "Curious",
    desiredEnergyLevel: "Balanced", journeyPace: "Balanced Exploration", natureConnection: "Scenic Appreciation", comfortPhilosophy: "Authentic Luxury",
    socialPreference: "Social Exploration", authenticityAppetite: "Deep Cultural Immersion", budgetTier: "Premium", tripDuration: "13+ Days" },
  "Transformation seeker, slow, 10d": { ...base, travelIntention: "Transformation", transformationGoal: "Gain perspective", recoveryState: "Seeking clarity",
    desiredEnergyLevel: "Restorative", journeyPace: "Slow Immersion", natureConnection: "Nature Immersion", comfortPhilosophy: "Quiet Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Hidden Gem Seeker", budgetTier: "Luxury", tripDuration: "9-12 Days" },
  "Curious first-timer, balanced pace, 4d": { ...base, travelIntention: "Discovery", transformationGoal: "Experience something unforgettable", recoveryState: "Curious",
    desiredEnergyLevel: "Balanced", journeyPace: "Balanced Exploration", natureConnection: "Wildlife Interest", comfortPhilosophy: "Comfort Luxury",
    socialPreference: "Balanced Connection", authenticityAppetite: "Curious Explorer", budgetTier: "Mid-range", tripDuration: "3-5 Days" },
};

// Copied from the key sets of the scale tables in lib/stm/scoreProfile.ts. If scoreProfile's
// options change, update this list (the scripts will otherwise reject the persona, not mis-score it).
const SCORED_VALUES: Partial<Record<keyof OnboardingAnswers, string[]>> = {
  travelIntention: ["Discovery", "Adventure", "Connection", "Recovery", "Celebration", "Learning", "Transformation"],
  transformationGoal: ["Feel refreshed", "Reconnect with someone", "Create memories", "Rediscover yourself", "Gain perspective", "Celebrate a milestone", "Experience something unforgettable"],
  recoveryState: ["Energized", "Curious", "Inspired", "Burned out", "Overwhelmed", "Seeking clarity", "Need to disconnect"],
  desiredEnergyLevel: ["Restorative", "Balanced", "High Energy"],
  journeyPace: ["Slow Immersion", "Balanced Exploration", "Fast Expedition"],
  natureConnection: ["Scenic Appreciation", "Wildlife Interest", "Nature Immersion", "Conservation Connection"],
  socialPreference: ["Private Escape", "Balanced Connection", "Social Exploration"],
  authenticityAppetite: ["Classic Experience", "Curious Explorer", "Hidden Gem Seeker", "Deep Cultural Immersion"],
};

export function assertScoredValues(a: OnboardingAnswers): string[] {
  const problems: string[] = [];
  for (const [field, allowed] of Object.entries(SCORED_VALUES) as [keyof OnboardingAnswers, string[]][]) {
    if (!allowed.includes(String(a[field]))) problems.push(`${field}: "${a[field]}" is not a scored option (scoreProfile would silently use 50)`);
  }
  return problems;
}