// scripts/identity-coverage.ts
// Read-only. Runs the STM over EVERY combination of onboarding answers (about 3.7 million; trip length and free text
// do not affect identity) and reports how often each identity comes up. Equal weight per combination, so it shows
// reachability and skew, not real-world popularity. No database, no network. Takes about a minute.
//   npx tsx scripts/identity-coverage.ts
import type { OnboardingAnswers } from "@/types/stm";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { resolveIdentity } from "@/lib/travelerIdentity/identityLookup";

const OPTIONS: Record<string, string[]> = {
  travelIntention: ["Discovery", "Adventure", "Connection", "Recovery", "Celebration", "Learning", "Transformation"],
  transformationGoal: ["Feel refreshed", "Reconnect with someone", "Create memories", "Rediscover yourself", "Gain perspective", "Celebrate a milestone", "Experience something unforgettable"],
  recoveryState: ["Energized", "Curious", "Inspired", "Burned out", "Overwhelmed", "Seeking clarity", "Need to disconnect"],
  desiredEnergyLevel: ["Restorative", "Balanced", "High Energy"],
  journeyPace: ["Slow Immersion", "Balanced Exploration", "Fast Expedition"],
  natureConnection: ["Scenic Appreciation", "Wildlife Interest", "Nature Immersion", "Conservation Connection"],
  comfortPhilosophy: ["Exclusive Luxury", "Quiet Luxury", "Adventure Luxury", "Authentic Luxury", "Comfort Luxury"],
  socialPreference: ["Private Escape", "Balanced Connection", "Social Exploration"],
  authenticityAppetite: ["Classic Experience", "Curious Explorer", "Hidden Gem Seeker", "Deep Cultural Immersion"],
  budgetTier: ["Value", "Mid-range", "Premium", "Luxury", "Ultra Luxury"],
};
const ALL_IDENTITIES = [
  "The Anchor", "The Devoted Dreamer", "The First Spark", "The Threshold Walker", "The Gatherer", "The Deep Noticer", "The Lone Signal",
  "The Quiet Witness", "The Untamed Elite", "The Reclaimer", "The Hungry Mind", "The Private World", "The Sovereign Eye",
];

const keys = Object.keys(OPTIONS);
const sizes = keys.map((k) => OPTIONS[k].length);
const total = sizes.reduce((a, b) => a * b, 1);
const byIdentity = new Map<string, number>();
const byBudget = new Map<string, Map<string, number>>();
const started = Date.now();

for (let i = 0; i < total; i++) {
  let n = i;
  const a: Record<string, string> = { hiddenIntent: "", tripDuration: "6-8 Days" };
  for (let k = 0; k < keys.length; k++) {
    a[keys[k]] = OPTIONS[keys[k]][n % sizes[k]];
    n = Math.floor(n / sizes[k]);
  }
  const p = scoreProfile(a as unknown as OnboardingAnswers);
  const title = resolveIdentity(p.archetypes.primary, p.archetypes.secondary).title;
  byIdentity.set(title, (byIdentity.get(title) ?? 0) + 1);
  const perBudget = byBudget.get(a.budgetTier) ?? new Map<string, number>();
  perBudget.set(title, (perBudget.get(title) ?? 0) + 1);
  byBudget.set(a.budgetTier, perBudget);
  if (i > 0 && i % 500_000 === 0) console.log(`  ${i.toLocaleString()} of ${total.toLocaleString()} (${((Date.now() - started) / 1000).toFixed(0)} s)`);
}

const pct = (n: number, d: number) => `${((n / d) * 100).toFixed(1)}%`;
console.log(`\n${total.toLocaleString()} answer combinations in ${((Date.now() - started) / 1000).toFixed(0)} s\n`);

console.table(
  ALL_IDENTITIES.map((t) => ({ identity: t, combos: byIdentity.get(t) ?? 0, share: pct(byIdentity.get(t) ?? 0, total), note: (byIdentity.get(t) ?? 0) === 0 ? "UNREACHABLE" : "" })).sort((x, y) => y.combos - x.combos)
);
const unexpected = [...byIdentity.keys()].filter((t) => !ALL_IDENTITIES.includes(t));
if (unexpected.length) console.log(`Titles produced that are not in the list of 13: ${unexpected.join(", ")}`);

console.log("Share of each budget's combinations that become...");
console.table(
  ["Value", "Mid-range", "Premium", "Luxury", "Ultra Luxury"].map((b) => {
    const m = byBudget.get(b) ?? new Map<string, number>();
    const sum = [...m.values()].reduce((x, y) => x + y, 0);
    return {
      budget: b,
      "The Untamed Elite": pct(m.get("The Untamed Elite") ?? 0, sum),
      "The Hungry Mind": pct(m.get("The Hungry Mind") ?? 0, sum),
      "The Anchor": pct(m.get("The Anchor") ?? 0, sum),
      "The Reclaimer": pct(m.get("The Reclaimer") ?? 0, sum),
    };
  })
);