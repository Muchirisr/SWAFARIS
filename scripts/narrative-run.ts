// scripts/narrative-run.ts
// Runs personas through the REAL provider chosen in .env, validates each reply, and prints the new text
// next to the old. Bounded on purpose: at most 5 personas per run (NVIDIA's free tier is testing-only and
// rate limited). Synthetic personas only. Never prints the API key or the prompt.
//   npx tsx scripts/narrative-run.ts --list
//   npx tsx scripts/narrative-run.ts --persona=burned
//   npx tsx scripts/narrative-run.ts --persona=burned,exclusive,transformation
//   npx tsx scripts/narrative-run.ts --persona=burned --model=<another model id>
// Needs in .env: NARRATIVE_ENABLED=true, NARRATIVE_PROVIDER, NARRATIVE_MODEL, and the matching *_API_KEY.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "@/lib/db/client";
import { PERSONAS } from "./jse-personas";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { generateNarrative } from "@/lib/narrative/generateNarrative";
import { createClient, loadNarrativeConfig } from "@/lib/narrative/providers";
import { prepareRun, printComparison, slugify, withRetry } from "./narrative-shared";

const OUT_DIR = path.resolve("narrative-out");
const MAX_PERSONAS = 5;

// ---- arguments (unknown flags stop the run)
const args = process.argv.slice(2);
const flag = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const LIST = args.includes("--list");
const personaArg = flag("persona");
const modelArg = flag("model");
const unknown = args.filter((a) => a !== "--list" && !a.startsWith("--persona=") && !a.startsWith("--model="));
if (unknown.length) {
  console.error(`Unknown argument(s): ${unknown.join(" ")}\nSupported: --list, --persona=<a,b,c>, --model=<id>`);
  process.exit(1);
}

function resolvePersonas(arg: string): string[] {
  const names = Object.keys(PERSONAS);
  const picked: string[] = [];
  for (const token of arg.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)) {
    const matches = names.filter((n) => n.toLowerCase().includes(token) || slugify(n).includes(token));
    if (matches.length === 0) throw new Error(`No persona matches "${token}". Use --list.`);
    if (matches.length > 1) console.log(`"${token}" matches ${matches.length} personas; using "${matches[0]}".`);
    if (!picked.includes(matches[0])) picked.push(matches[0]);
  }
  if (picked.length === 0) throw new Error("No persona given.");
  if (picked.length > MAX_PERSONAS) throw new Error(`At most ${MAX_PERSONAS} personas per run (got ${picked.length}).`);
  return picked;
}

const hintFor = (detail: string | null): string | null => {
  if (!detail) return null;
  if (/HTTP 404/.test(detail)) return "404: this model id is probably not available to your key. Try another id with --model=.";
  if (/HTTP 429/.test(detail)) return "429: rate limited. Wait a minute and run again.";
  if (/HTTP 40[13]/.test(detail)) return "The key was rejected. Check NVIDIA_API_KEY in .env (never paste it anywhere).";
  if (/HTTP 400/.test(detail)) return "400: the provider rejected the request shape. Paste this line to me (it contains no key).";
  return null;
};

async function main() {
  const names = Object.keys(PERSONAS);
  if (LIST || !personaArg) {
    console.log("Personas:");
    names.forEach((n) => console.log(`  ${slugify(n)}   (${n})`));
    console.log(`\nUse --persona=<part of a name>[,<another>] (max ${MAX_PERSONAS}) and optionally --model=<id>.`);
    return;
  }

  const state = loadNarrativeConfig();
  if (state.status !== "ready") {
    const why = state.status === "disabled" ? 'NARRATIVE_ENABLED is not "true" in .env' : state.reason;
    console.error(`Narrative provider not ready: ${why}`);
    process.exitCode = 1;
    return;
  }
  const cfg = modelArg ? { ...state.config, model: modelArg } : state.config;
  console.log(`Provider: ${cfg.provider} | model: ${cfg.model} | timeout: ${cfg.timeoutMs / 1000}s | max tokens: ${cfg.maxTokens}`);

  const client = createClient(cfg);
  const selected = resolvePersonas(personaArg);
  const lodges = await withRetry("getAllLodges", () => getAllLodges());
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const modelSlug = slugify(cfg.model);

  const rows: Array<{ persona: string; result: string; attempts: number | string; seconds: string; issues: number }> = [];
  const issueCounts = new Map<string, number>();
  let anyFailed = false;

  for (const name of selected) {
    const run = await prepareRun(name, lodges);
    if (!run) {
      rows.push({ persona: name, result: "skipped", attempts: "-", seconds: "-", issues: 0 });
      continue;
    }

    console.log(`\n=== ${run.persona}  ->  ${run.identityTitle} ===`);
    run.routeSummary.forEach((l) => console.log(`    ${l}`));

    const started = Date.now();
    const out = await generateNarrative(run.brief, { client, timeoutMs: cfg.timeoutMs, otherLodgeNames: run.lodgeNames });
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    const base = path.join(OUT_DIR, `${run.slug}.${modelSlug}`);

    if (out.ok) {
      fs.writeFileSync(`${base}.reply.json`, JSON.stringify(out.narrative, null, 2), "utf8");
      console.log(`ACCEPTED after ${out.attempts} attempt(s), ${seconds}s  (saved narrative-out/${run.slug}.${modelSlug}.reply.json)`);
      printComparison(run, out.narrative);
      rows.push({ persona: name, result: "accepted", attempts: out.attempts, seconds, issues: 0 });
    } else {
      anyFailed = true;
      if (out.lastRaw) fs.writeFileSync(`${base}.rejected.txt`, out.lastRaw, "utf8");
      console.log(`FAILED: ${out.reason} after ${out.attempts} attempt(s), ${seconds}s${out.detail ? `  (${out.detail})` : ""}`);
      const hint = hintFor(out.detail);
      if (hint) console.log(`  hint: ${hint}`);
      out.issues.forEach((i) => {
        console.log(`  - ${i.where}: ${i.problem}`);
        const key = i.problem.replace(/"[^"]*"/g, '"..."').replace(/\d+/g, "N");
        issueCounts.set(key, (issueCounts.get(key) ?? 0) + 1);
      });
      if (out.lastRaw) console.log(`  last reply saved to narrative-out/${run.slug}.${modelSlug}.rejected.txt`);
      rows.push({ persona: name, result: out.reason, attempts: out.attempts, seconds, issues: out.issues.length });
    }
  }

  console.log("\n=== SUMMARY ===");
  console.table(rows);
  if (issueCounts.size) {
    console.log("Rejection reasons (for deciding: validator too strict, or model at fault?):");
    [...issueCounts.entries()].sort((a, b) => b[1] - a[1]).forEach(([k, n]) => console.log(`  ${n}x  ${k}`));
  }
  if (anyFailed) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });