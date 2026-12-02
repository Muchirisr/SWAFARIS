// scripts/nairobi-region-check.ts
// Read-only. Lists lodges whose region contains "Nairobi" (the template path treats such a lodge, as the first stop, as the
// one-night gateway) and lodges whose name suggests Nairobi/airport but whose region does not match.
//   npx tsx scripts/nairobi-region-check.ts
import "dotenv/config";
import { prisma } from "@/lib/db/client";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { withRetry } from "./narrative-shared";

async function main() {
  const lodges = await withRetry("getAllLodges", () => getAllLodges());
  const matched = lodges.filter((l) => /nairobi/i.test(l.region));
  const suspects = lodges.filter((l) => !/nairobi/i.test(l.region) && /nairobi|airport|wilson|jkia/i.test(l.name));
  console.log(`Region contains "Nairobi" (${matched.length}):`);
  matched.forEach((l) => console.log(`- ${l.name} | ${l.region}`));
  console.log(`\nName suggests Nairobi but region does not match (${suspects.length}):`);
  suspects.forEach((l) => console.log(`- ${l.name} | ${l.region}`));
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });