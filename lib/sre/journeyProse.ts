// lib/sre/journeyProse.ts
// Pure. The Journey Philosophy and "Why This Journey Fits You" paragraphs for the template (non-AI) path.
// Composed from fixed, hand-written phrases (wording approved by Muchiri on 2026-10-28). The voice follows the traveler's
// restoration need: warm and unhurried (Deep Renewal), steady and balanced, or bright and forward (Constant Activity).
// Nothing is generated or invented: no scores, type labels, wildlife, digits or promises, and no compass label is repeated.
// Region names come from the route itself. The AI narrative replaces all of this when it is enabled.
import type { JourneyCompass } from "@/types/journey";

type Voice = "deep" | "balanced" | "constant";
const voiceOf = (restoration: string): Voice =>
  restoration === "Deep Renewal" ? "deep" : restoration === "Constant Activity" ? "constant" : "balanced";

const OPENING: Record<Voice, string> = {
  deep: "This journey is built around rest. Nothing in it asks much of you before you are ready, and the first days are kept deliberately gentle.",
  balanced: "This journey balances rest with discovery, so there is time to recover and time to be curious, and neither crowds out the other.",
  constant: "This journey is built for momentum. There is a lot to see and do, with just enough breathing room between chapters to keep your energy high.",
};

const PACE: Record<string, string> = {
  "Slow Immersion": "You stay long enough in each place to stop watching the clock.",
  "Balanced Exploration": "The pace sits in the middle, with enough movement to keep each place fresh and enough stillness to enjoy it.",
  "Fast Expedition": "The pace is brisk, so every stop earns its place and the days stay full.",
};

const COMFORT: Record<string, string> = {
  "Quiet Luxury": "The comfort is understated: calm rooms, attentive service, nothing for show.",
  "Authentic Luxury": "The comfort is rooted in place, with real character and local warmth rather than polish for its own sake.",
  "Comfort Luxury": "The comfort is generous and dependable, so the practical details look after themselves.",
  "Adventure Luxury": "The comfort is there to send you back out refreshed: wild places by day, a good bed to return to.",
  "Exclusive Luxury": "The comfort is private and exacting, with space, privacy and service at the highest level.",
};
const COMFORT_FALLBACK = "Each place is chosen for how good it feels to stay in.";

const ANSWERS: Record<Voice, string> = {
  deep: "Your answers point to a need to recover more than to cover ground.",
  balanced: "Your answers point to a wish for both rest and discovery.",
  constant: "Your answers point to an appetite for experience and the energy to go after it.",
};

const SOCIAL: Record<string, string> = {
  "Private Escape": "You value privacy and quiet, so the route favours places where you can have space to yourself.",
  "Balanced Connection": "You like time alone and time with others in roughly equal measure, so the route avoids the extremes of either.",
  "Social Exploration": "You enjoy shared moments and company, so the route leaves room for lively evenings and good conversation.",
};
const SOCIAL_FALLBACK = SOCIAL["Balanced Connection"];

/** Region names for the text: generic suffixes dropped ("Maasai Mara National Reserve" -> "Maasai Mara"), duplicates and blanks removed. */
export function tidyRegions(regions: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const r of regions) {
    const name = r.replace(/\s+/g, " ").trim().replace(/\s+(?:National Park|National Reserve|Ecosystem)$/i, "").trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push(name);
  }
  return out;
}

/** "A", "A and B", "A, B and C". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** The sentence about the real route. Empty when there are no regions or no stops. */
export function routeSentence(regions: string[], stopCount: number, pace: string): string {
  const names = tidyRegions(regions);
  if (names.length === 0 || stopCount <= 0) return "";
  if (names.length === 1) return `It settles into ${names[0]}, so you unpack once and let the place do the work.`;
  const list = joinNames(names);
  if (stopCount === 2) return `It keeps things simple with two stops, in ${list}, so more of your time goes to being in places than getting between them.`;
  if (stopCount === 5) return `It covers ${list} across five stops, a full journey that still gives every place its own chapter.`;
  if (stopCount === 3 || stopCount === 4) {
    const tail = pace === "Fast Expedition" ? "each stop adding something new" : "each stop giving you room before the next begins";
    return `It moves through ${list}, with ${tail}.`;
  }
  return `It moves through ${list}.`;
}

export function journeyPhilosophyText(compass: JourneyCompass): string {
  const voice = voiceOf(compass.restoration);
  return [OPENING[voice], PACE[compass.journeyPace] ?? PACE["Balanced Exploration"], COMFORT[compass.comfortPhilosophy] ?? COMFORT_FALLBACK].join(" ");
}

export function whyThisFitsText(compass: JourneyCompass, regions: string[], stopCount: number): string {
  const voice = voiceOf(compass.restoration);
  return [ANSWERS[voice], SOCIAL[compass.socialEnergy] ?? SOCIAL_FALLBACK, routeSentence(regions, stopCount, compass.journeyPace)]
    .filter(Boolean)
    .join(" ");
}