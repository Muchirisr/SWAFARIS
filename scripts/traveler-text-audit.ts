// scripts/traveler-text-audit.ts
// Read-only. Shows what the template path used to put on traveler screens (first whyChosen sentence) versus what
// the allowlist shows now, across all lodges, and which lodges changed because of the 2026-10-25 role-clause rules.
//   npx tsx scripts/traveler-text-audit.ts
import "dotenv/config";
import { prisma } from "@/lib/db/client";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { hasInternalWording, safeDescription, settingLine } from "@/lib/sre/travelerSafeText";
import { withRetry } from "./narrative-shared";

/** The allowlist as it behaved BEFORE the role-clause rules (internal-wording filter only), for comparison. */
function descriptionBeforeRoleRules(whyChosen: string, name: string, region: string): string {
  const text = whyChosen.replace(/\s+/g, " ").trim();
  const sentences = text.match(/[^.!?]+[.!?]*/g) ?? [];
  for (const raw of sentences) {
    const s = raw.trim().replace(/[.!?]+$/, "").trim();
    if (s.length < 25 || /^[a-z]/.test(s) || hasInternalWording(s)) continue;
    return `${s}.`;
  }
  return `${name} in ${region}.`;
}

async function main() {
  const lodges = await withRetry("getAllLodges", () => getAllLodges());
  let unsafeOld = 0, doubleDot = 0, fallback = 0, fallbackBefore = 0, noSetting = 0, bestUsedForInternal = 0;
  const changed: string[] = [];
  const roleChanges: string[] = [];
  const longWords: string[] = [];

  for (const l of lodges) {
    const old = l.whyChosen.split(". ")[0] + ".";
    const before = descriptionBeforeRoleRules(l.whyChosen, l.name, l.region);
    const next = safeDescription(l.whyChosen, l.name, l.region);
    const usedFallback = next === `${l.name} in ${l.region}.`;
    const usedFallbackBefore = before === `${l.name} in ${l.region}.`;
    const leaked = hasInternalWording(old);
    if (leaked) unsafeOld++;
    if (old.endsWith("..")) doubleDot++;
    if (usedFallback) fallback++;
    if (usedFallbackBefore) fallbackBefore++;
    if (!settingLine(l.ecosystem)) noSetting++;
    if (hasInternalWording(l.bestUsedFor)) bestUsedForInternal++;
    if (leaked || old.endsWith("..")) changed.push(`${l.name}${usedFallback ? "  [fallback used]" : ""}\n    was: ${old.slice(0, 120)}\n    now: ${next.slice(0, 120)}`);

    if (before !== next) {
      const hadReference = /\breference example for\b/i.test(l.whyChosen);
      const hadClause = /\bpositioned as\b/i.test(l.whyChosen);
      const why = hadReference ? "reference-example sentence dropped" : hadClause ? "role clause cut" : "other";
      roleChanges.push(`${l.name}  [${why}${usedFallback ? "; now fallback" : ""}]\n    before: ${before.slice(0, 140)}\n    now:    ${next.slice(0, 140)}`);
    }
    // Eyeball aid for glued words (for example "decompressionstay"): very long words in the text a traveler will see.
    const suspects = (next.match(/[A-Za-z]{15,}/g) ?? []).filter((w) => !/^[A-Z]/.test(w));
    if (suspects.length) longWords.push(`${l.name}: ${suspects.join(", ")}`);
  }

  console.log(`${lodges.length} lodges`);
  console.log(`  card sentence had internal wording: ${unsafeOld}`);
  console.log(`  card sentence ended with a double period: ${doubleDot}`);
  console.log(`  allowlist fell back to "name in region": ${fallback} (before the role-clause rules: ${fallbackBefore})`);
  console.log(`  no usable setting line: ${noSetting}`);
  console.log(`  bestUsedFor contains internal wording (no longer shown at all): ${bestUsedForInternal}`);
  console.log(`\nLodges whose card text changes (${changed.length}):`);
  changed.forEach((c) => console.log(`- ${c}`));
  console.log(`\nLodges whose card text changed because of the role-clause rules (${roleChanges.length}):`);
  roleChanges.forEach((c) => console.log(`- ${c}`));
  console.log(`\nLong lower-case words in the new card text, to check by eye for glued words (${longWords.length}):`);
  longWords.forEach((c) => console.log(`- ${c}`));
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });