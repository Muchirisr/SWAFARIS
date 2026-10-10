// scripts/sme-breakdown.ts
// Read-only diagnostic: WHY do Mara lodges score under 60 (the SME "excluded" cut-off)?
// Re-computes the SME score components for every lodge, using the SAME formula as lib/sme/scoreLodges.ts
// (copied from it; every total is cross-checked against scoreLodges and any mismatch is printed).
//   npx tsx scripts/sme-breakdown.ts
// Prints:
//   1. the raw experience DNA of the 12 Mara lodges
//   2. a score matrix: Mara lodges x personas (a * marks a score under 60, i.e. "excluded")
//   3. average points per component, Mara lodges vs all other lodges, across all personas
//   4. the full component breakdown for Mahali Mzuri, Fairmont and Entim under two personas
// Nothing is written to the DB. If scoreLodges.ts changes, update components() below.

import { onboardingAnswersSchema } from "@/lib/validation/onboardingAnswers";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { prisma } from "@/lib/db/client";
import { zoneOf, ZONES } from "@/lib/jse/regionTravel";
import { PERSONAS, assertScoredValues } from "./jse-personas";
import type { TravelerProfile } from "@/types/stm";
import type { Lodge } from "@/types/edf";
import type { BudgetTier, TravelFatigue } from "@/types/common";

const BUDGET_ORDER: BudgetTier[] = ["Value", "Mid-range", "Premium", "Luxury", "Ultra Luxury"];
const FATIGUE_ORDER: TravelFatigue[] = ["Extremely Low", "Very Low", "Low", "Medium", "High", "Very High"];
const MAX_FATIGUE_BY_DURATION: Record<string, number> = { "3-5 Days": 1, "6-8 Days": 2, "9-12 Days": 3, "13+ Days": 4 };

const closeness = (a: number, b: number) => Math.max(0, 1 - Math.abs(a - b) / 100);

const COMPONENTS = [
  "intention", "transformation", "energy", "pace", "social", "recovery",
  "comfort", "archetype", "authenticity", "roleFit", "budget", "logistics",
] as const;
type Comp = (typeof COMPONENTS)[number];
const MAX_POINTS: Record<Comp, number> = {
  intention: 10, transformation: 10, energy: 5, pace: 5, social: 5, recovery: 5,
  comfort: 15, archetype: 15, authenticity: 5, roleFit: 15, budget: 5, logistics: 5,
};

function components(profile: TravelerProfile, lodge: Lodge): { parts: Record<Comp, number>; total: number } {
  const dna = lodge.experienceDNA;
  const d = profile.dimensions;
  const paceScale: Record<string, number> = { Slow: 15, Balanced: 50, Fast: 90 };
  const socialScale: Record<string, number> = { Private: 10, Balanced: 50, Social: 90, "Community-Based": 80 };

  const intention = closeness(d.travelIntention, dna.intensityScore * 10) * 10;
  const transformation = closeness(d.transformationGoal, (dna.relaxationScore + dna.authenticityScore) * 5) * 10;
  const energy = closeness(d.energyLevel, dna.intensityScore * 10) * 5;
  const pace = closeness(d.journeyPace, paceScale[dna.experiencePace]) * 5;
  const social = closeness(d.socialPreference, socialScale[dna.socialDynamic]) * 5;
  const recovery = closeness(d.recoveryNeed, dna.relaxationScore * 10) * 5;

  const comfort = dna.comfortPhilosophy.includes(profile.comfortPhilosophy) ? 15 : 6;
  const archetype =
    dna.idealTravelers.primary.includes(profile.archetypes.primary) ? 15 :
    dna.idealTravelers.secondary.includes(profile.archetypes.primary) ||
    dna.idealTravelers.primary.includes(profile.archetypes.secondary) ? 9 : 3;
  const authenticity = closeness(d.authenticityAppetite, dna.authenticityScore * 10) * 5;

  let roleFit = 8;
  if (dna.journeyRole === "Recovery" && d.recoveryNeed > 65) roleFit = 15;
  if (dna.journeyRole === "Safari Climax" && d.travelIntention > 60) roleFit = 15;
  if (
    (dna.journeyRole === "Grand Finale" || dna.journeyRole === "Reflection") &&
    (profile.archetypes.primary === "Honeymooners" || profile.archetypes.primary === "Burned-Out Executives")
  ) roleFit = 15;

  const budgetDiff = Math.abs(BUDGET_ORDER.indexOf(profile.budgetTier) - BUDGET_ORDER.indexOf(lodge.budgetTier));
  const budget = budgetDiff === 0 ? 5 : budgetDiff === 1 ? 3 : budgetDiff === 2 ? 1 : 0;

  const allowedFatigue = MAX_FATIGUE_BY_DURATION[profile.tripDuration] ?? 4;
  const logistics = FATIGUE_ORDER.indexOf(dna.travelFatigue) <= allowedFatigue ? 5 : 2;

  const parts: Record<Comp, number> = {
    intention, transformation, energy, pace, social, recovery, comfort, archetype, authenticity, roleFit, budget, logistics,
  };
  const total = Math.min(100, Math.max(0, Math.round(Object.values(parts).reduce((s, v) => s + v, 0))));
  return { parts, total };
}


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

const MARA_ZONES = new Set<number>([8, 9, 15]);
const isMara = (l: Lodge) => MARA_ZONES.has(zoneOf(l.id) as number);
const pad = (s: string | number, n: number) => String(s).padEnd(n);

async function main() {
  const lodges = await withRetry(() => getAllLodges());
  const placed = lodges.filter((l) => zoneOf(l.id) !== null);
  const mara = placed.filter(isMara).sort((a, b) => (zoneOf(a.id)! - zoneOf(b.id)!) || a.name.localeCompare(b.name));

  // ---- 1. raw DNA of the Mara lodges
  console.log(`\n=== 1. EXPERIENCE DNA of the ${mara.length} Mara lodges`);
  console.log("  " + [pad("lodge", 30), pad("zone", 5), pad("role", 20), pad("tier", 13), "int", "rel", "aut", pad("pace", 9), pad("social", 10), pad("fatigue", 10), "comfort | ideal travelers (primary)"].join(" "));
  for (const l of mara) {
    const n = l.experienceDNA;
    console.log("  " + [
      pad(l.name.slice(0, 29), 30), pad(zoneOf(l.id)!, 5), pad(n.journeyRole, 20), pad(l.budgetTier, 13),
      pad(n.intensityScore, 3), pad(n.relaxationScore, 3), pad(n.authenticityScore, 3),
      pad(n.experiencePace, 9), pad(n.socialDynamic, 10), pad(n.travelFatigue, 10),
      `${n.comfortPhilosophy.join("/")} | ${n.idealTravelers.primary.join("/")}`,
    ].join(" "));
  }

  // ---- compute for every persona
  const personaNames: string[] = [];
  const scoreMatrix = new Map<string, number[]>(mara.map((l) => [l.id, []]));
  const sums = { mara: {} as Record<Comp, number>, other: {} as Record<Comp, number> };
  COMPONENTS.forEach((c) => { sums.mara[c] = 0; sums.other[c] = 0; });
  let nMara = 0, nOther = 0, mismatches = 0;
  const detail = new Map<string, Map<string, { parts: Record<Comp, number>; total: number }>>();

  for (const [name, answers] of Object.entries(PERSONAS)) {
    const problems = assertScoredValues(answers);
    const parsed = onboardingAnswersSchema.safeParse(answers);
    if (problems.length || !parsed.success) { console.log(`\n(${name}: invalid persona, skipped)`); continue; }
    const profile = scoreProfile(parsed.data);
    const smeScores = new Map(scoreLodges(profile, lodges).map((s) => [s.lodgeId, s.score]));
    personaNames.push(name);
    const byLodge = new Map<string, { parts: Record<Comp, number>; total: number }>();

    for (const l of placed) {
      const c = components(profile, l);
      byLodge.set(l.id, c);
      if (!Object.is(smeScores.get(l.id), c.total)) { // Object.is: NaN equals NaN here
        mismatches++;
        if (mismatches <= 5) console.log(`  MISMATCH ${name} / ${l.id}: scoreLodges ${smeScores.get(l.id)} vs breakdown ${c.total}`);
      }
      const bucket = isMara(l) ? sums.mara : sums.other;
      COMPONENTS.forEach((k) => { bucket[k] += c.parts[k]; });
      if (isMara(l)) nMara++; else nOther++;
    }
    for (const l of mara) scoreMatrix.get(l.id)!.push(byLodge.get(l.id)!.total);
    detail.set(name, byLodge);
  }

  // ---- 2. score matrix
  console.log(`\n=== 2. SCORE MATRIX: Mara lodges x personas  (* = under 60, i.e. "excluded")`);
  personaNames.forEach((n, i) => console.log(`  P${i + 1} = ${n}`));
  console.log("  " + pad("lodge", 30) + personaNames.map((_, i) => pad(`P${i + 1}`, 5)).join(""));
  for (const l of mara) {
    console.log("  " + pad(l.name.slice(0, 29), 30) + scoreMatrix.get(l.id)!.map((s) => pad(`${s}${s < 60 ? "*" : ""}`, 5)).join(""));
  }

  // ---- 3. average points per component
  console.log(`\n=== 3. AVERAGE POINTS PER COMPONENT (all personas): Mara lodges vs all other placed lodges`);
  console.log("  " + [pad("component", 15), pad("max", 5), pad("Mara", 7), pad("others", 7), "Mara minus others"].join(" "));
  let totMara = 0, totOther = 0;
  for (const k of COMPONENTS) {
    const m = sums.mara[k] / Math.max(1, nMara);
    const o = sums.other[k] / Math.max(1, nOther);
    totMara += m; totOther += o;
    console.log("  " + [pad(k, 15), pad(MAX_POINTS[k], 5), pad(m.toFixed(1), 7), pad(o.toFixed(1), 7), (m - o >= 0 ? "+" : "") + (m - o).toFixed(1)].join(" "));
  }
  console.log("  " + [pad("TOTAL", 15), pad(100, 5), pad(totMara.toFixed(1), 7), pad(totOther.toFixed(1), 7), (totMara - totOther >= 0 ? "+" : "") + (totMara - totOther).toFixed(1)].join(" "));

  // ---- 4. full breakdown for the lodges that never appear
  const focusIds = ["mahali-mzuri", "fairmont-mara-safari-club", "entim-mara-camp"];
  const focusPersonas = personaNames.filter((n) => n.startsWith("Adventure-luxury") || n.startsWith("Exclusive restoration"));
  console.log(`\n=== 4. COMPONENT BREAKDOWN (points / max)`);
  for (const pName of focusPersonas) {
    console.log(`\n  persona: ${pName}`);
    console.log("  " + pad("component", 15) + focusIds.map((id) => pad(id.slice(0, 14), 16)).join(""));
    for (const k of COMPONENTS) {
      console.log("  " + pad(k, 15) + focusIds.map((id) => {
        const c = detail.get(pName)?.get(id);
        return pad(c ? `${c.parts[k].toFixed(1)}/${MAX_POINTS[k]}` : "n/a", 16);
      }).join(""));
    }
    console.log("  " + pad("TOTAL", 15) + focusIds.map((id) => pad(String(detail.get(pName)?.get(id)?.total ?? "n/a"), 16)).join(""));
  }

  console.log(`\n(cross-check: ${mismatches} score mismatches between this breakdown and scoreLodges.ts${mismatches ? " - update components() before trusting the tables" : " - formula copy is exact"})`);
  void ZONES;
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());