// lib/narrative/loadLodgeFacts.ts
// SERVER-ONLY. Loads the rich lodge fields that getAllLodges() does not carry.
// Reads defensively (every field optional) so one missing column degrades a single
// fact instead of breaking the journey. Relation names are copied from
// scripts/import-knowledge-base.ts.

import { prisma } from "@/lib/db/client";
import type { LodgeFacts, LodgeTravelerMatchFacts } from "./types";

type Rec = Record<string, unknown>;

const str = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const arr = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim().length > 0).map((x) => x.trim()) : [];
const rec = (v: unknown): Rec => (v && typeof v === "object" ? (v as Rec) : {});

export async function loadLodgeFacts(lodgeIds: string[]): Promise<Map<string, LodgeFacts>> {
  const ids = Array.from(new Set(lodgeIds));
  const out = new Map<string, LodgeFacts>();
  if (ids.length === 0) return out;

  const [rows, matchRows] = await Promise.all([
    prisma.lodge.findMany({
      where: { id: { in: ids } },
      include: { experienceDna: true, narrative: true, journeyIntelligence: true, recommendationNotes: true },
    }),
    prisma.lodgeTravelerMatch.findMany({ where: { lodgeId: { in: ids } } }),
  ]);

  const matchesByLodge = new Map<string, LodgeTravelerMatchFacts[]>();
  for (const raw of matchRows) {
    const m = rec(raw);
    const lodgeId = str(m.lodgeId);
    if (!lodgeId) continue;
    const list = matchesByLodge.get(lodgeId) ?? [];
    list.push({
      fitType: str(m.fitType) ?? "",
      category: str(m.category) ?? "",
      archetype: str(m.archetype) ?? "",
      reasoning: str(m.reasoning) ?? "",
      mismatch: arr(m.mismatchConditions),
    });
    matchesByLodge.set(lodgeId, list);
  }

  for (const row of rows) {
    const dna = rec(row.experienceDna);
    const nar = rec(row.narrative);
    const ji = rec(row.journeyIntelligence);
    const rn = rec(row.recommendationNotes);
    const sensory = rec(nar.sensorySignature);

    out.set(row.id, {
      lodgeId: row.id,
      name: row.name,
      region: row.region,
      ecosystem: String(row.ecosystem ?? ""),
      journeyRole: str(dna.journeyRole) ?? "",
      emotionalTone: arr(dna.emotionalTone),
      comfortPhilosophy: arr(dna.comfortPhilosophy),
      comfortPhilosophyDetailed: str(dna.comfortPhilosophyDetailed),
      experiencePace: str(dna.experiencePace),
      socialDynamic: str(dna.socialDynamic),
      character: str(nar.whyChosen),
      feel: str(nar.emotionalFeel),
      memory: str(nar.signatureMemory),
      sensory: { visual: arr(sensory.visual), auditory: arr(sensory.auditory), olfactory: arr(sensory.olfactory) },
      hiddenGems: arr(nar.hiddenGems),
      positiveSignals: arr(nar.positiveSignals),
      expectation: str(nar.expectationManagement),
      whatComesBefore: str(ji.whatShouldComeBefore),
      whatComesAfter: str(ji.whatShouldComeAfter),
      transition: str(ji.emotionalTransitionRationale),
      idealStay: str(ji.idealStayDuration),
      mainLimitation: str(rn.mainLimitation),
      positioning: str(rn.positioningSummary),
      travelerMatches: matchesByLodge.get(row.id) ?? [],
    });
  }
  return out;
}