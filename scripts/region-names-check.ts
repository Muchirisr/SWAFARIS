// scripts/region-names-check.ts
// Read-only. Lists the distinct lodge regions and how each reads in the journey text after tidyRegions().
//   npx tsx scripts/region-names-check.ts
import "dotenv/config";
import { prisma } from "@/lib/db/client";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { tidyRegions } from "@/lib/sre/journeyProse";
import { withRetry } from "./narrative-shared";

async function main() {
  const lodges = await withRetry("getAllLodges", () => getAllLodges());
  const counts = new Map<string, number>();
  for (const l of lodges) counts.set(l.region, (counts.get(l.region) ?? 0) + 1);
  console.log(`${counts.size} distinct regions:`);
  [...counts.entries()].sort().forEach(([r, n]) => console.log(`- ${r}  (${n} lodges)  ->  ${tidyRegions([r])[0] ?? "(empty)"}`));
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });