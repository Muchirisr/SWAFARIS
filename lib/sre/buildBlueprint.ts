// lib/sre/buildBlueprint.ts
// Swafaris Recommendation Engine (SRE): orchestrates STM → SME → JSE and
// assembles the final, frontend-safe JourneyBlueprint. This is the ONLY
// function the frontend should call to get a journey.

import type { OnboardingAnswers, TravelerProfile } from "@/types/stm";
import type { JourneyAct } from "@/types/jse";
import type {
  JourneyBlueprint, JourneyCompass, JourneyArchitectureStage, ExperienceCard, JourneyChapter, JourneySummary,
} from "@/types/journey";

import { scoreProfile } from "@/lib/stm/scoreProfile";
import { resolveIdentity } from "@/lib/travelerIdentity/identityLookup";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { rankJourneyRoutes, sequenceJourney } from "@/lib/jse/sequenceJourney";
import { enrichWithNarrative } from "@/lib/narrative/enrichBlueprint";
import { loadLodgeFacts } from "@/lib/narrative/loadLodgeFacts";
import type { LodgeFacts } from "@/lib/narrative/types";
import { safeDescription, settingLine } from "@/lib/sre/travelerSafeText";
import { intrigueLine } from "@/lib/sre/intrigueLine";
import { roleSentence } from "@/lib/sre/roleSentence";

export const ACT_TITLES: Record<JourneyAct, string> = {
  arrival: "Arrival", immersion: "Immersion", climax: "Safari Peak", reflection: "Reflection", farewell: "Farewell",
};

function bucket(value: number, [low, mid, high]: [string, string, string]): string {
  if (value < 34) return low;
  if (value < 67) return mid;
  return high;
}

export function buildCompass(profile: TravelerProfile): JourneyCompass {
  const d = profile.dimensions;
  const adventureRaw = (d.travelIntention + d.energyLevel + d.natureConnection) / 3;
  return {
    adventure: bucket(adventureRaw, ["Quiet Exploration", "Balanced Exploration", "Wild Adventure"]),
    journeyPace: bucket(d.journeyPace, ["Slow Immersion", "Balanced Exploration", "Fast Expedition"]),
    comfortPhilosophy: profile.comfortPhilosophy,
    socialEnergy: bucket(d.socialPreference, ["Private Escape", "Balanced Connection", "Social Exploration"]),
    restoration: bucket(d.recoveryNeed, ["Constant Activity", "Balanced Renewal", "Deep Renewal"]),
  };
}

export function buildPhilosophy(identityTitle: string, compass: JourneyCompass): string {
  return `Your journey begins with ${compass.journeyPace.toLowerCase()}, allowing space to arrive fully before the experience deepens. As ${identityTitle}, you're drawn toward ${compass.adventure.toLowerCase()}, guided by a ${compass.comfortPhilosophy.toLowerCase()} sensibility. The days ahead are shaped around ${compass.restoration.toLowerCase()}, so the journey gives back as much as it asks of you.`;
}

export function buildWhyThisFits(identityTitle: string, compass: JourneyCompass): string {
  return `Your responses suggest you are seeking more than a holiday. As ${identityTitle}, you value ${compass.socialEnergy.toLowerCase()} and a rhythm defined by ${compass.journeyPace.toLowerCase()}. Rather than moving quickly between destinations, this journey builds intentionally toward its peak before allowing time for ${compass.restoration.toLowerCase()}.`;
}

export async function buildJourneyBlueprint(answers: OnboardingAnswers): Promise<JourneyBlueprint> {
  const profile = scoreProfile(answers);
  const { title: identityTitle, slug: identitySlug } = resolveIdentity(
    profile.archetypes.primary,
    profile.archetypes.secondary
  );
  const lodges = await getAllLodges();
  const lodgeMap = new Map(lodges.map((l) => [l.id, l]));

  const scores = scoreLodges(profile, lodges);
  const scoreMap = new Map(scores.map((s) => [s.lodgeId, s]));

  // One route search. sequenceJourney() is by definition rankJourneyRoutes(...)[0].sequence, so the lodges chosen are
  // identical; keeping the whole route also gives the narrative layer the legs and flags. If no route exists we fall
  // back to sequenceJourney(), which returns the same empty sequence it always has.
  const route = rankJourneyRoutes(profile, scores, lodges, { maxRoutes: 1 })[0] ?? null;
  const sequence = route ? route.sequence : sequenceJourney(profile, scores, lodges);
  const compass = buildCompass(profile);

  // The lodge's own memory and feel text, for the opening line of each card in the template path. One extra query for
  // the stops only; it never chooses lodges. If it fails, cards keep the plain allowlisted description.
  let factsMap = new Map<string, LodgeFacts>();
  try {
    factsMap = await loadLodgeFacts(sequence.entries.map((e) => e.lodgeId));
  } catch {
    factsMap = new Map<string, LodgeFacts>();
  }

  // What each stop does at this point of this journey (lib/sre/roleSentence.ts). The JSE only places a Nairobi lodge as
  // the first stop (the one-night gateway), so a first stop whose region says Nairobi is treated as the gateway night.
  const count = sequence.entries.length;
  const firstLodge = count > 0 ? lodgeMap.get(sequence.entries[0].lodgeId) : undefined;
  const gatewayNight = !!firstLodge && /nairobi/i.test(firstLodge.region);
  const purposeAt = (index: number, act: JourneyAct) =>
    roleSentence({ index, count, act, gatewayNight, adventure: compass.adventure, restoration: compass.restoration });

  const architecture: JourneyArchitectureStage[] = sequence.entries.map((e, i) => ({
    act: e.act,
    title: ACT_TITLES[e.act],
    purpose: purposeAt(i, e.act),
    lodgeId: e.lodgeId,
  }));

  // Traveler-facing text in this (template) path comes only from the allowlist in lib/sre/travelerSafeText.ts, from
  // lib/sre/intrigueLine.ts (which filters the lodge's memory and feel text the same way) and from
  // lib/sre/roleSentence.ts: knowledge-base fields such as bestUsedFor are written for administrators and are never
  // shown as they are.
  const experienceCards: ExperienceCard[] = sequence.entries.map((e, i) => {
    const lodge = lodgeMap.get(e.lodgeId)!;
    const score = scoreMap.get(e.lodgeId)!;
    const facts = factsMap.get(e.lodgeId);
    const description = safeDescription(lodge.whyChosen, lodge.name, lodge.region);
    return {
      lodgeId: lodge.id,
      name: lodge.name,
      region: lodge.region,
      journeyRole: lodge.experienceDNA.journeyRole,
      tags: lodge.experienceDNA.emotionalTone.slice(0, 3),
      emotionalDescription: intrigueLine({ memory: facts?.memory, feel: facts?.feel }, description, lodge.name, lodge.region, i),
      whySelected: score.strengths,
      tier: score.tier,
    };
  });

  const timeline: JourneyChapter[] = sequence.entries.map((e, i) => {
    const lodge = lodgeMap.get(e.lodgeId)!;
    const setting = settingLine(lodge.ecosystem);
    return {
      dayRange: e.dayRange,
      title: ACT_TITLES[e.act],
      region: lodge.region,
      purpose: purposeAt(i, e.act),
      lodgeId: lodge.id,
      highlights: setting ? [setting] : [],
    };
  });

  const regions = Array.from(new Set(sequence.entries.map((e) => lodgeMap.get(e.lodgeId)!.region)));
  const summary: JourneySummary = {
    journeyStyle: `${profile.comfortPhilosophy} ${compass.journeyPace === "Fast Expedition" ? "Expedition" : "Safari"}`,
    duration: profile.tripDuration,
    regions,
    philosophy: "Explore deeply. Rest intentionally. Return transformed.",
  };

  const blueprint: JourneyBlueprint = {
    identityTitle,
    identitySlug,
    journeyTheme: sequence.theme,
    journeyPhilosophy: buildPhilosophy(identityTitle, compass),
    compass,
    whyThisFits: buildWhyThisFits(identityTitle, compass),
    architecture,
    experienceCards,
    timeline,
    summary,
  };

  // Off by default (NARRATIVE_ENABLED). Never throws; on any problem it returns this same blueprint with template text.
  return enrichWithNarrative({ blueprint, answers, profile, route, scores, lodges });
}