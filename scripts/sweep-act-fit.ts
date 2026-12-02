// scripts/sweep-act-fit.ts
// Sweeps the JSE act-fit penalties (option A) across the shared personas, through the REAL pipeline.
// Act fit: a lodge whose native act (from its journey role) is one step from the slot costs `neighbor`
// points; each further step costs `extra` more. Today: neighbor 8, extra 20.
//   npx tsx scripts/sweep-act-fit.ts
//   npx tsx scripts/sweep-act-fit.ts --sets=8:20,6:12,4:8,4:4   (default; neighbor:extra pairs)
// Read-only: nothing is written to the DB. Uses each persona's recommended stop count and the
// default TRAVEL_WEIGHT.
//
// Columns: "mismatch" = stops whose lodge role does not match the slot's act (the cost of softer
// act fit); "fit" = mean SME score of the chosen lodges (before any travel or act penalty).

import { onboardingAnswersSchema } from "@/lib/validation/onboardingAnswers";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { prisma } from "@/lib/db/client";
import { rankJourneyRoutes, ROLE_TO_ACT } from "@/lib/jse/sequenceJourney";
import { zoneOf } from "@/lib/jse/regionTravel";
import { PERSONAS, assertScoredValues } from "./jse-personas";

const setsArg = process.argv.find((a) => a.startsWith("--sets="));
const SETS: Array<{ neighbor: number; extra: number }> = (setsArg ? setsArg.split("=")[1] : "8:20,6:12,4:8,4:4")
  .split(",")
  .map((p) => { const [n, e] = p.split(":").map(Number); return { neighbor: n, extra: e }; })
  .filter((s) => Number.isFinite(s.neighbor) && Number.isFinite(s.extra));

const MARA_ZONES = new Set<number>([8, 9, 15]);

/** Retries a DB call a few times: Supabase sometimes drops idle connections (Prisma P1017). */
async function withRetry<T>(fn: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try { return await fn(); }
    catch (e) {
      if (i >= tries) throw e;
      console.log(`DB call failed (attempt ${i}/${tries}), retrying...`);
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
}

interface Cell {
  stops: number; zones: string; names: string; hasMara: boolean;
  fit: number; road: number; longLegs: number; mismatch: number; provisional: boolean;
}

async function main() {
  const lodges = await withRetry(() => getAllLodges());
  const lodgeById = new Map(lodges.map((l) => [l.id, l]));
  const perSet = new Map<string, Cell[]>(SETS.map((s) => [`${s.neighbor}:${s.extra}`, []]));

  for (const [name, answers] of Object.entries(PERSONAS)) {
    const problems = assertScoredValues(answers);
    const parsed = onboardingAnswersSchema.safeParse(answers);
    if (problems.length || !parsed.success) { console.log(`\n=== ${name}: INVALID PERSONA, skipped`); continue; }
    const profile = scoreProfile(parsed.data);
    const scores = scoreLodges(profile, lodges);
    const scoreOf = new Map(scores.map((s) => [s.lodgeId, s.score]));

    console.log(`\n=== ${name}  (${profile.archetypes.primary})`);
    for (const set of SETS) {
      const label = `${set.neighbor}:${set.extra}`;
      const best = rankJourneyRoutes(profile, scores, lodges, {
        neighborActPenalty: set.neighbor, extraActStepPenalty: set.extra, maxRoutes: 1,
      })[0];
      if (!best) { console.log(`  ${label.padEnd(6)} no route found`); continue; }
      const ids = best.sequence.entries.map((e) => e.lodgeId);
      const mismatch = best.sequence.entries.filter(
        (e) => ROLE_TO_ACT[lodgeById.get(e.lodgeId)!.experienceDNA.journeyRole] !== e.act
      ).length;
      const cell: Cell = {
        stops: best.stops,
        zones: best.signature,
        names: ids.map((id) => lodgeById.get(id)?.name ?? id).join(" > "),
        hasMara: ids.some((id) => MARA_ZONES.has(zoneOf(id) as number)),
        fit: ids.reduce((s, id) => s + (scoreOf.get(id) ?? 0), 0) / Math.max(1, ids.length),
        road: best.totalRoadHoursWithArrival,
        longLegs: best.legs.filter((l) => l.tier === 3).length + (best.arrivalLeg.tier === 3 ? 1 : 0),
        mismatch,
        provisional: best.usesProvisionalLegs,
      };
      perSet.get(label)!.push(cell);
      console.log(
        `  ${label.padEnd(6)} ${cell.zones.padEnd(14)} fit ${cell.fit.toFixed(1)}  road ${cell.road.toFixed(1)}h  long ${cell.longLegs}  ` +
        `mismatch ${cell.mismatch}/${cell.stops}  Mara ${cell.hasMara ? "YES" : "no "}  ${cell.names}${cell.provisional ? "  [provisional]" : ""}`
      );
    }
  }

  console.log("\n=== ACT-FIT SWEEP SUMMARY (neighbor:extra, across personas that got a route)");
  console.log("  set     personas  with Mara  mean fit  road h (incl. arrival)  long legs  mismatched stops/route  avg stops");
  for (const set of SETS) {
    const label = `${set.neighbor}:${set.extra}`;
    const cs = perSet.get(label)!;
    if (!cs.length) continue;
    const avg = (f: (c: Cell) => number) => cs.reduce((s, c) => s + f(c), 0) / cs.length;
    console.log(
      `  ${label.padEnd(6)}  ${String(cs.length).padEnd(8)}  ${String(cs.filter((c) => c.hasMara).length).padEnd(9)}  ` +
      `${avg((c) => c.fit).toFixed(1).padEnd(8)}  ${avg((c) => c.road).toFixed(1).padEnd(22)}  ${avg((c) => c.longLegs).toFixed(2).padEnd(9)}  ` +
      `${avg((c) => c.mismatch).toFixed(2).padEnd(22)}  ${avg((c) => c.stops).toFixed(1)}`
    );
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());