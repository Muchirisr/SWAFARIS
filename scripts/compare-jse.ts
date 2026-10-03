// scripts/compare-jse.ts
// Old-vs-new JSE comparison on personas, through the REAL pipeline
// (validate -> scoreProfile -> getAllLodges -> scoreLodges), then both sequencers.
//   npx tsx scripts/compare-jse.ts            (recommended stop count)
//   npx tsx scripts/compare-jse.ts --stops=3  (force a stop count, clamped to the allowed range)
// Read-only: nothing is written to the DB.

import type { OnboardingAnswers } from "@/types/stm";
import { onboardingAnswersSchema } from "@/lib/validation/onboardingAnswers";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { prisma } from "@/lib/db/client";
import { rankJourneyRoutes, getStopRange, type RankedRoute } from "@/lib/jse/sequenceJourney";
import { sequenceJourneyLegacy } from "./legacy/sequenceJourneyLegacy";
import { zoneOf, legHours, ZONES, LODGE_PLACEMENT } from "@/lib/jse/regionTravel";

const base = { hiddenIntent: "" };

// Every scored value below is a key of the scale tables in lib/stm/scoreProfile.ts.
// NOTE: onboardingAnswersSchema accepts any non-empty string for these fields and scoreProfile
// silently falls back to 50 for unknown strings, so assertScoredValues (below) is what actually
// protects this script from a mistyped value. Personas are designed by ANSWER PATTERN; the
// archetype scoreProfile actually resolves is printed and is never assumed from the label.
const PERSONAS: Record<string, OnboardingAnswers> = {
  "Burned-out executive, 7d": { ...base, travelIntention: "Recovery", transformationGoal: "Feel refreshed", recoveryState: "Burned out",
    desiredEnergyLevel: "Restorative", journeyPace: "Slow Immersion", natureConnection: "Wildlife Interest", comfortPhilosophy: "Quiet Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Classic Experience", budgetTier: "Luxury", tripDuration: "6-8 Days" },
  "Adventure-luxury couple, 10d": { ...base, travelIntention: "Celebration", transformationGoal: "Rediscover yourself", recoveryState: "Energized",
    desiredEnergyLevel: "High Energy", journeyPace: "Fast Expedition", natureConnection: "Wildlife Interest", comfortPhilosophy: "Adventure Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Hidden Gem Seeker", budgetTier: "Ultra Luxury", tripDuration: "9-12 Days" },
  "First-time safari, 4d": { ...base, travelIntention: "Adventure", transformationGoal: "Feel refreshed", recoveryState: "Energized",
    desiredEnergyLevel: "Balanced", journeyPace: "Fast Expedition", natureConnection: "Wildlife Interest", comfortPhilosophy: "Comfort Luxury",
    socialPreference: "Social Exploration", authenticityAppetite: "Classic Experience", budgetTier: "Mid-range", tripDuration: "3-5 Days" },
  "Conservation slow traveler, 13d": { ...base, travelIntention: "Recovery", transformationGoal: "Rediscover yourself", recoveryState: "Burned out",
    desiredEnergyLevel: "Balanced", journeyPace: "Slow Immersion", natureConnection: "Conservation Connection", comfortPhilosophy: "Authentic Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Hidden Gem Seeker", budgetTier: "Premium", tripDuration: "13+ Days" },
  "Nature photographer, 10d": { ...base, travelIntention: "Adventure", transformationGoal: "Rediscover yourself", recoveryState: "Energized",
    desiredEnergyLevel: "Balanced", journeyPace: "Slow Immersion", natureConnection: "Wildlife Interest", comfortPhilosophy: "Authentic Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Hidden Gem Seeker", budgetTier: "Luxury", tripDuration: "9-12 Days" },
  "Social celebration group, 7d": { ...base, travelIntention: "Celebration", transformationGoal: "Feel refreshed", recoveryState: "Energized",
    desiredEnergyLevel: "High Energy", journeyPace: "Fast Expedition", natureConnection: "Wildlife Interest", comfortPhilosophy: "Comfort Luxury",
    socialPreference: "Social Exploration", authenticityAppetite: "Classic Experience", budgetTier: "Mid-range", tripDuration: "6-8 Days" },
  "Budget student, 7d": { ...base, travelIntention: "Adventure", transformationGoal: "Rediscover yourself", recoveryState: "Energized",
    desiredEnergyLevel: "High Energy", journeyPace: "Fast Expedition", natureConnection: "Conservation Connection", comfortPhilosophy: "Comfort Luxury",
    socialPreference: "Social Exploration", authenticityAppetite: "Hidden Gem Seeker", budgetTier: "Value", tripDuration: "6-8 Days" },
  "Exclusive restoration, 13d": { ...base, travelIntention: "Recovery", transformationGoal: "Feel refreshed", recoveryState: "Burned out",
    desiredEnergyLevel: "Restorative", journeyPace: "Slow Immersion", natureConnection: "Wildlife Interest", comfortPhilosophy: "Exclusive Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Classic Experience", budgetTier: "Ultra Luxury", tripDuration: "13+ Days" },

  // --- added: balanced-pace and transformation-led personas ---
  "Reconnecting couple, balanced pace, 8d": { ...base, travelIntention: "Connection", transformationGoal: "Reconnect with someone", recoveryState: "Seeking clarity",
    desiredEnergyLevel: "Balanced", journeyPace: "Balanced Exploration", natureConnection: "Nature Immersion", comfortPhilosophy: "Authentic Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Curious Explorer", budgetTier: "Luxury", tripDuration: "6-8 Days" },
  "Family milestone, balanced pace, 10d": { ...base, travelIntention: "Connection", transformationGoal: "Create memories", recoveryState: "Inspired",
    desiredEnergyLevel: "Balanced", journeyPace: "Balanced Exploration", natureConnection: "Scenic Appreciation", comfortPhilosophy: "Comfort Luxury",
    socialPreference: "Balanced Connection", authenticityAppetite: "Classic Experience", budgetTier: "Premium", tripDuration: "9-12 Days" },
  "Cultural immersion explorer, 13d": { ...base, travelIntention: "Discovery", transformationGoal: "Gain perspective", recoveryState: "Curious",
    desiredEnergyLevel: "Balanced", journeyPace: "Balanced Exploration", natureConnection: "Scenic Appreciation", comfortPhilosophy: "Authentic Luxury",
    socialPreference: "Social Exploration", authenticityAppetite: "Deep Cultural Immersion", budgetTier: "Premium", tripDuration: "13+ Days" },
  "Transformation seeker, slow, 10d": { ...base, travelIntention: "Transformation", transformationGoal: "Gain perspective", recoveryState: "Seeking clarity",
    desiredEnergyLevel: "Restorative", journeyPace: "Slow Immersion", natureConnection: "Nature Immersion", comfortPhilosophy: "Quiet Luxury",
    socialPreference: "Private Escape", authenticityAppetite: "Hidden Gem Seeker", budgetTier: "Luxury", tripDuration: "9-12 Days" },
  "Curious first-timer, balanced pace, 4d": { ...base, travelIntention: "Discovery", transformationGoal: "Experience something unforgettable", recoveryState: "Curious",
    desiredEnergyLevel: "Balanced", journeyPace: "Balanced Exploration", natureConnection: "Wildlife Interest", comfortPhilosophy: "Comfort Luxury",
    socialPreference: "Balanced Connection", authenticityAppetite: "Curious Explorer", budgetTier: "Mid-range", tripDuration: "3-5 Days" },
};

// Copied from the key sets of the scale tables in lib/stm/scoreProfile.ts. If scoreProfile's
// options change, update this list (the script will otherwise reject the persona, not mis-score it).
const SCORED_VALUES: Partial<Record<keyof OnboardingAnswers, string[]>> = {
  travelIntention: ["Discovery", "Adventure", "Connection", "Recovery", "Celebration", "Learning", "Transformation"],
  transformationGoal: ["Feel refreshed", "Reconnect with someone", "Create memories", "Rediscover yourself", "Gain perspective", "Celebrate a milestone", "Experience something unforgettable"],
  recoveryState: ["Energized", "Curious", "Inspired", "Burned out", "Overwhelmed", "Seeking clarity", "Need to disconnect"],
  desiredEnergyLevel: ["Restorative", "Balanced", "High Energy"],
  journeyPace: ["Slow Immersion", "Balanced Exploration", "Fast Expedition"],
  natureConnection: ["Scenic Appreciation", "Wildlife Interest", "Nature Immersion", "Conservation Connection"],
  socialPreference: ["Private Escape", "Balanced Connection", "Social Exploration"],
  authenticityAppetite: ["Classic Experience", "Curious Explorer", "Hidden Gem Seeker", "Deep Cultural Immersion"],
};

function assertScoredValues(a: OnboardingAnswers): string[] {
  const problems: string[] = [];
  for (const [field, allowed] of Object.entries(SCORED_VALUES) as [keyof OnboardingAnswers, string[]][]) {
    if (!allowed.includes(String(a[field]))) problems.push(`${field}: "${a[field]}" is not a scored option (scoreProfile would silently use 50)`);
  }
  return problems;
}

const stopsArg = process.argv.find((arg) => arg.startsWith("--stops="));
const forcedStops = stopsArg ? Number(stopsArg.split("=")[1]) : undefined;

const zlabel = (id: string) => { const z = zoneOf(id); return z === null ? "UNPLACED" : `${z} ${ZONES[z].split(" ")[0]}`; };
const hoursOf = (ids: string[]) => ids.slice(1).reduce((s, id, i) => s + (legHours(ids[i], id)?.hours ?? 0), 0);
const tier3Of = (ids: string[]) => ids.slice(1).filter((id, i) => legHours(ids[i], id)?.tier === 3).length;
const badRanges = (ranges: string[]) => ranges.filter((r) => { const m = r.match(/(\d+)-(\d+)/); return m && +m[2] <= +m[1]; }).length;
const maxLeg = (ids: string[]) => ids.slice(1).reduce((m, id, i) => Math.max(m, legHours(ids[i], id)?.hours ?? 0), 0);

async function main() {
  const lodges = await getAllLodges();
  const nameOf = new Map(lodges.map((l) => [l.id, l.name]));
  const unmapped = lodges.filter((l) => !(l.id in LODGE_PLACEMENT)).map((l) => l.id);
  if (unmapped.length) console.log(`WARNING: ${unmapped.length} DB lodge(s) have no zone mapping and can never be routed:`, unmapped, "\n");

  interface Row {
    name: string; oldH: number; newH: number; oldT3: number; newT3: number; oldBad: number;
    prov: boolean; capRelaxed: boolean; zoneRelaxed: boolean; newMax: number;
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

    console.log(`\n=== ${name}  [resolved: ${profile.archetypes.primary} / ${profile.subArchetype} / ${profile.tripDuration}]`);
    console.log(`    JSE inputs: journeyPace ${profile.dimensions.journeyPace}, recoveryNeed ${profile.dimensions.recoveryNeed}, travelIntention ${profile.dimensions.travelIntention}; stops ${range.min}-${range.max}, recommended ${range.recommended}, min stay ${range.minStayDays}d`);
    console.log(`  OLD  ${oldSeq.entries.map((e) => `${e.dayRange} ${nameOf.get(e.lodgeId)} (${zlabel(e.lodgeId)})`).join("  ->  ")}`);
    console.log(`       ${oldIds.length} stops, road ${hoursOf(oldIds).toFixed(1)}h, long legs ${tier3Of(oldIds)}, mean fit ${mean(oldIds).toFixed(1)}`);
    if (!best) { console.log("  NEW  no route found"); continue; }
    const show = (tag: string, r: RankedRoute) => {
      const ids = r.sequence.entries.map((e) => e.lodgeId);
      console.log(`  ${tag} ${r.sequence.entries.map((e) => `${e.dayRange} ${nameOf.get(e.lodgeId)} (${zlabel(e.lodgeId)})`).join("  ->  ")}`);
      console.log(`       ${r.stops} stops, road ${r.totalRoadHours}h, longest leg ${maxLeg(ids).toFixed(1)}h, long legs ${tier3Of(ids)}, mean fit ${mean(ids).toFixed(1)}` +
        `${r.fatigueNote ? `\n       fatigue: ${r.fatigueNote}` : ""}${r.usesProvisionalLegs ? "\n       uses provisional legs" : ""}` +
        `${r.longLegCapRelaxed ? "\n       long-leg cap relaxed" : ""}${r.zoneRuleRelaxed ? "\n       same-zone lodges kept adjacent (zone-once rule eased)" : ""}`);
    };
    show("NEW ", best);
    if (redo) show("REDO", redo); else console.log("  REDO none available");

    const newIds = best.sequence.entries.map((e) => e.lodgeId);
    const matched = !!matchedRoute && matchedRoute.stops === oldIds.length;
    rows.push({
      name, oldH: hoursOf(oldIds), newH: best.totalRoadHours, oldT3: tier3Of(oldIds), newT3: tier3Of(newIds),
      oldBad: badRanges(oldSeq.entries.map((e) => e.dayRange)), prov: best.usesProvisionalLegs,
      capRelaxed: best.longLegCapRelaxed, zoneRelaxed: best.zoneRuleRelaxed, newMax: maxLeg(newIds),
      matched, oldS: mean(oldIds), matchedS: matched ? mean(matchedRoute.sequence.entries.map((e) => e.lodgeId)) : 0,
    });
  }

  if (rows.length) {
    const avg = (rs: Row[], f: (r: Row) => number) => rs.reduce((s, r) => s + f(r), 0) / Math.max(1, rs.length);
    const m = rows.filter((r) => r.matched);
    console.log("\n=== SUMMARY (" + rows.length + " personas)");
    console.log(`  road hours        old ${avg(rows, (r) => r.oldH).toFixed(1)}  ->  new ${avg(rows, (r) => r.newH).toFixed(1)}   (new uses its own recommended stop count)`);
    console.log(`  long legs         old ${avg(rows, (r) => r.oldT3).toFixed(1)}  ->  new ${avg(rows, (r) => r.newT3).toFixed(1)}`);
    console.log(`  longest new leg   ${Math.max(...rows.map((r) => r.newMax)).toFixed(1)}h`);
    console.log(`  FIT, same number of stops (${m.length}/${rows.length} personas where the new engine could match the old stop count):`);
    if (m.length) console.log(`                    old ${avg(m, (r) => r.oldS).toFixed(1)}  ->  new ${avg(m, (r) => r.matchedS).toFixed(1)}   (the cost of geography)`);
    console.log(`  old routes with a broken day range: ${rows.filter((r) => r.oldBad > 0).length}/${rows.length}`);
    console.log(`  new routes using provisional legs: ${rows.filter((r) => r.prov).length}/${rows.length}; long-leg cap relaxed: ${rows.filter((r) => r.capRelaxed).length}/${rows.length}; same-zone repeats (adjacent only): ${rows.filter((r) => r.zoneRelaxed).length}/${rows.length}`);
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());