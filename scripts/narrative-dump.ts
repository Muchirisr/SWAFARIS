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
import { PERSONAS, assertScoredValues } from "./jse-personas";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { resolveIdentity } from "@/lib/travelerIdentity/identityLookup";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { rankJourneyRoutes } from "@/lib/jse/sequenceJourney";
import { buildCompass, ACT_TITLES } from "@/lib/sre/buildBlueprint";
import { buildNarrativeBrief, toRouteContext } from "@/lib/narrative/buildBrief";
import { buildNarrativePrompt } from "@/lib/narrative/buildPrompt";
import { loadLodgeFacts } from "@/lib/narrative/loadLodgeFacts";
import { validateNarrative } from "@/lib/narrative/validateNarrative";
import type { NarrativeBrief } from "@/lib/narrative/types";

const OUT_DIR = path.resolve("narrative-out");

interface SavedRun {
  persona: string;
  slug: string;
  identityTitle: string;
  promptVersion: string;
  routeSummary: string[];
  brief: NarrativeBrief;
  old: Array<{ lodgeId: string; name: string; card: string; bullets: string[] }>;
  lodgeNames: string[];
}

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

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function withRetry<T>(label: string, fn: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i >= tries) throw e;
      console.log(`DB call failed (${label}, attempt ${i}/${tries}), retrying...`);
    }
  }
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
async function dumpOne(name: string, ctx: { lodges: Awaited<ReturnType<typeof getAllLodges>> }) {
  const answers = PERSONAS[name];
  const problems = assertScoredValues(answers);
  if (problems.length) {
    console.log(`SKIP ${name}: ${problems.join("; ")}`);
    return;
  }

  const profile = scoreProfile(answers);
  const { title: identityTitle } = resolveIdentity(profile.archetypes.primary, profile.archetypes.secondary);
  const compass = buildCompass(profile);
  const scores = scoreLodges(profile, ctx.lodges);
  const lodgeMap = new Map(ctx.lodges.map((l) => [l.id, l]));

  const route = rankJourneyRoutes(profile, scores, ctx.lodges, { maxRoutes: 1 })[0];
  if (!route) {
    console.log(`SKIP ${name}: no route found`);
    return;
  }

  const entries = route.sequence.entries;
  const lodgeFacts = await withRetry("loadLodgeFacts", () => loadLodgeFacts(entries.map((e) => e.lodgeId)));
  const arc = (route.sequence as unknown as { emotionalArc?: unknown }).emotionalArc;

  const brief = buildNarrativeBrief({
    answers,
    profile,
    identityTitle,
    compass,
    theme: route.sequence.theme,
    emotionalArc: typeof arc === "string" ? arc : null,
    stops: entries.map((e) => ({ lodgeId: e.lodgeId, act: e.act, actTitle: ACT_TITLES[e.act], dayRange: e.dayRange })),
    lodgeFacts,
    strengths: new Map(scores.map((s) => [s.lodgeId, s.strengths])),
    tiers: new Map(scores.map((s) => [s.lodgeId, s.tier as string])),
    route: toRouteContext(route),
  });

  const prompt = buildNarrativePrompt(brief);
  const slug = slugify(name);
  const scoreMap = new Map(scores.map((s) => [s.lodgeId, s]));

  const saved: SavedRun = {
    persona: name,
    slug,
    identityTitle,
    promptVersion: prompt.version,
    routeSummary: entries.map((e) => `${lodgeMap.get(e.lodgeId)?.name} (${ACT_TITLES[e.act]}, ${e.dayRange})`),
    brief,
    old: entries.map((e) => {
      const l = lodgeMap.get(e.lodgeId)!;
      return {
        lodgeId: l.id,
        name: l.name,
        card: l.whyChosen.split(". ")[0] + ".",
        bullets: scoreMap.get(e.lodgeId)?.strengths ?? [],
      };
    }),
    lodgeNames: ctx.lodges.map((l) => l.name),
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, `${slug}.json`), JSON.stringify(saved, null, 2), "utf8");
  fs.writeFileSync(
    path.join(OUT_DIR, `${slug}.prompt.md`),
    [
      `# Swafaris narrative review: ${name} (prompt v${prompt.version})`,
      "",
      "Paste this WHOLE file into a NEW chat. Copy ONLY the JSON object from the reply and save it as:",
      `narrative-out/${slug}.reply.json`,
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

  console.log(`\n${name}  ->  ${identityTitle}`);
  saved.routeSummary.forEach((l) => console.log(`    ${l}`));
  recordCoverage(brief).forEach((l) => console.log(l));
  console.log(`    wrote narrative-out/${slug}.prompt.md  and  ${slug}.json`);
}

// ---- check a saved reply
function checkOne(slug: string): boolean {
  const savedPath = path.join(OUT_DIR, `${slug}.json`);
  const replyPath = path.join(OUT_DIR, `${slug}.reply.json`);
  if (!fs.existsSync(savedPath)) throw new Error(`No ${savedPath}. Run --persona first.`);
  if (!fs.existsSync(replyPath)) throw new Error(`No ${replyPath}. Save the model's JSON reply there.`);

  const saved: SavedRun = JSON.parse(fs.readFileSync(savedPath, "utf8"));
  const result = validateNarrative(fs.readFileSync(replyPath, "utf8"), saved.brief, { otherLodgeNames: saved.lodgeNames });

  console.log(`\n=== ${saved.persona}  ->  ${saved.identityTitle} ===`);
  console.log(result.ok ? "VALID" : `REJECTED (${result.issues.length} issue(s))`);
  result.issues.forEach((i) => console.log(`  - ${i.where}: ${i.problem}`));

  const n = result.narrative;
  if (!n) return false;

  console.log(`\nJOURNEY PHILOSOPHY\n${n.journeyPhilosophy}`);
  console.log(`\nWHY THIS FITS\n${n.whyThisFits}`);
  if (n.travelerNote) console.log(`\nNOTE\n${n.travelerNote}`);

  n.stops.forEach((s, i) => {
    const b = saved.brief.stops[i];
    const o = saved.old.find((x) => x.lodgeId === s.lodgeId);
    console.log(`\n--- ${b?.key ?? `S${i + 1}`}  ${b?.name ?? s.lodgeId}  |  ${b?.actTitle}  |  ${b?.dayRange}`);
    console.log(`ACT LINE   ${s.actLine}`);
    console.log(`TIMELINE   ${s.timelinePurpose}`);
    console.log(`DETAIL     ${s.timelineDetail}`);
    console.log(`CARD       ${s.cardReason}`);
    s.whySelected.forEach((x) => console.log(`  + ${x}`));
    console.log(`USED       ${s.usedFacts.join(", ")}`);
    if (o) {
      console.log(`OLD CARD   ${o.card}`);
      o.bullets.forEach((x) => console.log(`  - ${x}`));
    }
  });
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
  for (const name of selected) await dumpOne(name, { lodges });

  console.log(`\n=== FIELD HEALTH: stops that received each kind of fact (of ${stopTotal} stops) ===`);
  for (const k of CORE_KINDS) console.log(`  ${k.padEnd(11)} ${coverage[k] ?? 0}/${stopTotal}${(coverage[k] ?? 0) === 0 ? "   <-- NEVER SUPPLIED: check the field name in lib/narrative/loadLodgeFacts.ts" : ""}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });