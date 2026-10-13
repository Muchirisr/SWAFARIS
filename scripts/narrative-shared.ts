// scripts/narrative-shared.ts
// Shared by narrative-dump.ts and narrative-run.ts: runs the REAL pipeline (STM -> SME -> JSE) for one
// persona and builds the narrative brief, so both scripts work from exactly the same input.
import { PERSONAS, assertScoredValues } from "./jse-personas";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { resolveIdentity } from "@/lib/travelerIdentity/identityLookup";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { rankJourneyRoutes } from "@/lib/jse/sequenceJourney";
import { buildCompass, ACT_TITLES } from "@/lib/sre/buildBlueprint";
import { buildNarrativeBrief, toRouteContext } from "@/lib/narrative/buildBrief";
import { buildNarrativePrompt } from "@/lib/narrative/buildPrompt";
import { formatEmotionalArc } from "@/lib/narrative/formatArc";
import { loadLodgeFacts } from "@/lib/narrative/loadLodgeFacts";
import type { JourneyNarrative, NarrativeBrief } from "@/lib/narrative/types";
import type { Lodge } from "@/types/edf";

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export async function withRetry<T>(label: string, fn: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i >= tries) throw e;
      console.log(`DB call failed (${label}, attempt ${i}/${tries}), retrying...`);
    }
  }
}

export interface OldText {
  lodgeId: string;
  name: string;
  card: string;
  bullets: string[];
}

export interface PreparedRun {
  persona: string;
  slug: string;
  identityTitle: string;
  promptVersion: string;
  routeSummary: string[];
  brief: NarrativeBrief;
  old: OldText[];
  lodgeNames: string[];
}

export async function prepareRun(name: string, lodges: Lodge[]): Promise<PreparedRun | null> {
  const answers = PERSONAS[name];
  const problems = assertScoredValues(answers);
  if (problems.length) {
    console.log(`SKIP ${name}: ${problems.join("; ")}`);
    return null;
  }

  const profile = scoreProfile(answers);
  const { title: identityTitle } = resolveIdentity(profile.archetypes.primary, profile.archetypes.secondary);
  const compass = buildCompass(profile);
  const scores = scoreLodges(profile, lodges);
  const lodgeMap = new Map(lodges.map((l) => [l.id, l]));

  const route = rankJourneyRoutes(profile, scores, lodges, { maxRoutes: 1 })[0];
  if (!route) {
    console.log(`SKIP ${name}: no route found`);
    return null;
  }

  const entries = route.sequence.entries;
  const lodgeFacts = await withRetry("loadLodgeFacts", () => loadLodgeFacts(entries.map((e) => e.lodgeId)));

  const brief = buildNarrativeBrief({
    answers,
    profile,
    identityTitle,
    compass,
    theme: route.sequence.theme,
    emotionalArc: formatEmotionalArc(route.sequence.emotionalArc),
    stops: entries.map((e) => ({ lodgeId: e.lodgeId, act: e.act, actTitle: ACT_TITLES[e.act], dayRange: e.dayRange })),
    lodgeFacts,
    strengths: new Map(scores.map((s) => [s.lodgeId, s.strengths])),
    tiers: new Map(scores.map((s) => [s.lodgeId, s.tier as string])),
    route: toRouteContext(route),
  });

  const scoreMap = new Map(scores.map((s) => [s.lodgeId, s]));
  return {
    persona: name,
    slug: slugify(name),
    identityTitle,
    promptVersion: buildNarrativePrompt(brief).version,
    routeSummary: entries.map((e) => `${lodgeMap.get(e.lodgeId)?.name} (${ACT_TITLES[e.act]}, ${e.dayRange})`),
    brief,
    old: entries.map((e) => {
      const l = lodgeMap.get(e.lodgeId)!;
      return { lodgeId: l.id, name: l.name, card: l.whyChosen.split(". ")[0] + ".", bullets: scoreMap.get(e.lodgeId)?.strengths ?? [] };
    }),
    lodgeNames: lodges.map((l) => l.name),
  };
}

/** Prints the new narrative, with the old template text under each stop. */
export function printComparison(run: { brief: NarrativeBrief; old: OldText[] }, n: JourneyNarrative): void {
  console.log(`\nJOURNEY PHILOSOPHY\n${n.journeyPhilosophy}`);
  console.log(`\nWHY THIS FITS\n${n.whyThisFits}`);
  if (n.travelerNote) console.log(`\nNOTE\n${n.travelerNote}`);

  n.stops.forEach((s, i) => {
    const b = run.brief.stops[i];
    const o = run.old.find((x) => x.lodgeId === s.lodgeId);
    console.log(`\n--- ${b?.key ?? `S${i + 1}`}  ${b?.name ?? s.lodgeId}  |  ${b?.actTitle}  |  ${b?.dayRange}`);
    console.log(`ACT LINE   ${s.actLine}`);
    console.log(`TIMELINE   ${s.timelinePurpose}`);
    console.log(`DETAIL     ${s.timelineDetail}`);
    console.log(`CARD       ${s.cardReason}`);
    s.whySelected.forEach((x) => console.log(`  + ${x}`));
    console.log(`USED       ${s.usedFacts.join(", ")}`);
    if (o) {
      console.log(`OLD CARD   ${o.card}`);
      o.bullets.forEach((x) => console.log(`  - ${x}`));
    }
  });
}