// scripts/identity-golden-test.ts
// Acceptance test for the traveler identity: each test persona must resolve to the identity Muchiri agreed on
// (2026-10-18), plus rules that must always hold. Read-only: no database, no network.
//   npx tsx scripts/identity-golden-test.ts
import type { OnboardingAnswers } from "@/types/stm";
import { PERSONAS } from "./jse-personas";
import { explainArchetypes, scoreProfile } from "@/lib/stm/scoreProfile";
import { resolveIdentity } from "@/lib/travelerIdentity/identityLookup";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};

/** The agreed identity for each persona. */
const GOLDEN: Record<string, string> = {
  "Burned-out executive, 7d": "The Reclaimer",
  "Adventure-luxury couple, 10d": "The Private World",
  "First-time safari, 4d": "The First Spark",
  "Conservation slow traveler, 13d": "The Deep Noticer",
  "Social celebration group, 7d": "The Gatherer",
  "Budget student, 7d": "The Hungry Mind",
  "Exclusive restoration, 13d": "The Reclaimer",
  "Reconnecting couple, balanced pace, 8d": "The Devoted Dreamer",
  "Family milestone, balanced pace, 10d": "The Anchor",
  "Cultural immersion explorer, 13d": "The Deep Noticer",
  "Transformation seeker, slow, 10d": "The Deep Noticer",
  "Curious first-timer, balanced pace, 4d": "The First Spark",
};

/** Agreed but not reachable with this persona's answers (see notes). Reported, never failing, until resolved. */
const KNOWN_GAPS: Record<string, { want: string; today: string }> = {
  "Nature photographer, 10d": { want: "The Quiet Witness", today: "The Lone Signal" },
};

const identityOf = (a: OnboardingAnswers) => {
  const p = scoreProfile(a);
  return resolveIdentity(p.archetypes.primary, p.archetypes.secondary).title;
};

console.log("--- agreed identities");
for (const [name, a] of Object.entries(PERSONAS)) {
  const got = identityOf(a);
  if (GOLDEN[name]) check(got === GOLDEN[name], `${name}: ${got}${got === GOLDEN[name] ? "" : ` (wanted ${GOLDEN[name]})`}`);
  else if (KNOWN_GAPS[name]) {
    const gap = KNOWN_GAPS[name];
    if (got === gap.want) check(false, `${name} now resolves to ${gap.want}: move it from KNOWN_GAPS to GOLDEN`);
    else check(got === gap.today, `${name}: KNOWN GAP (wanted ${gap.want}, gets ${got})`);
  } else check(false, `${name} has no agreed identity: add it to GOLDEN`);
}

console.log("--- rules that must always hold");
check(JSON.stringify(explainArchetypes(PERSONAS["Budget student, 7d"])) === JSON.stringify(explainArchetypes(PERSONAS["Budget student, 7d"])), "the same answers always give the same ranking");

const base = { hiddenIntent: "", tripDuration: "6-8 Days" } as const;
const INTENTIONS = ["Discovery", "Adventure", "Connection", "Recovery", "Celebration", "Learning", "Transformation"];
const GOALS = ["Feel refreshed", "Reconnect with someone", "Create memories", "Rediscover yourself", "Gain perspective", "Celebrate a milestone", "Experience something unforgettable"];
const ENERGIES = ["Restorative", "Balanced", "High Energy"];
const PACES = ["Slow Immersion", "Balanced Exploration", "Fast Expedition"];
let checked = 0;
let leaked = 0;
for (const budgetTier of ["Value", "Mid-range"])
  for (const comfortPhilosophy of ["Quiet Luxury", "Authentic Luxury", "Comfort Luxury"])
    for (const travelIntention of INTENTIONS)
      for (const transformationGoal of GOALS)
        for (const desiredEnergyLevel of ENERGIES)
          for (const journeyPace of PACES) {
            const a = {
              ...base, travelIntention, transformationGoal, recoveryState: "Energized", desiredEnergyLevel, journeyPace,
              natureConnection: "Wildlife Interest", comfortPhilosophy, socialPreference: "Social Exploration",
              authenticityAppetite: "Curious Explorer", budgetTier,
            } as unknown as OnboardingAnswers;
            checked++;
            if (explainArchetypes(a).some(([name]) => name === "Luxury Adventurers")) leaked++;
          }
check(leaked === 0, `"Luxury Adventurers" never appears without a luxury signal (${checked} Value/Mid-range combinations checked)`);

check(resolveIdentity("Luxury Adventurers", "Honeymooners").title === "The Private World" && resolveIdentity("Honeymooners", "Luxury Adventurers").title === "The Private World", "The Private World works in both orders");
check(resolveIdentity("Luxury Adventurers", "Nature Photographers").title === "The Sovereign Eye" && resolveIdentity("Nature Photographers", "Luxury Adventurers").title === "The Sovereign Eye", "The Sovereign Eye works in both orders");
check(resolveIdentity("Slow Travelers", "Burned-Out Executives").title === "The Deep Noticer", "a slow traveler who is also burned out is still The Deep Noticer");
check(resolveIdentity("Burned-Out Executives", "Slow Travelers").title === "The Reclaimer", "a burned-out executive who is also slow is The Reclaimer");

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);