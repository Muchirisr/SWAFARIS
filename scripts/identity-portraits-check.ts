// scripts/identity-portraits-check.ts
// Read-only. Reports which of the 39 identity images exist (13 default, 13 female, 13 male).
//   npx tsx scripts/identity-portraits-check.ts
import fs from "node:fs";
import path from "node:path";

const SLUGS = ["anchor", "devoted-dreamer", "first-spark", "threshold-walker", "gatherer", "deep-noticer", "lone-signal",
  "quiet-witness", "untamed-elite", "reclaimer", "hungry-mind", "private-world", "sovereign-eye"];
const dir = path.join(process.cwd(), "public", "images", "identities");
const has = (f: string) => fs.existsSync(path.join(dir, f));
const missing: string[] = [];
for (const s of SLUGS) for (const f of [`${s}.jpg`, `${s}-female.jpg`, `${s}-male.jpg`]) if (!has(f)) missing.push(f);
console.log(`${SLUGS.length * 3 - missing.length} of ${SLUGS.length * 3} images present`);
if (missing.length) { console.log("Missing:"); missing.forEach((m) => console.log(`- ${m}`)); }