// scripts/lodge-images-check.ts
// Read-only. Lists every lodge id (the photo file name is public/images/lodges/<id>.jpg) and which photos exist.
// The full list is written to narrative-out/lodge-images-report.txt (gitignored).
//   npx tsx scripts/lodge-images-check.ts
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "@/lib/db/client";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { withRetry } from "./narrative-shared";

async function main() {
  const lodges = await withRetry("getAllLodges", () => getAllLodges());
  const dir = path.join(process.cwd(), "public", "images", "lodges");
  const rows = lodges
    .map((l) => ({ id: l.id, name: l.name, region: l.region, has: fs.existsSync(path.join(dir, `${l.id}.jpg`)) }))
    .sort((a, b) => a.region.localeCompare(b.region) || a.name.localeCompare(b.name));

  const present = rows.filter((r) => r.has).length;
  const lines = rows.map((r) => `${r.has ? "[x]" : "[ ]"} ${r.id}.jpg   |   ${r.name}   |   ${r.region}`);
  const out = path.join(process.cwd(), "narrative-out", "lodge-images-report.txt");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `${present} of ${rows.length} lodge photos present\n\n${lines.join("\n")}\n`, "utf8");

  console.log(`${present} of ${rows.length} lodge photos present`);
  console.log(`Full checklist: ${path.relative(process.cwd(), out)}`);
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });