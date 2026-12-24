// scripts/price-tier-report.ts
// READ-ONLY. Compares the checked lodge rates in data/lodge-rates.csv with each lodge's current level in the database,
// and shows which levels would change. It never writes to the database.
//   npx tsx scripts/price-tier-report.ts
//   npx tsx scripts/price-tier-report.ts --sql            (also writes the SQL for the rows you approved)
//   npx tsx scripts/price-tier-report.ts --sql --checked=2026-12-24
//
// Your part: in data/lodge-rates.csv put "yes" in approved_rates (store the rate) and approved_tier (also move the level)
// for the rows you have reviewed. Rows without a "yes" are only reported. The level moves only for status "verified".
// The SQL goes to narrative-out/lodge-rates-update.sql: paste ONLY that SQL into the Supabase SQL Editor.
// Rules and bands: config/budgetTiers.ts.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { prisma } from "@/lib/db/client";
import { BUDGET_TIERS } from "@/lib/ontology/vocabulary";
import { buildPlan, buildSql, parseRateRows, poolCounts, type LodgeRef } from "@/lib/pricing/ratePlan";

const RATES_FILE = "data/lodge-rates.csv";
const OUT_DIR = "narrative-out";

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

const csvCell = (v: string | number | null) => {
  const s = v === null ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

async function main() {
  const args = process.argv.slice(2);
  const wantSql = args.includes("--sql");
  const checkedOn = args.find((a) => a.startsWith("--checked="))?.split("=")[1] ?? new Date().toISOString().slice(0, 10);

  const { rows, problems: parseProblems } = parseRateRows(readFileSync(RATES_FILE, "utf8"));
  const lodges: LodgeRef[] = await withRetry(() =>
    prisma.lodge.findMany({ select: { id: true, name: true, budgetTier: true }, orderBy: { name: "asc" } }),
  );
  const { plan, withoutRate } = buildPlan(rows, lodges);

  console.log(`\n${lodges.length} lodges in the database; ${rows.length} rows in ${RATES_FILE}.`);

  const changes = plan.filter((p) => p.verdict && p.levelsMoved);
  console.log(`\n=== LEVEL WOULD CHANGE (${changes.length}) ===`);
  for (const p of changes) {
    const arrow = `${p.lodge?.budgetTier} -> ${p.verdict?.tier}`;
    console.log(`  ${(p.lodge?.name ?? p.row.lodge).padEnd(44)} ${arrow.padEnd(30)} $${p.ppLow}-${p.ppHigh} pp  ${p.row.status}${p.row.approvedTier ? "  [approved]" : ""}`);
  }
  if (!changes.length) console.log("  none");

  const spans = plan.filter((p) => p.verdict?.spans);
  console.log(`\n=== SPANS MORE THAN ONE LEVEL BETWEEN LOW AND HIGH SEASON (${spans.length}) ===`);
  for (const p of spans) {
    console.log(`  ${(p.lodge?.name ?? p.row.lodge).padEnd(44)} $${p.ppLow}-${p.ppHigh} pp  ${p.verdict?.lowTier} to ${p.verdict?.highTier}  (filed as ${p.verdict?.tier})`);
  }

  const pools = poolCounts(lodges, plan);
  console.log("\n=== LODGES PER LEVEL (rows with problems are left as they are) ===");
  console.log(`  ${"level".padEnd(14)} ${"now".padStart(4)} ${"proposed".padStart(9)}`);
  for (const t of BUDGET_TIERS) console.log(`  ${t.padEnd(14)} ${String(pools.now[t]).padStart(4)} ${String(pools.proposed[t]).padStart(9)}`);

  const rowProblems = plan.filter((p) => p.problems.length);
  const allProblems = [...parseProblems, ...rowProblems.map((p) => `${p.row.lodge}: ${p.problems.join("; ")}`)];
  console.log(`\n=== PROBLEMS (${allProblems.length}) ===`);
  for (const x of allProblems) console.log(`  ${x}`);
  if (!allProblems.length) console.log("  none");

  const noRate = withoutRate.length;
  const statusCount = (s: string) => plan.filter((p) => p.row.status === s).length;
  console.log(`\nStatus in the sheet: ${statusCount("verified")} verified, ${statusCount("provisional")} provisional, ${statusCount("unverified")} unverified; ${noRate} lodge(s) have no row yet.`);

  mkdirSync(OUT_DIR, { recursive: true });
  const header = ["Lodge", "Database id", "Current level", "Status", "Per person low", "Per person high", "Proposed level", "Level by low", "Level by high", "Spans", "Levels moved", "Approved rates", "Approved tier", "Problems"];
  const lines = [header.join(",")];
  for (const p of plan) {
    lines.push([
      p.lodge?.name ?? p.row.lodge, p.lodge?.id ?? "", p.lodge?.budgetTier ?? "", p.row.status, p.ppLow, p.ppHigh,
      p.verdict?.tier ?? "", p.verdict?.lowTier ?? "", p.verdict?.highTier ?? "", p.verdict ? (p.verdict.spans ? "yes" : "") : "",
      p.levelsMoved ?? "", p.row.approvedRates ? "yes" : "", p.row.approvedTier ? "yes" : "", p.problems.join("; "),
    ].map(csvCell).join(","));
  }
  for (const l of withoutRate) lines.push([l.name, l.id, l.budgetTier, "no row", "", "", "", "", "", "", "", "", "", "no row in the rate sheet yet"].map(csvCell).join(","));
  writeFileSync(`${OUT_DIR}/price-tier-report.csv`, "\uFEFF" + lines.join("\n") + "\n", "utf8");
  console.log(`\nFull table: ${OUT_DIR}/price-tier-report.csv`);

  if (wantSql) {
    const { sql, ratesWritten, tiersChanged } = buildSql(plan, checkedOn);
    writeFileSync(`${OUT_DIR}/lodge-rates-update.sql`, sql, "utf8");
    console.log(`SQL: ${OUT_DIR}/lodge-rates-update.sql  (${ratesWritten} lodge(s) get a rate, ${tiersChanged} level change(s); checked on ${checkedOn}).`);
    if (!existsSync(`${OUT_DIR}/lodge-rates-update.sql`)) throw new Error("the SQL file was not written");
    if (ratesWritten === 0) console.log("Nothing is approved yet: put \"yes\" in approved_rates for the rows you have reviewed.");
  }
  console.log("\nRead-only: nothing was written to the database.");
  if (allProblems.length) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());