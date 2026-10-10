// scripts/mara-diagnostic.ts
// Read-only diagnostic: WHY does Mara rarely make it into routes?
// For each shared persona, through the REAL pipeline (validate -> scoreProfile -> getAllLodges -> scoreLodges):
//   - the top lodges overall (score, zone, journey role, arrival hours from Nairobi)
//   - the best Mara lodges (zones 8, 9, 15): rank, score, gap to #1, journey role
//   - how many Mara lodges SME excluded
// and finally the average SME score per zone across all personas.
//   npx tsx scripts/mara-diagnostic.ts
// Nothing is written to the DB. No routing is done here: this isolates SME fit from the route search.

import { onboardingAnswersSchema } from "@/lib/validation/onboardingAnswers";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { prisma } from "@/lib/db/client";
import { zoneOf, arrivalLegHours, ZONES } from "@/lib/jse/regionTravel";
import { PERSONAS, assertScoredValues } from "./jse-personas";

const MARA = new Set<number>([8, 9, 15]);
const TOP = 6;
const MARA_SHOWN = 4;

async function main() {
  const lodges = await getAllLodges();
  const byId = new Map(lodges.map((l) => [l.id, l]));
  const zoneAgg = new Map<number, { sum: number; n: number }>();
  const bestMaraRanks: number[] = [];
  let personaCount = 0;

  for (const [name, answers] of Object.entries(PERSONAS)) {
    const problems = assertScoredValues(answers);
    const parsed = onboardingAnswersSchema.safeParse(answers);
    if (problems.length || !parsed.success) { console.log(`\n=== ${name}: INVALID PERSONA, skipped`); continue; }
    personaCount++;

    const profile = scoreProfile(parsed.data);
    const scores = scoreLodges(profile, lodges);
    const eligible = scores
      .filter((s) => s.tier !== "excluded" && zoneOf(s.lodgeId) !== null)
      .sort((a, b) => b.score - a.score || a.lodgeId.localeCompare(b.lodgeId));
    const ranked = eligible.map((s, i) => ({ ...s, rank: i + 1 }));
    const top = ranked[0];

    const roleOf = (id: string) => byId.get(id)?.experienceDNA.journeyRole ?? "?";
    const line = (r: (typeof ranked)[number]) => {
      const z = zoneOf(r.lodgeId)!;
      const arr = arrivalLegHours(r.lodgeId)?.hours ?? 0;
      return `#${String(r.rank).padEnd(3)} ${r.score.toFixed(1).padStart(5)}  z${String(z).padEnd(2)} ${ZONES[z].split(" ")[0].padEnd(9)} ` +
        `${(byId.get(r.lodgeId)?.name ?? r.lodgeId).padEnd(34)} ${roleOf(r.lodgeId).padEnd(22)} arrival ${arr.toFixed(1)}h`;
    };

    console.log(`\n=== ${name}  (${profile.archetypes.primary}; ${eligible.length} eligible lodges)`);
    console.log("  TOP:");
    for (const r of ranked.slice(0, TOP)) console.log("   " + line(r));

    const mara = ranked.filter((r) => MARA.has(zoneOf(r.lodgeId) as number));
    const maraExcluded = scores.filter((s) => s.tier === "excluded" && MARA.has(zoneOf(s.lodgeId) as number)).length;
    console.log(`  MARA (${mara.length} eligible, ${maraExcluded} excluded by SME):`);
    for (const r of mara.slice(0, MARA_SHOWN)) console.log("   " + line(r) + `  gap to #1: ${(top.score - r.score).toFixed(1)}`);
    if (mara.length) bestMaraRanks.push(mara[0].rank);

    for (const s of eligible) {
      const z = zoneOf(s.lodgeId)!;
      const e = zoneAgg.get(z) ?? { sum: 0, n: 0 };
      e.sum += s.score; e.n += 1; zoneAgg.set(z, e);
    }
  }

  console.log("\n=== SUMMARY");
  if (bestMaraRanks.length) {
    const avg = bestMaraRanks.reduce((s, r) => s + r, 0) / bestMaraRanks.length;
    console.log(`  best Mara lodge, average rank across personas: ${avg.toFixed(1)}  (rank 1 = best-scoring lodge in Kenya for that persona)`);
    console.log(`  personas where the best Mara lodge is in the top 10: ${bestMaraRanks.filter((r) => r <= 10).length}/${bestMaraRanks.length}`);
  }
  console.log("  average SME score by zone (all personas):");
  [...zoneAgg.entries()]
    .sort((a, b) => b[1].sum / b[1].n - a[1].sum / a[1].n)
    .forEach(([z, e]) =>
      console.log(`    z${String(z).padEnd(2)} ${ZONES[z as keyof typeof ZONES].padEnd(32)} avg ${(e.sum / e.n).toFixed(1)}  (${(e.n / personaCount).toFixed(0)} lodges)`)
    );
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());