// data/onboardingScreens.ts
// The onboarding as 7 chaptered screens. A card can set more than one answer at once ("sets"), but every answer field the
// engines read is still submitted, so the STM, SME, JSE and the validation schema are unchanged.
// After any edit run: npx tsx scripts/onboarding-screens-check.ts  and  npx tsx scripts/onboarding-copy-check.ts
import type { OnboardingAnswers } from "@/types/stm";

export type AnswerField = keyof OnboardingAnswers;
export interface ScreenOption {
  label: string;
  /** A short line under the label (used on screens 1 and 2). */
  hint?: string;
  /** A line shown for a moment after the tap (used on screens 3 to 5). */
  echo?: string;
  sets: Partial<Record<AnswerField, string>>;
}
export interface ScreenGroup { title?: string; options: ScreenOption[]; }
export interface OnboardingScreen {
  id: string;
  chapter: string;
  /** Optional line above the prompt on screen 1 (the welcome now lives on the begin page). */
  intro?: string;
  /** Shown above the prompt from screen 2 on (the bridge from the previous screen). */
  lead?: string;
  prompt: string;
  groups: ScreenGroup[];
  allowNote?: boolean;
  noteLabel?: string;
  closing?: string;
}

const one = (field: AnswerField, value: string, label = value, hint?: string): ScreenOption => ({ label, hint, sets: { [field]: value } });
const withHints = (field: AnswerField, items: [string, string][]): ScreenOption[] => items.map(([value, hint]) => one(field, value, value, hint));
const two = (label: string, a: [AnswerField, string], b: [AnswerField, string], echo?: string): ScreenOption => ({
  label,
  echo,
  sets: { [a[0]]: a[1], [b[0]]: b[1] },
});
// Shown to travellers as price ranges only (USD per person, per night). The tier names stay internal.
const BUDGET_OPTIONS: ScreenOption[] = [
  one("budgetTier", "Value", "Value (under $150)"),
  one("budgetTier", "Mid-range", "Mid-range ($150 – $299)"),
  one("budgetTier", "Premium", "Premium ($300 – $499)"),
  one("budgetTier", "Luxury", "Luxury ($500 – $799)"),
  one("budgetTier", "Ultra Luxury", "Ultra Luxury ($800 or more)"),
];

