// lib/narrative/applyNarrative.ts
// Pure function: copies a VALIDATED narrative into the existing blueprint fields. Lodges, order, days,
// regions, tags and tiers are never touched. If the narrative's lodges do not match the blueprint
// exactly (same ids, same order) it returns null and the caller keeps the template text.
// travelerNote has no home in JourneyBlueprint yet, so it is returned beside it.

import type { JourneyBlueprint } from "@/types/journey";
import type { JourneyNarrative } from "./types";

export interface AppliedNarrative {
  blueprint: JourneyBlueprint;
  travelerNote: string | null;
}

export function applyNarrative(blueprint: JourneyBlueprint, narrative: JourneyNarrative): AppliedNarrative | null {
  const ids = blueprint.timeline.map((c) => c.lodgeId);
  if (ids.length !== narrative.stops.length) return null;
  if (!ids.every((id, i) => narrative.stops[i].lodgeId === id)) return null;

  const byLodge = new Map(narrative.stops.map((s) => [s.lodgeId, s]));
  if (byLodge.size !== ids.length) return null;
  if (!blueprint.architecture.every((a) => byLodge.has(a.lodgeId))) return null;
  if (!blueprint.experienceCards.every((c) => byLodge.has(c.lodgeId))) return null;

  const next: JourneyBlueprint = {
    ...blueprint,
    journeyPhilosophy: narrative.journeyPhilosophy,
    whyThisFits: narrative.whyThisFits,
    architecture: blueprint.architecture.map((a) => ({ ...a, purpose: byLodge.get(a.lodgeId)!.actLine })),
    timeline: blueprint.timeline.map((c) => {
      const s = byLodge.get(c.lodgeId)!;
      return { ...c, purpose: s.timelinePurpose, highlights: [s.timelineDetail] };
    }),
    experienceCards: blueprint.experienceCards.map((c) => {
      const s = byLodge.get(c.lodgeId)!;
      return { ...c, emotionalDescription: s.cardReason, whySelected: [...s.whySelected] };
    }),
  };

  return { blueprint: next, travelerNote: narrative.travelerNote };
}