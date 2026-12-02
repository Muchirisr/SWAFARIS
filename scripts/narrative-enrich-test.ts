// scripts/narrative-enrich-test.ts
// Tests enrichWithNarrative with fake dependencies: flag off, success, every kind of failure, the production
// interlock, the traveler note. SYNTHETIC fixtures only; no database, no network, no API key.
//   npx tsx scripts/narrative-enrich-test.ts
import type { OnboardingAnswers, TravelerProfile } from "@/types/stm";
import type { JourneyBlueprint, JourneyCompass } from "@/types/journey";
import type { CompatibilityScore } from "@/types/sme";
import type { Lodge } from "@/types/edf";
import type { RankedRoute } from "@/lib/jse/sequenceJourney";
import { enrichWithNarrative, type EnrichInput } from "@/lib/narrative/enrichBlueprint";
import type { CompletionClient, NarrativeConfigState } from "@/lib/narrative/providers";
import type { JourneyNarrative, LodgeFacts } from "@/lib/narrative/types";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

// ---- fixtures
const answers = {
  travelIntention: "Recovery", transformationGoal: "Feel refreshed", recoveryState: "Burned out",
  desiredEnergyLevel: "Restorative", journeyPace: "Slow Immersion", natureConnection: "Wildlife Interest",
  comfortPhilosophy: "Quiet Luxury", socialPreference: "Private Escape", authenticityAppetite: "Classic Experience",
  hiddenIntent: "", budgetTier: "Luxury", tripDuration: "6-8 Days",
} as unknown as OnboardingAnswers;

const profile = {
  archetypes: { primary: "Burned-Out Executives", secondary: "Slow Travelers" },
  subArchetype: "Incognito Ascetic", dimensions: {}, comfortPhilosophy: "Quiet Luxury",
  hiddenIntent: "", budgetTier: "Luxury", tripDuration: "6-8 Days",
} as unknown as TravelerProfile;

const compass: JourneyCompass = {
  adventure: "Quiet Exploration", journeyPace: "Slow Immersion", comfortPhilosophy: "Quiet Luxury",
  socialEnergy: "Private Escape", restoration: "Deep Renewal",
};

const lodge = (id: string, name: string, role: string, feel: string): LodgeFacts => ({
  lodgeId: id, name, region: "Synthetic Region", ecosystem: "Synthetic ecosystem", journeyRole: role,
  emotionalTone: ["Peaceful"], comfortPhilosophy: ["Quiet Luxury"], experiencePace: "Slow", socialDynamic: "Private",
  character: `${name} is a synthetic test lodge used only to exercise the layer.`, feel,
  sensory: { visual: [], auditory: ["Birdsong along shaded paths"], olfactory: [] },
  hiddenGems: [], positiveSignals: ["Wide shaded grounds"], travelerMatches: [],
});
const lodgeFacts = new Map<string, LodgeFacts>([
  ["lodge-alpha", lodge("lodge-alpha", "Lodge Alpha", "Opening Immersion", "Calm, shaded and unhurried.")],
  ["lodge-beta", lodge("lodge-beta", "Lodge Beta", "Recovery", "Quiet, private and slow.")],
]);

const blueprint: JourneyBlueprint = {
  identityTitle: "The Reclaimer", identitySlug: "reclaimer", journeyTheme: "From exhaustion to calm.",
  journeyPhilosophy: "OLD PHILOSOPHY", compass, whyThisFits: "OLD WHY",
  architecture: [
    { act: "immersion", title: "Immersion", purpose: "OLD ACT", lodgeId: "lodge-alpha" },
    { act: "reflection", title: "Reflection", purpose: "OLD ACT", lodgeId: "lodge-beta" },
  ],
  experienceCards: ["lodge-alpha", "lodge-beta"].map((id) => ({
    lodgeId: id, name: id, region: "Synthetic Region", journeyRole: "Recovery", tags: ["Peaceful"],
    emotionalDescription: "OLD CARD", whySelected: ["OLD BULLET"], tier: "strong",
  })) as JourneyBlueprint["experienceCards"],
  timeline: [
    { dayRange: "Days 1-3", title: "Immersion", region: "Synthetic Region", purpose: "OLD PURPOSE", lodgeId: "lodge-alpha", highlights: ["OLD HIGHLIGHT"] },
    { dayRange: "Days 4-7", title: "Reflection", region: "Synthetic Region", purpose: "OLD PURPOSE", lodgeId: "lodge-beta", highlights: ["OLD HIGHLIGHT"] },
  ],
  summary: { journeyStyle: "Quiet Luxury Safari", duration: "6-8 Days", regions: ["Synthetic Region"], philosophy: "x" },
} as JourneyBlueprint;

const baseRoute = {
  sequence: { theme: "From exhaustion to calm.", emotionalArc: ["Recover", "Reflect"], entries: [] },
  signature: "2>3", stops: 2,
  legs: [{ fromLodgeId: "lodge-alpha", toLodgeId: "lodge-beta", hours: 1, tier: 1, provisional: false }],
  arrivalLeg: { toLodgeId: "lodge-alpha", hours: 2, tier: 1, provisional: false },
  totalRoadHours: 1, totalRoadHoursWithArrival: 3, gatewayNight: false, fatigueNote: null, usesProvisionalLegs: false,
  longLegCapRelaxed: false, zoneRuleRelaxed: false, backtrackRuleRelaxed: false, regionRuleRelaxed: false,
  budgetRuleRelaxed: false, objective: 0,
} as unknown as RankedRoute;

const scores: CompatibilityScore[] = [
  { lodgeId: "lodge-alpha", score: 90, tier: "exceptional", strengths: ["Matches your quiet luxury sensibility"] },
  { lodgeId: "lodge-beta", score: 80, tier: "strong", strengths: ["Fits the emotional intention behind your journey"] },
];
const lodges = [
  { id: "lodge-alpha", name: "Lodge Alpha" }, { id: "lodge-beta", name: "Lodge Beta" }, { id: "lodge-gamma", name: "Lodge Gamma" },
] as unknown as Lodge[];

const input = (route: RankedRoute | null = baseRoute, bp: JourneyBlueprint = blueprint): EnrichInput => ({ blueprint: bp, answers, profile, route, scores, lodges });

const good: JourneyNarrative = {
  journeyPhilosophy:
    "You arrive carrying real tiredness, so this journey begins by asking very little of you. It gives you space to land before anything is expected, then offers a different kind of quiet at each stop, from the shaded calm of Lodge Alpha to the deeper stillness of Lodge Beta, so the rest you came for has somewhere to settle.",
  whyThisFits:
    "You told us you are travelling to recover and that you want to feel refreshed rather than entertained. That is why the route keeps its pace slow, lets wildlife come to you instead of chasing it, and finishes where switching off completely is easiest.",
  travelerNote: null,
  stops: [
    {
      lodgeId: "lodge-alpha",
      actLine: "A soft landing before the wild begins",
      timelinePurpose: "Lodge Alpha is where the tiredness of arriving starts to lift: shaded paths to walk slowly, no schedule pulling at you, and room to let the first days be quiet.",
      timelineDetail: "Mornings start with birdsong along the shaded paths, and the pace is entirely yours.",
      cardReason: "Because you arrive burned out and want rest before anything else, Lodge Alpha opens the journey with calm instead of intensity: wide shaded grounds, an unhurried pace and nothing to prove, so the first nights can simply restore you.",
      whySelected: ["Gives a burned-out arrival room to land", "Its slow pace matches the unhurried start you asked for"],
      usedFacts: ["T.state", "T.pace", "S1.feel", "S1.role"],
    },
    {
      lodgeId: "lodge-beta",
      actLine: "Deeper stillness before you head home",
      timelinePurpose: "After the first quiet days, Lodge Beta lets the rest go deeper, with more privacy and fewer decisions, so you leave the journey feeling restored instead of rushed.",
      timelineDetail: "The days here are built around long, private stretches with nothing to organise.",
      cardReason: "Where Lodge Alpha eased you in, Lodge Beta is where you finally switch off: a private, slow setting that answers the deep renewal you are after, placed late so the journey closes on stillness rather than movement.",
      whySelected: ["Private setting suits the deep renewal you want", "Placed late so the journey ends in stillness"],
      usedFacts: ["T.restoration", "S2.feel", "S2.role", "S1.role"],
    },
  ],
};
const NOTE = "Some stops sit a little outside the budget you gave us, because no journey inside it worked; we would rather say so plainly.";

const ready: NarrativeConfigState = {
  status: "ready",
  config: { provider: "anthropic", model: "m", apiKey: "k", baseUrl: "https://api.anthropic.com/v1", timeoutMs: 1000, maxTokens: 500, minGapMs: 0 },
};
const loadFacts = async () => lodgeFacts;

function scripted(replies: Array<string | Error>) {
  let calls = 0;
  const client: CompletionClient = {
    async complete() {
      const r = replies[Math.min(calls++, replies.length - 1)];
      if (r instanceof Error) throw r;
      return r;
    },
  };
  return { client, calls: () => calls };
}

async function withWarnings<T>(fn: () => Promise<T>): Promise<{ result: T; warnings: string[] }> {
  const original = console.warn;
  const warnings: string[] = [];
  console.warn = (...a: unknown[]) => { warnings.push(a.map(String).join(" ")); };
  try {
    return { result: await fn(), warnings };
  } finally {
    console.warn = original;
  }
}

const isTemplate = (b: JourneyBlueprint) => b.narrativeSource === "template" && b.journeyPhilosophy === "OLD PHILOSOPHY" && b.timeline[0].purpose === "OLD PURPOSE";
const sameLodges = (b: JourneyBlueprint) => JSON.stringify(b.timeline.map((c) => c.lodgeId)) === '["lodge-alpha","lodge-beta"]';

async function main() {
  const before = JSON.stringify(input());

  console.log("--- flag off and success");
  {
    const f = scripted([JSON.stringify(good)]);
    const { result, warnings } = await withWarnings(() => enrichWithNarrative(input(), { config: { status: "disabled" }, client: f.client, loadFacts }));
    check(isTemplate(result) && f.calls() === 0, "disabled: template text, no model call");
    check(warnings.length === 0, "disabled is silent");
    check(result.travelerNote === undefined, "disabled: no traveler note field");
  }
  {
    const f = scripted([JSON.stringify(good)]);
    const { result } = await withWarnings(() => enrichWithNarrative(input(), { config: ready, client: f.client, loadFacts }));
    check(result.narrativeSource === "ai" && f.calls() === 1, "enabled and healthy: AI text from one model call");
    check(result.journeyPhilosophy === good.journeyPhilosophy && result.whyThisFits === good.whyThisFits, "philosophy and why-this-fits replaced");
    check(result.timeline[1].purpose === good.stops[1].timelinePurpose && result.experienceCards[0].emotionalDescription === good.stops[0].cardReason, "timeline and card text replaced");
    check(sameLodges(result) && result.experienceCards[0].tier === "strong" && result.timeline[0].dayRange === "Days 1-3", "lodges, order, days and tiers untouched");
    check(result.travelerNote === null, "no note needed: travelerNote is null");
  }

  console.log("--- failures fall back to the template and never throw");
  {
    const f = scripted([new Error("HTTP 500")]);
    const { result, warnings } = await withWarnings(() => enrichWithNarrative(input(), { config: ready, client: f.client, loadFacts }));
    check(isTemplate(result) && warnings.some((w) => w.includes("template") && w.includes("provider_error")), "provider error: template text and a warning");
  }
  {
    const f = scripted(["not json at all"]);
    const { result, warnings } = await withWarnings(() => enrichWithNarrative(input(), { config: ready, client: f.client, loadFacts }));
    check(isTemplate(result) && f.calls() === 2 && warnings.some((w) => w.includes("invalid_output")), "two rejected replies: template text after the repair attempt");
  }
  {
    const reversed = clone(good);
    reversed.stops.reverse();
    const f = scripted([JSON.stringify(reversed)]);
    const { result } = await withWarnings(() => enrichWithNarrative(input(), { config: ready, client: f.client, loadFacts }));
    check(isTemplate(result) && sameLodges(result), "a narrative that reorders the lodges is rejected");
  }
  {
    const f = scripted([JSON.stringify(good)]);
    const { result, warnings } = await withWarnings(() =>
      enrichWithNarrative(input(), { config: ready, client: f.client, loadFacts: async () => { throw new Error("db down"); } })
    );
    check(isTemplate(result) && f.calls() === 0 && warnings.some((w) => w.includes("db down")), "lodge facts cannot be loaded: template text, no model call");
  }
  {
    const broken = clone(blueprint);
    broken.architecture = broken.architecture.slice(0, 1);
    const f = scripted([JSON.stringify(good)]);
    const { result } = await withWarnings(() => enrichWithNarrative(input(baseRoute, broken), { config: ready, client: f.client, loadFacts }));
    check(result.narrativeSource === "template" && f.calls() === 0, "an inconsistent blueprint is not sent to the model");
  }

  console.log("--- configuration problems and the production interlock");
  {
    const cfg: NarrativeConfigState = { status: "misconfigured", reason: "NARRATIVE_MODEL is not set" };
    const f = scripted([JSON.stringify(good)]);
    const { result, warnings } = await withWarnings(async () => {
      const first = await enrichWithNarrative(input(), { config: cfg, client: f.client, loadFacts });
      await enrichWithNarrative(input(), { config: cfg, client: f.client, loadFacts });
      return first;
    });
    check(isTemplate(result) && f.calls() === 0, "misconfigured: template text, no model call");
    check(warnings.length === 1 && warnings[0].includes("NARRATIVE_MODEL"), "a configuration problem is reported once, not on every request");
  }
  {
    const f = scripted([JSON.stringify(good)]);
    const { result, warnings } = await withWarnings(() =>
      enrichWithNarrative(input(), { config: ready, client: f.client, loadFacts, env: { NODE_ENV: "production" } })
    );
    check(isTemplate(result) && f.calls() === 0, "production without the allow flag: template text, no model call");
    check(warnings.some((w) => w.includes("NARRATIVE_ALLOW_PRODUCTION")), "the interlock says which setting would allow it");
  }
  {
    const f = scripted([JSON.stringify(good)]);
    const { result } = await withWarnings(() =>
      enrichWithNarrative(input(), { config: ready, client: f.client, loadFacts, env: { NODE_ENV: "production", NARRATIVE_ALLOW_PRODUCTION: "true" } })
    );
    check(result.narrativeSource === "ai", "production with the allow flag set: generation proceeds");
  }

  console.log("--- the traveler note");
  {
    const eased = { ...baseRoute, budgetRuleRelaxed: true } as unknown as RankedRoute;
    const f = scripted([JSON.stringify({ ...good, travelerNote: NOTE })]);
    const { result } = await withWarnings(() => enrichWithNarrative(input(eased), { config: ready, client: f.client, loadFacts }));
    check(result.narrativeSource === "ai" && result.travelerNote === NOTE, "budget band eased: the note is written and returned");

    const g = scripted([JSON.stringify(good)]);
    const { result: r2 } = await withWarnings(() => enrichWithNarrative(input(eased), { config: ready, client: g.client, loadFacts }));
    check(isTemplate(r2), "budget band eased but no note written: rejected, template text");
  }

  console.log("--- inputs are never changed");
  check(JSON.stringify(input()) === before, "the template blueprint and the other inputs are not mutated");

  console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});