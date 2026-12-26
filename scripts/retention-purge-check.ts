// scripts/retention-purge-check.ts
// No database. Checks the pure helpers behind the retention purge.
import { buildPurgeSql, cutoffDate, RETENTION_MONTHS } from "@/lib/retention/plan";

let failed = 0;
function check(name: string, ok: boolean) {
  if (!ok) { failed++; console.log(`FAIL  ${name}`); } else console.log(`ok    ${name}`);
}

const now = new Date("2026-12-26T12:00:00.000Z");
const cutoff = cutoffDate(now);
check("default is 12 months", RETENTION_MONTHS === 12);
check("cutoff is 12 months before now", cutoff.toISOString() === "2025-12-26T12:00:00.000Z");
check("cutoff crosses a year end", cutoffDate(new Date("2027-01-10T00:00:00.000Z")).toISOString() === "2026-01-10T00:00:00.000Z");
check("24 months is allowed", cutoffDate(now, 24).toISOString() === "2024-12-26T12:00:00.000Z");

for (const bad of [11, 0, -1, 6, 12.5, Number.NaN]) {
  let threw = false;
  try { cutoffDate(now, bad); } catch { threw = true; }
  check(`refuses ${bad} months`, threw);
}

const sql = buildPurgeSql(cutoff, false);
check("sql is one transaction", sql.includes("BEGIN;") && sql.trim().endsWith("COMMIT;"));
check("sql carries the cutoff", sql.includes("2025-12-26T12:00:00.000Z"));
check("every active DELETE has a WHERE", sql.split(";").filter((s) => /\bDELETE FROM\b/.test(s.replace(/--.*$/gm, ""))).every((s) => /\bWHERE\b/.test(s)));
check("leads are not deleted by default", !/^DELETE FROM leads/m.test(sql));
check("default sql says leads are excluded", sql.includes("NOT included"));
check("sessions with an enquiry are protected", sql.includes("JOIN leads l ON l.blueprint_id = b.id"));
check("sessions go before travelers", sql.indexOf("DELETE FROM onboarding_sessions") < sql.indexOf("DELETE FROM travelers"));

const withLeads = buildPurgeSql(cutoff, true);
check("--include-leads adds the leads delete", /^DELETE FROM leads WHERE created_at < '2025-12-26T12:00:00.000Z';$/m.test(withLeads));

console.log(failed ? `\n${failed} CHECK(S) FAILED` : "\nALL CHECKS PASSED");
process.exit(failed ? 1 : 0);
