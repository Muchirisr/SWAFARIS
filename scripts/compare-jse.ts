// scripts/compare-jse.ts
// Old-vs-new JSE comparison on personas, through the REAL pipeline
// (validate -> scoreProfile -> getAllLodges -> scoreLodges), then both sequencers.
//   npx tsx scripts/compare-jse.ts            (recommended stop count)
//   npx tsx scripts/compare-jse.ts --stops=3  (force a stop count, clamped to the allowed range)
// Read-only: nothing is written to the DB.
//
// Road hours, long legs and longest leg INCLUDE the Nairobi arrival leg for BOTH engines, so the
// old and new numbers are comparable. The arrival leg comes from lib/jse/regionTravel (do NOT
// define a local copy here: a local copy once made this script disagree with the engine).
// Personas live in scripts/jse-personas.ts.

import { onboardingAnswersSchema } from "@/lib/validation/onboardingAnswers";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { prisma } from "@/lib/db/client";
import { rankJourneyRoutes, getStopRange, type RankedRoute } from "@/lib/jse/sequenceJourney";
import { sequenceJourneyLegacy } from "./legacy/sequenceJourneyLegacy";
import { zoneOf, legHours, arrivalLegHours, ZONES, LODGE_PLACEMENT } from "@/lib/jse/regionTravel";
import { PERSONAS, assertScoredValues } from "./jse-personas";

const stopsArg = process.argv.find((arg) => arg.startsWith("--stops="));
const forcedStops = stopsArg ? Number(stopsArg.split("=")[1]) : undefined;

const tierById = new Map<string, string>();
const zlabel = (id: string) => { const z = zoneOf(id); return z === null ? "UNPLACED" : `${z} ${ZONES[z].split(" ")[0]}, ${tierById.get(id) ?? "?"}`; };

// Arrival-inclusive helpers (the first lodge's arrival leg from Nairobi, then the legs between stops).
const arrivalHoursOf = (ids: string[]) => (ids.length ? arrivalLegHours(ids[0])?.hours ?? 0 : 0);
const hoursOf = (ids: string[]) =>
  arrivalHoursOf(ids) + ids.slice(1).reduce((s, id, i) => s + (legHours(ids[i], id)?.hours ?? 0), 0);
const tier3Of = (ids: string[]) =>
  (ids.length && arrivalLegHours(ids[0])?.tier === 3 ? 1 : 0) +
  ids.slice(1).filter((id, i) => legHours(ids[i], id)?.tier === 3).length;
const maxLeg = (ids: string[]) =>
  Math.max(arrivalHoursOf(ids), ids.slice(1).reduce((m, id, i) => Math.max(m, legHours(ids[i], id)?.hours ?? 0), 0));
const badRanges = (ranges: string[]) => ranges.filter((r) => { const m = r.match(/(\d+)-(\d+)/); return m && +m[2] <= +m[1]; }).length;

async function main() {
  const lodges = await getAllLodges();
  const nameOf = new Map(lodges.map((l) => [l.id, l.name]));
  lodges.forEach((l) => tierById.set(l.id, String(l.budgetTier)));
  const unmapped = lodges.filter((l) => !(l.id in LODGE_PLACEMENT)).map((l) => l.id);
  if (unmapped.length) console.log(`WARNING: ${unmapped.length} DB lodge(s) have no zone mapping and can never be routed:`, unmapped, "\n");

  interface Row {
    name: string; oldH: number; newH: number; oldT3: number; newT3: number; oldBad: number;
    prov: boolean; capRelaxed: boolean; zoneRelaxed: boolean; btRelaxed: boolean; rgRelaxed: boolean; bdRelaxed: boolean; gateway: boolean; newMax: number;
    // matched stop count (new engine forced to the old engine's number of stops) so fit is comparable
    matched: boolean; oldS: number; matchedS: number;
  }
  const rows: Row[] = [];

  for (const [name, answers] of Object.entries(PERSONAS)) {
    const scoredProblems = assertScoredValues(answers);
    const parsed = onboardingAnswersSchema.safeParse(answers);
    if (scoredProblems.length || !parsed.success) {
      console.log(`\n=== ${name}: INVALID PERSONA (fix the values, then re-run)`);
      for (const p of scoredProblems) console.log(`    ${p}`);
      if (!parsed.success) for (const i of parsed.error.issues) console.log(`    ${i.path.map(String).join(".")}: ${i.message}`);
      continue;
    }
    const profile = scoreProfile(parsed.data);
    const scores = scoreLodges(profile, lodges);
    const scoreOf = new Map(scores.map((s) => [s.lodgeId, s.score]));
    const mean = (ids: string[]) => ids.reduce((s, id) => s + (scoreOf.get(id) ?? 0), 0) / Math.max(1, ids.length);
    const range = getStopRange(profile);

    const oldSeq = sequenceJourneyLegacy(profile, scores, lodges);
    const oldIds = oldSeq.entries.map((e) => e.lodgeId);
    const ranked = rankJourneyRoutes(profile, scores, lodges, { stops: forcedStops, maxRoutes: 3 });
    const best = ranked[0];
    const redo: RankedRoute | undefined = best
      ? rankJourneyRoutes(profile, scores, lodges, { stops: forcedStops, excludeSignatures: [best.signature], maxRoutes: 1 })[0]
      : undefined;
    const matchedRoute = rankJourneyRoutes(profile, scores, lodges, { stops: oldIds.length, maxRoutes: 1 })[0];

    console.log(`\n=== ${name}  [resolved: ${profile.archetypes.primary} / ${profile.subArchetype} / ${profile.tripDuration}; budget: ${profile.budgetTier}]`);
    console.log(`    JSE inputs: journeyPace ${profile.dimensions.journeyPace}, recoveryNeed ${profile.dimensions.recoveryNeed}, travelIntention ${profile.dimensions.travelIntention}; stops ${range.min}-${range.max}, recommended ${range.recommended}, min stay ${range.minStayDays}d`);
    console.log(`  OLD  ${oldSeq.entries.map((e) => `${e.dayRange} ${nameOf.get(e.lodgeId)} (${zlabel(e.lodgeId)})`).join("  ->  ")}`);
    console.log(`       ${oldIds.length} stops, road ${hoursOf(oldIds).toFixed(1)}h (arrival ${arrivalHoursOf(oldIds).toFixed(1)}h), long legs ${tier3Of(oldIds)}, mean fit ${mean(oldIds).toFixed(1)}`);
    if (!best) { console.log("  NEW  no route found"); continue; }
    const show = (tag: string, r: RankedRoute) => {
      const ids = r.sequence.entries.map((e) => e.lodgeId);
      console.log(`  ${tag} ${r.sequence.entries.map((e) => `${e.dayRange} ${nameOf.get(e.lodgeId)} (${zlabel(e.lodgeId)})`).join("  ->  ")}`);
      console.log(`       ${r.stops} stops, road ${r.totalRoadHoursWithArrival}h (arrival ${r.arrivalLeg.hours.toFixed(2)}h), longest leg ${maxLeg(ids).toFixed(1)}h, long legs ${tier3Of(ids)}, mean fit ${mean(ids).toFixed(1)}` +
        `${r.gatewayNight ? "\n       Nairobi gateway night (1 day)" : ""}` +
        `${r.fatigueNote ? `\n       fatigue: ${r.fatigueNote}` : ""}${r.usesProvisionalLegs ? "\n       uses provisional legs" : ""}` +
        `${r.longLegCapRelaxed ? "\n       long-leg cap relaxed" : ""}${r.zoneRuleRelaxed ? "\n       same-zone lodges kept adjacent (zone-once rule eased)" : ""}` +
        `${r.budgetRuleRelaxed ? "\n       BUDGET BAND EASED: a lodge sits outside the traveler's band (1 tier above to 2 below)" : ""}${r.regionRuleRelaxed ? "\n       per-region lodge cap eased" : ""}${r.backtrackRuleRelaxed ? "\n       no-doubling-back rule eased" : ""}`);
    };
    show("NEW ", best);
    if (redo) show("REDO", redo); else console.log("  REDO none available");

    const newIds = best.sequence.entries.map((e) => e.lodgeId);
    const matched = !!matchedRoute && matchedRoute.stops === oldIds.length;
    rows.push({
      name, oldH: hoursOf(oldIds), newH: best.totalRoadHoursWithArrival, oldT3: tier3Of(oldIds), newT3: tier3Of(newIds),
      oldBad: badRanges(oldSeq.entries.map((e) => e.dayRange)), prov: best.usesProvisionalLegs,
      capRelaxed: best.longLegCapRelaxed, zoneRelaxed: best.zoneRuleRelaxed, btRelaxed: best.backtrackRuleRelaxed, rgRelaxed: best.regionRuleRelaxed, bdRelaxed: best.budgetRuleRelaxed,
      gateway: best.gatewayNight, newMax: maxLeg(newIds),
      matched, oldS: mean(oldIds), matchedS: matched ? mean(matchedRoute.sequence.entries.map((e) => e.lodgeId)) : 0,
    });
  }

  if (rows.length) {
    const avg = (rs: Row[], f: (r: Row) => number) => rs.reduce((s, r) => s + f(r), 0) / Math.max(1, rs.length);
    const m = rows.filter((r) => r.matched);
    console.log("\n=== SUMMARY (" + rows.length + " personas; road hours include the Nairobi arrival leg)");
    console.log(`  road hours        old ${avg(rows, (r) => r.oldH).toFixed(1)}  ->  new ${avg(rows, (r) => r.newH).toFixed(1)}   (new uses its own recommended stop count)`);
    console.log(`  long legs         old ${avg(rows, (r) => r.oldT3).toFixed(1)}  ->  new ${avg(rows, (r) => r.newT3).toFixed(1)}`);
    console.log(`  longest new leg   ${Math.max(...rows.map((r) => r.newMax)).toFixed(1)}h`);
    console.log(`  FIT, same number of stops (${m.length}/${rows.length} personas where the new engine could match the old stop count):`);
    if (m.length) console.log(`                    old ${avg(m, (r) => r.oldS).toFixed(1)}  ->  new ${avg(m, (r) => r.matchedS).toFixed(1)}   (the cost of geography)`);
    console.log(`  old routes with a broken day range: ${rows.filter((r) => r.oldBad > 0).length}/${rows.length}`);
    console.log(`  new routes using provisional legs: ${rows.filter((r) => r.prov).length}/${rows.length}; long-leg cap relaxed: ${rows.filter((r) => r.capRelaxed).length}/${rows.length}; same-zone repeats (adjacent only): ${rows.filter((r) => r.zoneRelaxed).length}/${rows.length}`);
    console.log(`  new routes starting with a Nairobi gateway night: ${rows.filter((r) => r.gateway).length}/${rows.length}; budget band eased: ${rows.filter((r) => r.bdRelaxed).length}/${rows.length}; per-region cap eased: ${rows.filter((r) => r.rgRelaxed).length}/${rows.length}; no-doubling-back rule eased: ${rows.filter((r) => r.btRelaxed).length}/${rows.length}`);
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());