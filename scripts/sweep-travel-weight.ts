// scripts/sweep-travel-weight.ts
// Sweeps TRAVEL_WEIGHT (score points lost per road hour) across the shared personas, through the
// REAL pipeline, to show what each weight does to Mara presence, fit and road hours.
//   npx tsx scripts/sweep-travel-weight.ts
//   npx tsx scripts/sweep-travel-weight.ts --weights=4,3,2,1.5   (default)
// Read-only: nothing is written to the DB. Uses each persona's recommended stop count.
//
// "mean fit" is the average SME score of the chosen lodges (before any travel penalty), so a drop
// in fit as the weight rises is the price of shorter roads. Road hours include the Nairobi arrival leg.

import { onboardingAnswersSchema } from "@/lib/validation/onboardingAnswers";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { prisma } from "@/lib/db/client";
import { rankJourneyRoutes, getStopRange } from "@/lib/jse/sequenceJourney";
import { zoneOf } from "@/lib/jse/regionTravel";
import { PERSONAS, assertScoredValues } from "./jse-personas";

const weightsArg = process.argv.find((a) => a.startsWith("--weights="));
const WEIGHTS = weightsArg
  ? weightsArg.split("=")[1].split(",").map(Number).filter((n) => Number.isFinite(n) && n >= 0)
  : [4, 3, 2, 1.5];

// Zones 8 (Mara East), 15 (Mara Central) and 9 (Mara North/West).
const MARA_ZONES = new Set<number>([8, 9, 15]);

interface Cell {
  stops: number; zones: string; names: string; hasMara: boolean;
  fit: number; road: number; longLegs: number; provisional: boolean;
}

async function main() {
  const lodges = await getAllLodges();
  const nameOf = new Map(lodges.map((l) => [l.id, l.name]));
  const perWeight = new Map<number, Cell[]>(WEIGHTS.map((w) => [w, []]));

  for (const [name, answers] of Object.entries(PERSONAS)) {
    const problems = assertScoredValues(answers);
    const parsed = onboardingAnswersSchema.safeParse(answers);
    if (problems.length || !parsed.success) {
      console.log(`\n=== ${name}: INVALID PERSONA, skipped`);
      continue;
    }
    const profile = scoreProfile(parsed.data);
    const scores = scoreLodges(profile, lodges);
    const scoreOf = new Map(scores.map((s) => [s.lodgeId, s.score]));
    const range = getStopRange(profile);

    console.log(`\n=== ${name}  (${profile.archetypes.primary}, ${range.recommended} stops recommended)`);
    for (const w of WEIGHTS) {
      const best = rankJourneyRoutes(profile, scores, lodges, { travelWeight: w, maxRoutes: 1 })[0];
      if (!best) { console.log(`  w=${String(w).padEnd(4)} no route found`); continue; }
      const ids = best.sequence.entries.map((e) => e.lodgeId);
      const cell: Cell = {
        stops: best.stops,
        zones: best.signature,
        names: ids.map((id) => nameOf.get(id) ?? id).join(" > "),
        hasMara: ids.some((id) => MARA_ZONES.has(zoneOf(id) as number)),
        fit: ids.reduce((s, id) => s + (scoreOf.get(id) ?? 0), 0) / Math.max(1, ids.length),
        road: best.totalRoadHoursWithArrival,
        longLegs: best.legs.filter((l) => l.tier === 3).length + (best.arrivalLeg.tier === 3 ? 1 : 0),
        provisional: best.usesProvisionalLegs,
      };
      perWeight.get(w)!.push(cell);
      console.log(`  w=${String(w).padEnd(4)} ${cell.zones.padEnd(14)} fit ${cell.fit.toFixed(1)}  road ${cell.road.toFixed(1)}h  long ${cell.longLegs}  Mara ${cell.hasMara ? "YES" : "no "}  ${cell.names}${cell.provisional ? "  [provisional]" : ""}`);
    }
  }

  console.log("\n=== SWEEP SUMMARY (per weight, across personas that got a route)");
  console.log("  weight  personas  with Mara  mean fit  road h (incl. arrival)  long legs  avg stops");
  for (const w of WEIGHTS) {
    const cs = perWeight.get(w)!;
    if (!cs.length) continue;
    const avg = (f: (c: Cell) => number) => cs.reduce((s, c) => s + f(c), 0) / cs.length;
    console.log(
      `  ${String(w).padEnd(6)}  ${String(cs.length).padEnd(8)}  ${String(cs.filter((c) => c.hasMara).length).padEnd(9)}  ` +
      `${avg((c) => c.fit).toFixed(1).padEnd(8)}  ${avg((c) => c.road).toFixed(1).padEnd(22)}  ${avg((c) => c.longLegs).toFixed(2).padEnd(9)}  ${avg((c) => c.stops).toFixed(1)}`
    );
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());