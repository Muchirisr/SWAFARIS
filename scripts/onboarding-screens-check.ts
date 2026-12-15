// scripts/onboarding-screens-check.ts
// Read-only. Checks the 7-screen onboarding against the engines:
//  1) every card sets valid answer values and every answer field is asked exactly once,
//  2) each of your 13 personas, answered through the nearest cards, still gets the agreed identity,
//  3) the identity spread across random card choices.
//   npx tsx scripts/onboarding-screens-check.ts
import { ONBOARDING_SCREENS } from "@/data/onboardingScreens";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { resolveIdentity } from "@/lib/travelerIdentity/identityLookup";
import type { OnboardingAnswers } from "@/types/stm";
import { PERSONAS } from "./jse-personas";

const VALID: Record<string, string[]> = {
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
  tripDuration: ["3-5 Days", "6-8 Days", "9-12 Days", "13+ Days"],
};

const EXPECTED: Record<string, string> = {
  "Burned-out executive, 7d": "reclaimer",
  "Adventure-luxury couple, 10d": "private-world",
  "First-time safari, 4d": "first-spark",
  "Conservation slow traveler, 13d": "deep-noticer",
  "Solo explorer, 10d": "lone-signal",
  "Social celebration group, 7d": "gatherer",
  "Budget student, 7d": "hungry-mind",
  "Exclusive restoration, 13d": "reclaimer",
  "Reconnecting couple, balanced pace, 8d": "devoted-dreamer",
  "Family milestone, balanced pace, 10d": "anchor",
  "Cultural immersion explorer, 13d": "deep-noticer",
  "Transformation seeker, slow, 10d": "deep-noticer",
  "Curious first-timer, balanced pace, 4d": "first-spark",
};

type Answers = Record<string, string>;
const identityOf = (a: Answers) => {
  const p = scoreProfile(a as unknown as OnboardingAnswers);
  return resolveIdentity(p.archetypes.primary, p.archetypes.secondary).slug;
};
let failures = 0;
const fail = (msg: string) => { failures++; console.log(`FAIL  ${msg}`); };

// 1) structure
console.log("--- structure");
const asked = new Map<string, number>();
for (const screen of ONBOARDING_SCREENS) {
  for (const group of screen.groups) {
    const shapes = new Set(group.options.map((o) => Object.keys(o.sets).sort().join("+")));
    if (shapes.size !== 1) fail(`${screen.id}: cards in one group set different fields (${[...shapes].join(" / ")})`);
    for (const option of group.options) {
      for (const [field, value] of Object.entries(option.sets)) {
        if (!VALID[field]?.includes(String(value))) fail(`${screen.id}: "${option.label}" sets ${field} to "${value}", which is not a valid answer`);
      }
    }
    for (const field of Object.keys(group.options[0]?.sets ?? {})) asked.set(field, (asked.get(field) ?? 0) + 1);
  }
}
for (const field of Object.keys(VALID)) if (asked.get(field) !== 1) fail(`${field} is asked ${asked.get(field) ?? 0} times (must be exactly once)`);
if (!failures) console.log("PASS  every card is valid and every answer field is asked exactly once");

// 2) personas through the nearest cards
console.log("\n--- your 13 personas, answered through the nearest cards");
for (const [name, persona] of Object.entries(PERSONAS)) {
  const want = EXPECTED[name];
  const original = persona as unknown as Answers;
  const result: Answers = { hiddenIntent: "" };
  for (const screen of ONBOARDING_SCREENS) {
    for (const group of screen.groups) {
      let best = group.options[0];
      let bestScore = -1;
      for (const option of group.options) {
        const score = Object.entries(option.sets).filter(([f, v]) => original[f] === v).length;
        if (score > bestScore) { best = option; bestScore = score; }
      }
      Object.assign(result, best.sets);
    }
  }
  const changed = Object.keys(VALID).filter((f) => original[f] !== result[f]);
  const got = identityOf(result);
  if (!want) fail(`${name}: no expected identity listed in this script`);
  else if (got !== want) fail(`${name}: expected ${want}, got ${got} (answers changed: ${changed.join(", ") || "none"})`);
  else console.log(`PASS  ${name} -> ${got}${changed.length ? `  (answers changed by the cards: ${changed.join(", ")})` : ""}`);
}

// 3) spread across random card choices
console.log("\n--- identity spread across random card choices (not real traveler frequencies)");
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261215);
const share: Record<string, number> = {};
const N = 40000;
for (let i = 0; i < N; i++) {
  const a: Answers = { hiddenIntent: "" };
  for (const screen of ONBOARDING_SCREENS) for (const group of screen.groups) Object.assign(a, group.options[Math.floor(rand() * group.options.length)].sets);
  const id = identityOf(a);
  share[id] = (share[id] ?? 0) + 1;
}
for (const [slug, n] of Object.entries(share).sort((x, y) => y[1] - x[1])) console.log(`${slug.padEnd(18)} ${(100 * n / N).toFixed(1).padStart(5)}%`);
console.log("(threshold-walker is not reachable today, as before)");

console.log(failures ? `\n${failures} problem(s) found` : "\nALL CHECKS PASSED");
process.exitCode = failures ? 1 : 0;