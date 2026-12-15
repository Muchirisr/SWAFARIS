// data/onboardingScreens.ts
// The onboarding as 7 screens. A card can set more than one answer at once ("sets"), but every answer field the engines
// read is still submitted, so the STM, SME, JSE and the validation schema are unchanged.
// After any edit run: npx tsx scripts/onboarding-screens-check.ts
import type { OnboardingAnswers } from "@/types/stm";

export type AnswerField = keyof OnboardingAnswers;
export interface ScreenOption { label: string; sets: Partial<Record<AnswerField, string>>; }
export interface ScreenGroup { title?: string; options: ScreenOption[]; }
export interface OnboardingScreen { id: string; prompt: string; groups: ScreenGroup[]; allowNote?: boolean; }

const one = (field: AnswerField, value: string, label = value): ScreenOption => ({ label, sets: { [field]: value } });
const two = (label: string, a: [AnswerField, string], b: [AnswerField, string]): ScreenOption => ({ label, sets: { [a[0]]: a[1], [b[0]]: b[1] } });

export const ONBOARDING_SCREENS: OnboardingScreen[] = [
  {
    id: "travelIntention",
    prompt: "Why are you taking this journey?",
    groups: [{ options: ["Discovery", "Adventure", "Connection", "Recovery", "Celebration", "Learning", "Transformation"].map((v) => one("travelIntention", v)) }],
  },
  {
    id: "transformationGoal",
    prompt: "What would make this journey meaningful for you?",
    groups: [{ options: ["Feel refreshed", "Reconnect with someone", "Create memories", "Rediscover yourself", "Gain perspective", "Celebrate a milestone", "Experience something unforgettable"].map((v) => one("transformationGoal", v)) }],
  },
  {
    id: "arriving",
    prompt: "How are you arriving?",
    groups: [{
      options: [
        two("Running on empty. I need to stop.", ["recoveryState", "Burned out"], ["desiredEnergyLevel", "Restorative"]),
        two("Overwhelmed. I need to switch off completely.", ["recoveryState", "Overwhelmed"], ["desiredEnergyLevel", "Restorative"]),
        two("Searching for clarity, and I want to slow right down.", ["recoveryState", "Seeking clarity"], ["desiredEnergyLevel", "Restorative"]),
        two("Searching for clarity, open to whatever comes.", ["recoveryState", "Seeking clarity"], ["desiredEnergyLevel", "Balanced"]),
        two("Curious and open.", ["recoveryState", "Curious"], ["desiredEnergyLevel", "Balanced"]),
        two("Inspired and ready to take it all in.", ["recoveryState", "Inspired"], ["desiredEnergyLevel", "Balanced"]),
        two("Good energy, but no need to rush.", ["recoveryState", "Energized"], ["desiredEnergyLevel", "Balanced"]),
        two("Energized and ready for anything.", ["recoveryState", "Energized"], ["desiredEnergyLevel", "High Energy"]),
      ],
    }],
  },
  {
    id: "days",
    prompt: "What do your ideal days look like?",
    groups: [{
      options: [
        two("Slow and private.", ["journeyPace", "Slow Immersion"], ["socialPreference", "Private Escape"]),
        two("Steady days, mostly to ourselves.", ["journeyPace", "Balanced Exploration"], ["socialPreference", "Private Escape"]),
        two("Steady days, in good company.", ["journeyPace", "Balanced Exploration"], ["socialPreference", "Balanced Connection"]),
        two("Steady days, lively and social.", ["journeyPace", "Balanced Exploration"], ["socialPreference", "Social Exploration"]),
        two("Full days, just us.", ["journeyPace", "Fast Expedition"], ["socialPreference", "Private Escape"]),
        two("Full days, shared with others.", ["journeyPace", "Fast Expedition"], ["socialPreference", "Social Exploration"]),
      ],
    }],
  },
  {
    id: "movesYou",
    prompt: "What moves you most out there?",
    groups: [{
      options: [
        two("Big landscapes and the classic highlights.", ["natureConnection", "Scenic Appreciation"], ["authenticityAppetite", "Classic Experience"]),
        two("Wildlife, the classic way.", ["natureConnection", "Wildlife Interest"], ["authenticityAppetite", "Classic Experience"]),
        two("Wildlife, away from the crowds.", ["natureConnection", "Wildlife Interest"], ["authenticityAppetite", "Hidden Gem Seeker"]),
        two("Deep in nature, curious about local life.", ["natureConnection", "Nature Immersion"], ["authenticityAppetite", "Curious Explorer"]),
        two("Deep in nature, far from the crowds.", ["natureConnection", "Nature Immersion"], ["authenticityAppetite", "Hidden Gem Seeker"]),
        two("Conservation and wild places that matter.", ["natureConnection", "Conservation Connection"], ["authenticityAppetite", "Hidden Gem Seeker"]),
        two("Landscapes and the people who live in them.", ["natureConnection", "Scenic Appreciation"], ["authenticityAppetite", "Deep Cultural Immersion"]),
      ],
    }],
  },
  {
    id: "comfortPhilosophy",
    prompt: "How do you like to be looked after?",
    groups: [{
      options: [
        one("comfortPhilosophy", "Comfort Luxury", "Ease and comfort. Everything simply works."),
        one("comfortPhilosophy", "Authentic Luxury", "Rooted in the place, with real character and craft."),
        one("comfortPhilosophy", "Adventure Luxury", "Wild days, and a wonderful bed at night."),
        one("comfortPhilosophy", "Quiet Luxury", "Privacy, space and understated calm."),
        one("comfortPhilosophy", "Exclusive Luxury", "The very best, entirely to ourselves."),
      ],
    }],
  },
  {
    id: "practical",
    prompt: "Last thing: the practical bits.",
    allowNote: true,
    groups: [
      { title: "The level of stay that feels right", options: ["Value", "Mid-range", "Premium", "Luxury", "Ultra Luxury"].map((v) => one("budgetTier", v)) },
      { title: "How long would you like to travel?", options: ["3-5 Days", "6-8 Days", "9-12 Days", "13+ Days"].map((v) => one("tripDuration", v)) },
    ],
  },
];