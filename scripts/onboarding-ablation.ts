// scripts/onboarding-ablation.ts
// Read-only. For each onboarding question: how often does changing ONLY that answer change the resulting identity?
// Questions that almost never change the identity are candidates to drop (their effect on lodge ranking is checked separately).
//   npx tsx scripts/onboarding-ablation.ts
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { resolveIdentity } from "@/lib/travelerIdentity/identityLookup";
import type { OnboardingAnswers } from "@/types/stm";
import { PERSONAS } from "./jse-personas";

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
const FIELDS = Object.keys(OPTIONS);
const SAMPLES = 20000;

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261215);
const pick = <T,>(xs: T[]): T => xs[Math.floor(rand() * xs.length)];

type Answers = Record<string, string>;
const asAnswers = (a: Answers) => a as unknown as OnboardingAnswers;
function outcome(a: Answers) {
  const p = scoreProfile(asAnswers(a));
  return { identity: resolveIdentity(p.archetypes.primary, p.archetypes.secondary).slug, primary: p.archetypes.primary };
}

// 1) Random answer sets: how often does re-answering one question change the identity?
const identityFlips: Record<string, number> = Object.fromEntries(FIELDS.map((f) => [f, 0]));
const primaryFlips: Record<string, number> = Object.fromEntries(FIELDS.map((f) => [f, 0]));
const identityShare: Record<string, number> = {};
for (let i = 0; i < SAMPLES; i++) {
  const a: Answers = { hiddenIntent: "", tripDuration: "6-8 Days" };
  for (const f of FIELDS) a[f] = pick(OPTIONS[f]);
  const base = outcome(a);
  identityShare[base.identity] = (identityShare[base.identity] ?? 0) + 1;
  for (const f of FIELDS) {
    const alt = pick(OPTIONS[f].filter((v) => v !== a[f]));
    const changed = outcome({ ...a, [f]: alt });
    if (changed.identity !== base.identity) identityFlips[f]++;
    if (changed.primary !== base.primary) primaryFlips[f]++;
  }
}

console.log(`\nShare of random answer sets that change identity when ONE question is re-answered (${SAMPLES} samples)`);
console.log("(a low number means that question rarely decides the identity)\n");
for (const f of [...FIELDS].sort((a, b) => identityFlips[a] - identityFlips[b])) {
  console.log(`${f.padEnd(22)} identity changes ${(100 * identityFlips[f] / SAMPLES).toFixed(1).padStart(5)}%   primary type changes ${(100 * primaryFlips[f] / SAMPLES).toFixed(1).padStart(5)}%`);
}
console.log("\n(tripDuration and the free-text box never reach the STM; tripDuration still shapes the route.)");

console.log("\nIdentities reached by uniformly random answers (not real traveler frequencies):");
for (const [slug, n] of Object.entries(identityShare).sort((a, b) => b[1] - a[1])) {
  console.log(`${slug.padEnd(18)} ${(100 * n / SAMPLES).toFixed(1).padStart(5)}%`);
}

// 2) Your 13 personas: which questions can flip each persona's identity (with any other answer)?
console.log("\nPer persona: questions whose other answers can change the identity");
for (const [name, answers] of Object.entries(PERSONAS)) {
  const a = answers as unknown as Answers;
  const base = outcome(a).identity;
  const movers = FIELDS.filter((f) => OPTIONS[f].some((v) => v !== a[f] && outcome({ ...a, [f]: v }).identity !== base));
  const fixed = FIELDS.filter((f) => !movers.includes(f));
  console.log(`\n${name} (${base})\n  can change it: ${movers.join(", ") || "none"}\n  never changes it: ${fixed.join(", ") || "none"}`);
}