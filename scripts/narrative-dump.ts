// scripts/narrative-dump.ts
// Offline review tool for the narrative layer. No API key needed.
//   npx tsx scripts/narrative-dump.ts                       list personas
//   npx tsx scripts/narrative-dump.ts --persona=burned      run the real pipeline for ONE persona
//   npx tsx scripts/narrative-dump.ts --all                 all 13 personas (field-health report)
//   npx tsx scripts/narrative-dump.ts --check=<slug>        validate a saved reply and show it next to the old text
//
// Dump writes, into ./narrative-out/ (not committed):
//   <slug>.prompt.md   paste the whole file into a NEW chat
//   <slug>.json        the brief, the old template text and the lodge names (used by --check)
// Save the model's JSON reply as ./narrative-out/<slug>.reply.json, then run --check=<slug>.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "@/lib/db/client";
import { PERSONAS } from "./jse-personas";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { buildNarrativePrompt } from "@/lib/narrative/buildPrompt";
import { validateNarrative } from "@/lib/narrative/validateNarrative";
import type { NarrativeBrief } from "@/lib/narrative/types";
import { prepareRun, printComparison, slugify, withRetry, type PreparedRun } from "./narrative-shared";

const OUT_DIR = path.resolve("narrative-out");

// ---- arguments (unknown flags stop the run)
const args = process.argv.slice(2);
const flag = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const ALL = args.includes("--all");
const personaArg = flag("persona");
const checkArg = flag("check");
const unknown = args.filter((a) => a !== "--all" && !a.startsWith("--persona=") && !a.startsWith("--check="));
if (unknown.length) {
  console.error(`Unknown argument(s): ${unknown.join(" ")}\nSupported: --persona=<text>, --all, --check=<slug>`);
  process.exit(1);
}

// ---- field health: which kinds of facts each stop actually received
const CORE_KINDS = ["character", "feel", "memory", "sense", "expect", "transition", "fit", "signal"];
const kindOf = (factId: string) => (factId.split(".")[1] ?? "").replace(/\d+$/, "");
const coverage: Record<string, number> = {};
let stopTotal = 0;

function recordCoverage(brief: NarrativeBrief): string[] {
  const lines: string[] = [];
  for (const s of brief.stops) {
    stopTotal++;
    const kinds = new Set(s.facts.map((f) => kindOf(f.id)));
    for (const k of kinds) coverage[k] = (coverage[k] ?? 0) + 1;
    const missing = CORE_KINDS.filter((k) => !kinds.has(k));
    lines.push(`    ${s.key} ${s.name}: ${s.facts.length} facts${missing.length ? `  | missing: ${missing.join(", ")}` : ""}`);
  }
  return lines;
}

// ---- dump
async function dumpOne(name: string, lodges: Parameters<typeof prepareRun>[1]) {
  const run = await prepareRun(name, lodges);
  if (!run) return;

  const prompt = buildNarrativePrompt(run.brief);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, `${run.slug}.json`), JSON.stringify(run, null, 2), "utf8");
  fs.writeFileSync(
    path.join(OUT_DIR, `${run.slug}.prompt.md`),
    [
      `# Swafaris narrative review: ${name} (prompt v${prompt.version})`,
      "",
      "Paste this WHOLE file into a NEW chat. Copy ONLY the JSON object from the reply and save it as:",
      `narrative-out/${run.slug}.reply.json`,
      "",
      "=== INSTRUCTIONS ===",
      prompt.system,
      "",
      "=== INPUT ===",
      prompt.user,
      "",
    ].join("\n"),
    "utf8"
  );

  console.log(`\n${name}  ->  ${run.identityTitle}`);
  run.routeSummary.forEach((l) => console.log(`    ${l}`));
  recordCoverage(run.brief).forEach((l) => console.log(l));
  console.log(`    wrote narrative-out/${run.slug}.prompt.md  and  ${run.slug}.json`);
}

// ---- check a saved reply
function checkOne(slug: string): boolean {
  const savedPath = path.join(OUT_DIR, `${slug}.json`);
  const replyPath = path.join(OUT_DIR, `${slug}.reply.json`);
  if (!fs.existsSync(savedPath)) throw new Error(`No ${savedPath}. Run --persona first.`);
  if (!fs.existsSync(replyPath)) throw new Error(`No ${replyPath}. Save the model's JSON reply there.`);

  const saved: PreparedRun = JSON.parse(fs.readFileSync(savedPath, "utf8"));
  const result = validateNarrative(fs.readFileSync(replyPath, "utf8"), saved.brief, { otherLodgeNames: saved.lodgeNames });

  console.log(`\n=== ${saved.persona}  ->  ${saved.identityTitle} ===`);
  console.log(result.ok ? "VALID" : `REJECTED (${result.issues.length} issue(s))`);
  result.issues.forEach((i) => console.log(`  - ${i.where}: ${i.problem}`));

  if (!result.narrative) return false;
  printComparison(saved, result.narrative);
  return result.ok;
}

async function main() {
  if (checkArg) {
    process.exitCode = checkOne(checkArg) ? 0 : 1;
    return;
  }

  const names = Object.keys(PERSONAS);
  if (!ALL && !personaArg) {
    console.log("Personas:");
    names.forEach((n) => console.log(`  ${slugify(n)}   (${n})`));
    console.log("\nUse --persona=<part of a name>, --all, or --check=<slug>.");
    return;
  }

  const selected = ALL ? names : names.filter((n) => n.toLowerCase().includes(String(personaArg).toLowerCase()));
  if (selected.length === 0) throw new Error(`No persona matches "${personaArg}".`);

  const lodges = await withRetry("getAllLodges", () => getAllLodges());
  console.log(`${lodges.length} lodges loaded; running ${selected.length} persona(s).`);
  for (const name of selected) await dumpOne(name, lodges);

  console.log(`\n=== FIELD HEALTH: stops that received each kind of fact (of ${stopTotal} stops) ===`);
  for (const k of CORE_KINDS) {
    console.log(`  ${k.padEnd(11)} ${coverage[k] ?? 0}/${stopTotal}${(coverage[k] ?? 0) === 0 ? "   <-- NEVER SUPPLIED: check the field name in lib/narrative/loadLodgeFacts.ts" : ""}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });