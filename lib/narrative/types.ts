// lib/narrative/types.ts
// Contracts for the narrative layer: the BRIEF (facts the writer may use) and the
// OUTPUT (what the writer must return). The layer only writes words. It never
// chooses, adds, removes or reorders lodges.

import { z } from "zod";
import type { JourneyAct } from "@/types/jse";

/** One checkable statement. The writer cites these ids in `usedFacts`. */
export interface BriefFact {
  id: string; // "T.state" (traveler), "R.gateway" (route), "S2.feel" (stop 2)
  text: string;
}

export interface LodgeTravelerMatchFacts {
  fitType: string; // "ideal" | "poorFit" | ...
  category: string;
  archetype: string; // sub-archetype name, e.g. "Biophilic Restorer"
  reasoning: string;
  mismatch: string[];
}

/** Everything the layer may know about a lodge. Built by loadLodgeFacts.ts. */
export interface LodgeFacts {
  lodgeId: string;
  name: string;
  region: string;
  ecosystem: string;
  journeyRole: string;
  emotionalTone: string[];
  comfortPhilosophy: string[];
  comfortPhilosophyDetailed?: string;
  experiencePace?: string;
  socialDynamic?: string;
  character?: string; // narrative.whyChosen
  feel?: string; // narrative.emotionalFeel
  memory?: string; // narrative.signatureMemory
  sensory: { visual: string[]; auditory: string[]; olfactory: string[] };
  hiddenGems: string[];
  positiveSignals: string[];
  expectation?: string; // narrative.expectationManagement
  whatComesBefore?: string;
  whatComesAfter?: string;
  transition?: string; // emotionalTransitionRationale
  idealStay?: string;
  mainLimitation?: string;
  positioning?: string;
  travelerMatches: LodgeTravelerMatchFacts[];
}

/** Route facts, taken from the JSE's ranked route (see toRouteContext in buildBrief.ts). */
export interface RouteContext {
  gatewayNight: boolean;
  fatigueNote: string | null;
  budgetRuleRelaxed: boolean;
  usesProvisionalLegs: boolean;
  totalRoadHoursWithArrival: number;
  legs: Array<{ fromLodgeId: string; toLodgeId: string; tier: 1 | 2 | 3; provisional: boolean }>;
  arrivalLeg: { tier: 1 | 2 | 3; provisional: boolean } | null;
}

export interface StopBrief {
  key: string; // "S1", "S2", ...
  lodgeId: string;
  name: string;
  region: string;
  act: JourneyAct;
  actTitle: string;
  dayRange: string;
  facts: BriefFact[];
}

export interface NarrativeBrief {
  traveler: { identityTitle: string; facts: BriefFact[] };
  route: {
    theme: string;
    emotionalArc: string | null;
    stopCount: number;
    noteRequired: boolean; // travelerNote must be written (budget eased or pacing note)
    mustMentionGatewayNight: boolean;
    facts: BriefFact[];
  };
  stops: StopBrief[];
}

// ---- output contract -------------------------------------------------------

/** [min, max] characters. Shared by the zod schema and the prompt, so they cannot drift apart. */
export const LIMITS = {
  philosophy: [200, 700],
  whyFits: [200, 700],
  note: [40, 300],
  actLine: [20, 120],
  purpose: [60, 280],
  detail: [40, 220],
  reason: [120, 460],
  bullet: [20, 150],
} as const;

const text = (r: readonly [number, number]) => z.string().trim().min(r[0]).max(r[1]);

export const stopNarrativeSchema = z
  .object({
    lodgeId: z.string().min(1),
    actLine: text(LIMITS.actLine), // -> architecture[i].purpose
    timelinePurpose: text(LIMITS.purpose), // -> timeline[i].purpose
    timelineDetail: text(LIMITS.detail), // -> timeline[i].highlights[0]
    cardReason: text(LIMITS.reason), // -> experienceCards[i].emotionalDescription
    whySelected: z.array(text(LIMITS.bullet)).min(2).max(3), // -> experienceCards[i].whySelected
    usedFacts: z.array(z.string().min(1)).min(2).max(12),
  })
  .strict();

export const journeyNarrativeSchema = z
  .object({
    journeyPhilosophy: text(LIMITS.philosophy),
    whyThisFits: text(LIMITS.whyFits),
    travelerNote: text(LIMITS.note).nullable(),
    stops: z.array(stopNarrativeSchema).min(1).max(5),
  })
  .strict();

export type StopNarrative = z.infer<typeof stopNarrativeSchema>;
export type JourneyNarrative = z.infer<typeof journeyNarrativeSchema>;