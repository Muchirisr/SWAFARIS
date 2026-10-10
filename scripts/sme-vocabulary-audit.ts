// scripts/sme-vocabulary-audit.ts
// Read-only audit: which lodges can the SME not score?
// An experiencePace or socialDynamic the SME does not recognise makes the score NaN, and
// tierFromScore(NaN) returns "excluded", so the lodge silently vanishes from every traveler's results.
//   npx tsx scripts/sme-vocabulary-audit.ts
//
// How it works: it asks the REAL scoreLodges() (no copied tables, so it cannot drift from the SME):
//   - for each distinct experiencePace / socialDynamic value, it clones a known-good lodge, swaps the value
//     in, and checks whether the score stays a number;
//   - every lodge whose own score is NaN is listed with the cause.
// It also checks numeric DNA fields, travelFatigue and budgetTier (which the SME would mis-score
// silently). Those two lists are copied from the SME: update them if scoreLodges.ts changes.
// Nothing is written to the DB. Run it after every lodge import, and before expanding to new regions
// or countries.

import { onboardingAnswersSchema } from "@/lib/validation/onboardingAnswers";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { prisma } from "@/lib/db/client";
import { zoneOf } from "@/lib/jse/regionTravel";
import { PERSONAS } from "./jse-personas";
import type { Lodge } from "@/types/edf";

const FATIGUE_KEYS = ["Extremely Low", "Very Low", "Low", "Medium", "High", "Very High"];
const BUDGET_KEYS = ["Value", "Mid-range", "Premium", "Luxury", "Ultra Luxury"];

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

type Dna = Lodge["experienceDNA"];
const withDna = (base: Lodge, patch: Partial<Dna>): Lodge => ({ ...base, experienceDNA: { ...base.experienceDNA, ...patch } });

const count = (xs: string[]) => {
  const m = new Map<string, number>();
  xs.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

async function main() {
  const lodges = await withRetry(() => getAllLodges());
  console.log(`\n${lodges.length} lodges loaded.`);

  // A neutral profile: the first valid persona.
  const firstAnswers = Object.values(PERSONAS)[0];
  const parsed = onboardingAnswersSchema.safeParse(firstAnswers);
  if (!parsed.success) throw new Error("jse-personas.ts: the first persona no longer validates");
  const profile = scoreProfile(parsed.data);
  const scoreOf = (l: Lodge) => scoreLodges(profile, [l])[0].score;

  const base = lodges.find((l) => Number.isFinite(scoreOf(l)));
  if (!base) throw new Error("No lodge in the database scores as a number: the SME cannot score anything.");

  // ---- distinct values, tested against the real SME
  const paceOk = new Map<string, boolean>();
  const socialOk = new Map<string, boolean>();
  for (const v of new Set(lodges.map((l) => String(l.experienceDNA.experiencePace)))) {
    paceOk.set(v, Number.isFinite(scoreOf(withDna(base, { experiencePace: v as Dna["experiencePace"] }))));
  }
  for (const v of new Set(lodges.map((l) => String(l.experienceDNA.socialDynamic)))) {
    socialOk.set(v, Number.isFinite(scoreOf(withDna(base, { socialDynamic: v as Dna["socialDynamic"] }))));
  }

  const show = (title: string, values: string[], ok: (v: string) => boolean) => {
    console.log(`\n=== ${title}`);
    for (const [v, n] of count(values)) console.log(`  ${ok(v) ? "ok     " : "UNKNOWN"}  ${String(n).padStart(3)}  "${v}"`);
  };
  show("experiencePace values (tested against the real SME)", lodges.map((l) => String(l.experienceDNA.experiencePace)), (v) => paceOk.get(v) === true);
  show("socialDynamic values (tested against the real SME)", lodges.map((l) => String(l.experienceDNA.socialDynamic)), (v) => socialOk.get(v) === true);
  show("travelFatigue values (copied SME scale)", lodges.map((l) => String(l.experienceDNA.travelFatigue)), (v) => FATIGUE_KEYS.includes(v));
  show("budgetTier values (copied SME scale)", lodges.map((l) => String(l.budgetTier)), (v) => BUDGET_KEYS.includes(v));

  // ---- affected lodges
  const rows: Array<{ id: string; name: string; zone: number | null; nan: boolean; problems: string[] }> = [];
  for (const l of lodges) {
    const n = l.experienceDNA;
    const problems: string[] = [];
    const nan = !Number.isFinite(scoreOf(l));
    if (nan) {
      const why: string[] = [];
      if (!paceOk.get(String(n.experiencePace))) why.push(`experiencePace "${n.experiencePace}"`);
      if (!socialOk.get(String(n.socialDynamic))) why.push(`socialDynamic "${n.socialDynamic}"`);
      for (const f of ["intensityScore", "relaxationScore", "authenticityScore"] as const) {
        if (!Number.isFinite(n[f])) why.push(`${f} is not a number`);
      }
      problems.push(`scores NaN (invisible to every traveler): ${why.length ? why.join(", ") : "cause not identified"}`);
    }
    if (!FATIGUE_KEYS.includes(String(n.travelFatigue))) problems.push(`travelFatigue "${n.travelFatigue}" is outside the SME scale (silently scored as fine)`);
    if (!BUDGET_KEYS.includes(String(l.budgetTier))) problems.push(`budgetTier "${l.budgetTier}" is outside the SME scale (wrong budget score)`);
    if (problems.length) rows.push({ id: l.id, name: l.name, zone: zoneOf(l.id), nan, problems });
  }

  const nanCount = rows.filter((r) => r.nan).length;
  console.log(`\n=== AFFECTED LODGES: ${rows.length} with problems; ${nanCount} score NaN`);
  for (const r of rows.sort((a, b) => (a.zone ?? 99) - (b.zone ?? 99) || a.name.localeCompare(b.name))) {
    console.log(`  z${String(r.zone ?? "-").padEnd(3)} ${r.name.padEnd(40)} ${r.id}`);
    for (const p of r.problems) console.log(`         ${p}`);
  }
  if (!rows.length) console.log("  none: every lodge can be scored.");
  console.log(`\nRESULT: ${nanCount === 0 ? "PASS, no lodge scores NaN" : `FAIL, ${nanCount} lodge(s) are silently excluded`}`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());