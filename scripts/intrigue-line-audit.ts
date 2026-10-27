// scripts/intrigue-line-audit.ts
// Read-only. Shows where each lodge's card opening line comes from and checks every final line against the traveler
// wording filters. Console lines are short on purpose (terminal wrapping can drop spaces when copied); the full text of
// every card line is written to narrative-out/intrigue-line-report.txt (gitignored folder).
//   npx tsx scripts/intrigue-line-audit.ts
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "@/lib/db/client";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { loadLodgeFacts } from "@/lib/narrative/loadLodgeFacts";
import { hasInternalWording, hasPromiseWording, safeDescription } from "@/lib/sre/travelerSafeText";
import { intrigueLine, intrigueSource, type IntrigueSource } from "@/lib/sre/intrigueLine";
import { withRetry } from "./narrative-shared";

const REPORT_DIR = path.join(process.cwd(), "narrative-out");
const REPORT_PATH = path.join(REPORT_DIR, "intrigue-line-report.txt");

async function main() {
  const lodges = await withRetry("getAllLodges", () => getAllLodges());
  const facts = await withRetry("loadLodgeFacts", () => loadLodgeFacts(lodges.map((l) => l.id)));

  const counts: Record<IntrigueSource, number> = { memory: 0, feel: 0, description: 0, fallback: 0 };
  const notMemory: string[] = [];
  const violations: string[] = [];
  const report: string[] = [];
  let longest = 0;

  for (const l of lodges) {
    const f = facts.get(l.id);
    const description = safeDescription(l.whyChosen, l.name, l.region);
    const fields = { memory: f?.memory, feel: f?.feel };
    const source = intrigueSource(fields, description, l.name, l.region);
    const line = intrigueLine(fields, description, l.name, l.region);
    counts[source]++;
    longest = Math.max(longest, line.length);
    if (source !== "memory") notMemory.push(`${l.name} [${source}]`);
    if (hasInternalWording(line)) violations.push(`${l.name}: internal wording`);
    if (hasPromiseWording(line)) violations.push(`${l.name}: promise wording`);
    if (line.includes("..") || !line.endsWith(".")) violations.push(`${l.name}: punctuation`);
    if (!f) violations.push(`${l.name}: no lodge facts loaded`);
    report.push(`${l.name}  [${source}]  (${line.length} chars)\n  ${line}\n`);
  }

  fs.mkdirSync(REPORT_DIR, { recursive: true });
  fs.writeFileSync(REPORT_PATH, report.join("\n"), "utf8");

  console.log(`${lodges.length} lodges, ${facts.size} with lodge facts`);
  console.log(`  opening line from memory:      ${counts.memory}`);
  console.log(`  from the feel text:            ${counts.feel}`);
  console.log(`  description only:              ${counts.description}`);
  console.log(`  name-and-region fallback only: ${counts.fallback}`);
  console.log(`  longest card text: ${longest} characters`);
  console.log(`\nLodges not led by their memory (${notMemory.length}):`);
  notMemory.forEach((n) => console.log(`- ${n}`));
  console.log(`\nViolations (${violations.length}):`);
  violations.forEach((v) => console.log(`- ${v}`));
  console.log(`\nFull text of every card: ${path.relative(process.cwd(), REPORT_PATH)}`);
  if (violations.length > 0) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });