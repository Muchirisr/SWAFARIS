// lib/narrative/enrichBlueprint.ts
// SERVER-ONLY. Turns the template blueprint into one whose text is written for this traveler, when the narrative
// layer is enabled and healthy. It NEVER throws and NEVER changes which lodges are in the journey: every failure
// returns the template blueprint unchanged. Off by default (NARRATIVE_ENABLED).
// Production interlock: even when enabled, a production build refuses to generate unless NARRATIVE_ALLOW_PRODUCTION=true.
// Leave that unset until the rate limit, spend cap and cache exist.
// The brief, the raw model reply and the traveler's own words are never logged here.

import type { OnboardingAnswers, TravelerProfile } from "@/types/stm";
import type { JourneyBlueprint } from "@/types/journey";
import type { CompatibilityScore } from "@/types/sme";
import type { Lodge } from "@/types/edf";
import type { RankedRoute } from "@/lib/jse/sequenceJourney";
import { buildNarrativeBrief, toRouteContext } from "./buildBrief";
import { formatEmotionalArc } from "./formatArc";
import { generateNarrative } from "./generateNarrative";
import { applyNarrative } from "./applyNarrative";
import { loadLodgeFacts } from "./loadLodgeFacts";
import { createClient, loadNarrativeConfig, type CompletionClient, type NarrativeConfigState } from "./providers";
import type { ValidationIssue } from "./validateNarrative";
import type { LodgeFacts } from "./types";

export interface EnrichInput {
  /** The finished template blueprint. It is never mutated. */
  blueprint: JourneyBlueprint;
  answers: OnboardingAnswers;
  profile: TravelerProfile;
  /** The ranked route the blueprint was built from (null if unavailable). */
  route: RankedRoute | null;
  scores: CompatibilityScore[];
  lodges: Lodge[];
}

/** Everything that touches the outside world can be replaced in tests. */
export interface EnrichDeps {
  config?: NarrativeConfigState;
  client?: CompletionClient;
  loadFacts?: (ids: string[]) => Promise<Map<string, LodgeFacts>>;
  env?: Record<string, string | undefined>;
}

const warned = new Set<string>();
function warnOnce(key: string, message: string) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[narrative] ${message}`);
}

/** Problem categories only (quotes and numbers removed), so a log line never carries the model's or the traveler's words. */
const categories = (issues: ValidationIssue[]) =>
  [...new Set(issues.map((i) => i.problem.replace(/"[^"]*"/g, '"..."').replace(/\d+/g, "N")))].slice(0, 6).join("; ");

export async function enrichWithNarrative(input: EnrichInput, deps: EnrichDeps = {}): Promise<JourneyBlueprint> {
  const { blueprint } = input;
  const template: JourneyBlueprint = { ...blueprint, narrativeSource: "template" };

  try {
    const env = deps.env ?? process.env;
    const state = deps.config ?? loadNarrativeConfig(env);

    if (state.status === "disabled") return template;
    if (state.status !== "ready") {
      warnOnce(`state:${state.status}`, `${state.reason}. Using the template text.`);
      return template;
    }
    if (env.NODE_ENV === "production" && env.NARRATIVE_ALLOW_PRODUCTION !== "true") {
      warnOnce("production", "narrative generation is enabled but not allowed in production yet (needs NARRATIVE_ALLOW_PRODUCTION=true, after the rate-limit and spend-cap work). Using the template text.");
      return template;
    }
    if (blueprint.timeline.length === 0 || blueprint.architecture.length !== blueprint.timeline.length) return template;

    const stops = blueprint.timeline.map((chapter, i) => ({
      lodgeId: chapter.lodgeId,
      act: blueprint.architecture[i].act,
      actTitle: chapter.title,
      dayRange: chapter.dayRange,
    }));

    const loadFacts = deps.loadFacts ?? loadLodgeFacts;
    const lodgeFacts = await loadFacts(stops.map((s) => s.lodgeId));

    const brief = buildNarrativeBrief({
      answers: input.answers,
      profile: input.profile,
      identityTitle: blueprint.identityTitle,
      compass: blueprint.compass,
      theme: blueprint.journeyTheme,
      emotionalArc: formatEmotionalArc(input.route?.sequence.emotionalArc),
      stops,
      lodgeFacts,
      strengths: new Map(input.scores.map((s) => [s.lodgeId, s.strengths])),
      tiers: new Map(input.scores.map((s) => [s.lodgeId, s.tier as string])),
      route: toRouteContext(input.route),
    });

    const client = deps.client ?? createClient(state.config);
    const out = await generateNarrative(brief, {
      client,
      timeoutMs: state.config.timeoutMs,
      otherLodgeNames: input.lodges.map((l) => l.name),
    });

    if (!out.ok) {
      console.warn(
        `[narrative] fell back to the template text: ${out.reason} after ${out.attempts} attempt(s)` +
          `${out.detail ? ` (${out.detail})` : ""}${out.issues.length ? `; ${categories(out.issues)}` : ""}`
      );
      return template;
    }

    const applied = applyNarrative(blueprint, out.narrative);
    if (!applied) {
      console.warn("[narrative] fell back to the template text: the narrative did not match the journey's lodges.");
      return template;
    }

    return { ...applied.blueprint, travelerNote: applied.travelerNote, narrativeSource: "ai" };
  } catch (e) {
    console.warn(`[narrative] fell back to the template text after an unexpected error: ${e instanceof Error ? e.message : "unknown error"}`);
    return template;
  }
}