export const ONBOARDING_SCREENS: OnboardingScreen[] = [
  {
    id: "travelIntention",
    chapter: "Your why",
    prompt: "First: why this journey, and why now?",
    groups: [{
      options: withHints("travelIntention", [
        ["Discovery", "Somewhere new"],
        ["Adventure", "A little wildness"],
        ["Connection", "Time that brings us closer"],
        ["Recovery", "Room to stop and breathe"],
        ["Celebration", "Something worth marking"],
        ["Learning", "To understand more"],
        ["Transformation", "To come home changed"],
      ]),
    }],
  },
  {
    id: "transformationGoal",
    chapter: "What matters",
    lead: "Good.",
    prompt: "What would make it all worth it?",
    groups: [{
      options: withHints("transformationGoal", [
        ["Feel refreshed", "Lighter, clearer, myself again"],
        ["Reconnect with someone", "Real time together"],
        ["Create memories", "Moments we'll retell for years"],
        ["Rediscover yourself", "Space to hear myself think"],
        ["Gain perspective", "A new view of my life"],
        ["Celebrate a milestone", "A moment worth celebrating"],
        ["Experience something unforgettable", "Something that stays with me"],
      ]),
    }],
  },
  {
    id: "arriving",
    chapter: "Your arrival",
    lead: "Beautiful. Picture the moment you land.",
    prompt: "How are you arriving?",
    groups: [{
      options: [
        two("Running on empty.", ["recoveryState", "Burned out"], ["desiredEnergyLevel", "Restorative"], "Then we'll keep things gentle."),
        two("Overwhelmed. I need to switch off.", ["recoveryState", "Overwhelmed"], ["desiredEnergyLevel", "Restorative"], "Places where nothing is asked of you."),
        two("Looking for clarity and quiet.", ["recoveryState", "Seeking clarity"], ["desiredEnergyLevel", "Restorative"], "Room to think, and plenty of quiet."),
        two("Looking for clarity, open to anything.", ["recoveryState", "Seeking clarity"], ["desiredEnergyLevel", "Balanced"], "Then we'll leave room for surprises."),
        two("Curious and open.", ["recoveryState", "Curious"], ["desiredEnergyLevel", "Balanced"], "Curiosity is the best way to arrive."),
        two("Inspired, ready to take it in.", ["recoveryState", "Inspired"], ["desiredEnergyLevel", "Balanced"], "Places worth being inspired by."),
        two("Good energy, no need to rush.", ["recoveryState", "Energized"], ["desiredEnergyLevel", "Balanced"], "Energy to spare, no need to hurry."),
        two("Energized and ready for anything.", ["recoveryState", "Energized"], ["desiredEnergyLevel", "High Energy"], "Wonderful. The days will keep up."),
      ],
    }],
  },
  {
    id: "days",
    chapter: "Your rhythm",
    lead: "Now, the days themselves.",
    prompt: "How should your days feel?",
    groups: [{
      options: [
        two("Slow and spacious, just us.", ["journeyPace", "Slow Immersion"], ["socialPreference", "Private Escape"], "Pole pole: slowly, slowly."),
        two("Easy days, mostly just us.", ["journeyPace", "Balanced Exploration"], ["socialPreference", "Private Escape"], "Room to wander."),
        two("Easy days, good company nearby.", ["journeyPace", "Balanced Exploration"], ["socialPreference", "Balanced Connection"], "Unhurried, never lonely."),
        two("Easy by day, lively by night.", ["journeyPace", "Balanced Exploration"], ["socialPreference", "Social Exploration"], "Quiet days, lively nights."),
        two("Up early, out all day, just us.", ["journeyPace", "Fast Expedition"], ["socialPreference", "Private Escape"], "Full days, entirely yours."),
        two("Up early, out all day, with others.", ["journeyPace", "Fast Expedition"], ["socialPreference", "Social Exploration"], "Big days, good company."),
      ],
    }],
  },
  {
    id: "movesYou",
    chapter: "Your landscape",
    lead: "Lovely.",
    prompt: "Out there, what moves you most?",
    groups: [{
      options: [
        two("Big landscapes, classic highlights.", ["natureConnection", "Scenic Appreciation"], ["authenticityAppetite", "Classic Experience"], "Some views earn their reputation."),
        two("Wildlife, the classic way.", ["natureConnection", "Wildlife Interest"], ["authenticityAppetite", "Classic Experience"], "The classic safari, done properly."),
        two("Wildlife, away from the crowds.", ["natureConnection", "Wildlife Interest"], ["authenticityAppetite", "Hidden Gem Seeker"], "Wild places, with space to yourself."),
        two("Nature up close, plus local life.", ["natureConnection", "Nature Immersion"], ["authenticityAppetite", "Curious Explorer"], "Nature, and the people beside it."),
        two("Nature far from the crowds.", ["natureConnection", "Nature Immersion"], ["authenticityAppetite", "Hidden Gem Seeker"], "Places that reward patience."),
        two("Conservation and wild places that matter.", ["natureConnection", "Conservation Connection"], ["authenticityAppetite", "Hidden Gem Seeker"], "Wild places worth protecting."),
        two("Landscapes and the people in them.", ["natureConnection", "Scenic Appreciation"], ["authenticityAppetite", "Deep Cultural Immersion"], "A place is its people too."),
      ],
    }],
  },
  {
    id: "comfortPhilosophy",
    chapter: "Your comfort",
    lead: "Nearly there.",
    prompt: "How do you like to be looked after?",
    groups: [{
      options: [
        one("comfortPhilosophy", "Comfort Luxury", "Ease. Everything simply works."),
        one("comfortPhilosophy", "Authentic Luxury", "Real character, rooted in the place."),
        one("comfortPhilosophy", "Adventure Luxury", "Wild days, a wonderful bed."),
        one("comfortPhilosophy", "Quiet Luxury", "Privacy, space, understated calm."),
        one("comfortPhilosophy", "Exclusive Luxury", "The very best, all to ourselves."),
      ],
    }],
  },
  {
    id: "practical",
    chapter: "The details",
    lead: "Last bit.",
    prompt: "The practical bits.",
    allowNote: true,
    noteLabel: "Anything else we should know?",
    closing: "Safari njema. Your journey is taking shape.",
    groups: [
                  { title: "What feels right per person, per night? Some lodges include meals.", options: BUDGET_OPTIONS },
      { title: "How long would you like to travel?", options: ["3-5 Days", "6-8 Days", "9-12 Days", "13+ Days"].map((v) => one("tripDuration", v)) },
    ],
  },
];