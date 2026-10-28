// scripts/blueprint-parity-check.ts
// Default: proves the flag-off path is unchanged for all 13 personas (same lodges as sequenceJourney, same template text,
// where the template text is the composition in lib/sre/journeyProse.ts).
// With --narrative=<persona>: builds ONE real blueprint with the narrative settings from your environment
// (real database, real provider) and prints what came out.
//   npx tsx scripts/blueprint-parity-check.ts
//   npx tsx scripts/blueprint-parity-check.ts --narrative=burned
import "dotenv/config";
import { prisma } from "@/lib/db/client";
import { PERSONAS, assertScoredValues } from "./jse-personas";
import { buildJourneyBlueprint } from "@/lib/sre/buildBlueprint";
import { journeyPhilosophyText, whyThisFitsText } from "@/lib/sre/journeyProse";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { sequenceJourney } from "@/lib/jse/sequenceJourney";
import { slugify, withRetry } from "./narrative-shared";

const args = process.argv.slice(2);
const narrativeArg = args.find((a) => a.startsWith("--narrative="))?.slice("--narrative=".length);
const unknown = args.filter((a) => !a.startsWith("--narrative="));
if (unknown.length) {
  console.error(`Unknown argument(s): ${unknown.join(" ")}\nSupported: --narrative=<persona>`);
  process.exit(1);
}

async function parity(): Promise<boolean> {
  process.env.NARRATIVE_ENABLED = "false"; // this check is about the flag-off path, whatever .env says
  const lodges = await withRetry("getAllLodges", () => getAllLodges());
  let failures = 0;

  for (const [name, answers] of Object.entries(PERSONAS)) {
    if (assertScoredValues(answers).length) {
      console.log(`SKIP  ${name}`);
      continue;
    }
    const bp = await withRetry("buildJourneyBlueprint", () => buildJourneyBlueprint(answers));
    const profile = scoreProfile(answers);
    const seq = sequenceJourney(profile, scoreLodges(profile, lodges), lodges);

    const problems: string[] = [];
    if (JSON.stringify(bp.timeline.map((c) => c.lodgeId)) !== JSON.stringify(seq.entries.map((e) => e.lodgeId))) problems.push("different lodges or order than sequenceJourney()");
    if (JSON.stringify(bp.timeline.map((c) => c.dayRange)) !== JSON.stringify(seq.entries.map((e) => e.dayRange))) problems.push("different day ranges");
    if (bp.narrativeSource !== "template") problems.push(`narrativeSource is ${String(bp.narrativeSource)}`);
    if (bp.travelerNote !== undefined) problems.push("a travelerNote appeared");
    if (bp.journeyPhilosophy !== journeyPhilosophyText(bp.compass)) problems.push("philosophy is not the template text");
    if (bp.whyThisFits !== whyThisFitsText(bp.compass, bp.summary.regions, bp.timeline.length)) problems.push("whyThisFits is not the template text");

    if (problems.length) failures++;
    console.log(`${problems.length ? "FAIL" : "PASS"}  ${name}: ${bp.timeline.length} stops${problems.length ? ` | ${problems.join("; ")}` : ""}`);
  }

  console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
  return failures === 0;
}

async function narrativeRun(token: string): Promise<boolean> {
  const t = token.toLowerCase();
  const name = Object.keys(PERSONAS).find((n) => n.toLowerCase().includes(t) || slugify(n).includes(t));
  if (!name) throw new Error(`No persona matches "${token}".`);

  console.log(
    `NARRATIVE_ENABLED=${process.env.NARRATIVE_ENABLED ?? "(unset)"}  provider=${process.env.NARRATIVE_PROVIDER ?? "(unset)"}  model=${process.env.NARRATIVE_MODEL ?? "(unset)"}`
  );
  const started = Date.now();
  const bp = await withRetry("buildJourneyBlueprint", () => buildJourneyBlueprint(PERSONAS[name]));
  console.log(`\n${name}  ->  ${bp.identityTitle}: narrativeSource=${bp.narrativeSource}, ${((Date.now() - started) / 1000).toFixed(1)}s`);
  if (bp.narrativeSource !== "ai") console.log("The template text was used. Look for a [narrative] line above to see why.");

  console.log(`\nJOURNEY PHILOSOPHY\n${bp.journeyPhilosophy}\n\nWHY THIS FITS\n${bp.whyThisFits}`);
  if (bp.travelerNote) console.log(`\nNOTE\n${bp.travelerNote}`);
  bp.timeline.forEach((c, i) => {
    const card = bp.experienceCards[i];
    console.log(`\n--- ${c.dayRange}  ${card.name}  |  ${c.title}`);
    console.log(`PURPOSE   ${c.purpose}`);
    console.log(`DETAIL    ${c.highlights.join(" / ")}`);
    console.log(`CARD      ${card.emotionalDescription}`);
    card.whySelected.forEach((x) => console.log(`  + ${x}`));
  });
  return bp.narrativeSource === "ai";
}

async function main() {
  const ok = narrativeArg ? await narrativeRun(narrativeArg) : await parity();
  process.exitCode = ok ? 0 : 1;
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });