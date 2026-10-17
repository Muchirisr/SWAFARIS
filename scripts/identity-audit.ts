// scripts/identity-audit.ts
// Read-only. For every test persona: the archetypes the STM resolves, the finer type, and the identity title,
// plus the raw dimension readings. No database, no network.
//   npx tsx scripts/identity-audit.ts
import { PERSONAS, assertScoredValues } from "./jse-personas";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { resolveIdentity } from "@/lib/travelerIdentity/identityLookup";

const usable = Object.entries(PERSONAS).filter(([name, a]) => {
  const problems = assertScoredValues(a);
  if (problems.length) console.log(`SKIP ${name}`);
  return problems.length === 0;
});

console.table(
  usable.map(([name, a]) => {
    const p = scoreProfile(a);
    const id = resolveIdentity(p.archetypes.primary, p.archetypes.secondary);
    return { persona: name, budget: a.budgetTier, primary: p.archetypes.primary, secondary: p.archetypes.secondary, sub: p.subArchetype, identity: id.title };
  })
);

const counts = new Map<string, number>();
for (const [, a] of usable) {
  const p = scoreProfile(a);
  const title = resolveIdentity(p.archetypes.primary, p.archetypes.secondary).title;
  counts.set(title, (counts.get(title) ?? 0) + 1);
}
console.log("\nIdentity titles used:");
[...counts.entries()].sort((x, y) => y[1] - x[1]).forEach(([t, n]) => console.log(`  ${n}x  ${t}`));
console.log(`\n${counts.size} distinct identities across ${usable.length} personas (the ontology has 13).`);

console.log("\nDimension readings, 0-100 (server-side tool only):");
console.table(
  usable.map(([name, a]) => {
    const d = scoreProfile(a).dimensions;
    const r = (n: number) => Math.round(n);
    return {
      persona: name, intention: r(d.travelIntention), transform: r(d.transformationGoal), recovery: r(d.recoveryNeed),
      energy: r(d.energyLevel), pace: r(d.journeyPace), nature: r(d.natureConnection), social: r(d.socialPreference), authenticity: r(d.authenticityAppetite),
    };
  })
);