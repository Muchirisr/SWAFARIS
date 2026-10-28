// lib/sre/roleSentence.ts
// Pure. One sentence saying what a stop does at THIS point of THIS journey, for the timeline and architecture sections of
// the template (non-AI) path. Wording approved by Muchiri on 2026-10-28. It invents nothing about any lodge, contains no
// digits, scores, type labels or wildlife, and speaks to the traveler as "you".
import type { JourneyAct } from "@/types/jse";

export type StopPosition = "first" | "middle" | "last";

export interface RoleInput {
  index: number; // 0-based position in the journey
  count: number; // number of stops
  act: JourneyAct;
  gatewayNight: boolean; // the first stop is the one-night Nairobi gateway stay
  adventure: string; // compass.adventure, e.g. "Wild Adventure"
  restoration: string; // compass.restoration, e.g. "Deep Renewal"
}

export function positionOf(index: number, count: number): StopPosition {
  if (index <= 0) return "first";
  if (index >= count - 1) return "last";
  return "middle";
}

export function roleSentence(i: RoleInput): string {
  const position = positionOf(i.index, i.count);

  if (position === "first") {
    if (i.gatewayNight) return "You begin with one night in Nairobi, an easy place to land and rest before heading out toward the wild.";
    if (i.restoration === "Deep Renewal") return "Your journey opens here, with time to arrive properly and let the pace slow before anything asks much of you.";
    if (i.restoration === "Constant Activity") return "Your journey opens here, a base to settle into before the days ahead pick up.";
    return "Your journey opens here, a comfortable place to settle in before the days ahead begin to build.";
  }

  if (position === "last") return "Your journey closes here, with time to rest and carry the memory home.";

  if (i.act === "climax") {
    return i.adventure === "Wild Adventure"
      ? "This is the most active stretch of your journey, the high point everything before it leads toward."
      : "This is the high point of your journey, the stretch everything before it leads toward.";
  }
  if (i.act === "reflection") return "Here the pace eases, leaving room to take in what you have seen before the journey closes.";
  return "Here the journey deepens, with time to settle into the landscape and its rhythm.";
}