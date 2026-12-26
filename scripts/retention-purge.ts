// scripts/retention-purge.ts
// READ-ONLY dry run. Counts what is past the retention in the privacy page and,
// with --sql, writes the SQL for you to read and run yourself. It never deletes anything.
//   npx tsx scripts/retention-purge.ts                    (counts only)
//   npx tsx scripts/retention-purge.ts --sql              (also writes narrative-out/retention-purge.sql)
//   npx tsx scripts/retention-purge.ts --sql --include-leads
// It prints counts and dates only, never names, emails or messages.
// Your part: read narrative-out/retention-purge.sql, then paste ONLY that SQL into the Supabase SQL Editor.

import { mkdirSync, writeFileSync } from "node:fs";
import { prisma } from "@/lib/db/client";
import { buildPurgeSql, cutoffDate, RETENTION_MONTHS } from "@/lib/retention/plan";

const OUT_DIR = "narrative-out";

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

async function main() {
  const args = process.argv.slice(2);
  const wantSql = args.includes("--sql");
  const includeLeads = args.includes("--include-leads");
  const monthsArg = args.find((a) => a.startsWith("--months="));
  const months = monthsArg ? Number(monthsArg.split("=")[1]) : RETENTION_MONTHS;
  const cutoff = cutoffDate(new Date(), months);

  console.log(`Retention cutoff: ${cutoff.toISOString()} (${months} months). Dry run: nothing is deleted.\n`);

  // A session that never led to an enquiry, and is older than the cutoff.
  const purgeableSession = {
    createdAt: { lt: cutoff },
    OR: [{ blueprint: null }, { blueprint: { leads: { none: {} } } }],
  };

  const sessions = await withRetry(() => prisma.onboardingSession.count({ where: purgeableSession }));
  const oldestSession = await withRetry(() =>
    prisma.onboardingSession.findFirst({ where: purgeableSession, orderBy: { createdAt: "asc" }, select: { createdAt: true } })
  );
  const travelers = await withRetry(() =>
    prisma.traveler.count({
      where: { createdAt: { lt: cutoff }, sessions: { every: purgeableSession } },
    })
  );
  const oldLeads = await withRetry(() => prisma.lead.count({ where: { createdAt: { lt: cutoff } } }));
  const leadsByStatus = await withRetry(() =>
    prisma.lead.groupBy({ by: ["status"], where: { createdAt: { lt: cutoff } }, _count: { _all: true } })
  );

  console.log(`1. Sessions with no enquiry, past retention: ${sessions}${oldestSession ? ` (oldest ${oldestSession.createdAt.toISOString().slice(0, 10)})` : ""}`);
  console.log(`   Their journeys, profiles, chapters and cards go with them.`);
  console.log(`2. Travelers past retention with no sessions left: ${travelers}`);
  console.log(`3. Enquiries older than the cutoff: ${oldLeads}`);
  for (const row of leadsByStatus) console.log(`     status "${row.status}": ${row._count._all}`);
  console.log(`   The database has no "last contact" date, so enquiries are NOT in the SQL unless you pass --include-leads.`);

  if (wantSql) {
    mkdirSync(OUT_DIR, { recursive: true });
    const file = `${OUT_DIR}/retention-purge.sql`;
    writeFileSync(file, buildPurgeSql(cutoff, includeLeads), { encoding: "utf8" });
    console.log(`\nWrote ${file}${includeLeads ? " (includes enquiries)" : ""}. Read it, then run it yourself in the Supabase SQL Editor.`);
  } else {
    console.log(`\nAdd --sql to write the SQL file.`);
  }
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
