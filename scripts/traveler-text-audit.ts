// scripts/traveler-text-audit.ts
// Read-only. Shows what the template path used to put on traveler screens (first whyChosen sentence) versus what
// the allowlist shows now, across all lodges.
//   npx tsx scripts/traveler-text-audit.ts
import "dotenv/config";
import { prisma } from "@/lib/db/client";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { hasInternalWording, safeDescription, settingLine } from "@/lib/sre/travelerSafeText";
import { withRetry } from "./narrative-shared";

async function main() {
  const lodges = await withRetry("getAllLodges", () => getAllLodges());
  let unsafeOld = 0, doubleDot = 0, fallback = 0, noSetting = 0, bestUsedForInternal = 0;
  const changed: string[] = [];

  for (const l of lodges) {
    const old = l.whyChosen.split(". ")[0] + ".";
    const next = safeDescription(l.whyChosen, l.name, l.region);
    const usedFallback = next === `${l.name} in ${l.region}.`;
    const leaked = hasInternalWording(old);
    if (leaked) unsafeOld++;
    if (old.endsWith("..")) doubleDot++;
    if (usedFallback) fallback++;
    if (!settingLine(l.ecosystem)) noSetting++;
    if (hasInternalWording(l.bestUsedFor)) bestUsedForInternal++;
    if (leaked || old.endsWith("..")) changed.push(`${l.name}${usedFallback ? "  [fallback used]" : ""}\n    was: ${old.slice(0, 120)}\n    now: ${next.slice(0, 120)}`);
  }

  console.log(`${lodges.length} lodges`);
  console.log(`  card sentence had internal wording: ${unsafeOld}`);
  console.log(`  card sentence ended with a double period: ${doubleDot}`);
  console.log(`  allowlist fell back to "name in region": ${fallback}`);
  console.log(`  no usable setting line: ${noSetting}`);
  console.log(`  bestUsedFor contains internal wording (no longer shown at all): ${bestUsedForInternal}`);
  console.log(`\nLodges whose card text changes (${changed.length}):`);
  changed.forEach((c) => console.log(`- ${c}`));
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });