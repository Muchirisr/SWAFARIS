// scripts/traveler-memory-audit.ts
// Read-only. For every lodge: does it have an evocative "memory" and "feel" line, and does each pass the
// internal-wording filter? Shows what the template could use for the intrigue line.
//   npx tsx scripts/traveler-memory-audit.ts
import "dotenv/config";
import { prisma } from "@/lib/db/client";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { loadLodgeFacts } from "@/lib/narrative/loadLodgeFacts";
import { hasInternalWording } from "@/lib/sre/travelerSafeText";
import { withRetry } from "./narrative-shared";

const SHOW = /ol tukai|salt lick|entim|mahali|ol pejeta|suyian/i;

async function main() {
  const lodges = await withRetry("getAllLodges", () => getAllLodges());
  const facts = await withRetry("loadLodgeFacts", () => loadLodgeFacts(lodges.map((l) => l.id)));
  let memory = 0, memorySafe = 0, feel = 0, feelSafe = 0;
  const neither: string[] = [];
  const samples: string[] = [];

  for (const l of lodges) {
    const f = facts.get(l.id);
    const m = f?.memory?.trim();
    const fl = f?.feel?.trim();
    const mOk = !!m && !hasInternalWording(m);
    const fOk = !!fl && !hasInternalWording(fl);
    if (m) memory++;
    if (mOk) memorySafe++;
    if (fl) feel++;
    if (fOk) feelSafe++;
    if (!mOk && !fOk) neither.push(l.name);
    if (SHOW.test(l.name)) {
      samples.push(`- ${l.name}\n    memory: ${m ? (mOk ? "" : "[internal wording] ") + m.slice(0, 160) : "(none)"}\n    feel:   ${fl ? (fOk ? "" : "[internal wording] ") + fl.slice(0, 160) : "(none)"}`);
    }
  }

  console.log(`${lodges.length} lodges`);
  console.log(`  signature memory present: ${memory}, usable after the filter: ${memorySafe}`);
  console.log(`  emotional feel present:   ${feel}, usable after the filter: ${feelSafe}`);
  console.log(`  neither usable: ${neither.length}${neither.length ? `  (${neither.join(", ")})` : ""}`);
  console.log("\nSamples:");
  samples.forEach((s) => console.log(s));
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });