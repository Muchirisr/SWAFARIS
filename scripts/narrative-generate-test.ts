// scripts/narrative-generate-test.ts
// Tests config, adapters (stubbed fetch), throttling, generateNarrative (fake client) and applyNarrative.
// SYNTHETIC fixtures only; no database, no network, no API key.
//   npx tsx scripts/narrative-generate-test.ts
import type { OnboardingAnswers, TravelerProfile } from "@/types/stm";
import type { JourneyCompass } from "@/types/journey";
import type { JourneyAct } from "@/types/jse";
import { buildNarrativeBrief } from "@/lib/narrative/buildBrief";
import { buildNarrativePrompt, type NarrativePrompt } from "@/lib/narrative/buildPrompt";
import { generateNarrative } from "@/lib/narrative/generateNarrative";
import { applyNarrative } from "@/lib/narrative/applyNarrative";
import {
  anthropicClient, loadNarrativeConfig, nvidiaClient, throttled, type CompletionClient, type ProviderConfig,
} from "@/lib/narrative/providers";
import type { JourneyNarrative, LodgeFacts, NarrativeBrief, RouteContext } from "@/lib/narrative/types";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

// ---- synthetic fixtures (same as narrative-validator-test.ts)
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
  character: `${name} is a synthetic test lodge used only to exercise the validator.`, feel,
  sensory: { visual: [], auditory: ["Birdsong along shaded paths"], olfactory: [] },
  hiddenGems: [], positiveSignals: ["Wide shaded grounds"], travelerMatches: [],
});

const lodgeFacts = new Map<string, LodgeFacts>([
  ["lodge-alpha", lodge("lodge-alpha", "Lodge Alpha", "Opening Immersion", "Calm, shaded and unhurried.")],
  ["lodge-beta", lodge("lodge-beta", "Lodge Beta", "Recovery", "Quiet, private and slow.")],
]);

const stops = [
  { lodgeId: "lodge-alpha", act: "immersion" as JourneyAct, actTitle: "Immersion", dayRange: "Days 1-3" },
  { lodgeId: "lodge-beta", act: "reflection" as JourneyAct, actTitle: "Reflection", dayRange: "Days 4-7" },
];

const route: RouteContext = {
  gatewayNight: false, fatigueNote: null, budgetRuleRelaxed: false, usesProvisionalLegs: false,
  totalRoadHoursWithArrival: 4, arrivalLeg: null,
  legs: [{ fromLodgeId: "lodge-alpha", toLodgeId: "lodge-beta", tier: 1, provisional: false }],
};

const brief: NarrativeBrief = buildNarrativeBrief({
  answers, profile, identityTitle: "The Reclaimer", compass, theme: "From exhaustion to calm.",
  emotionalArc: null, stops, lodgeFacts, route,
});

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

const prompt = buildNarrativePrompt(brief);

// ---- helpers
function stubFetch(responder: (call: { url: string; init: RequestInit }) => Response) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
    const call = { url: String(url), init: init ?? {} };
    calls.push(call);
    return responder(call);
  }) as typeof fetch;
  return { calls, restore: () => { globalThis.fetch = original; } };
}

function scripted(replies: Array<string | Error>) {
  const prompts: NarrativePrompt[] = [];
  let i = 0;
  const client: CompletionClient = {
    async complete(p) {
      prompts.push(p);
      const r = replies[Math.min(i++, replies.length - 1)];
      if (r instanceof Error) throw r;
      return r;
    },
  };
  return { client, prompts };
}

const cfgBase = { model: "test-model", apiKey: "test-key-123", timeoutMs: 1000, maxTokens: 500, minGapMs: 0 };
const nvidiaCfg: ProviderConfig = { ...cfgBase, provider: "nvidia", baseUrl: "https://integrate.api.nvidia.com/v1" };
const anthropicCfg: ProviderConfig = { ...cfgBase, provider: "anthropic", baseUrl: "https://api.anthropic.com/v1" };

async function main() {
  // ---------------------------------------------------------------- config
  console.log("--- config");
  check(loadNarrativeConfig({}).status === "disabled", "disabled when NARRATIVE_ENABLED is not true");
  check(loadNarrativeConfig({ NARRATIVE_ENABLED: "yes" }).status === "disabled", 'only the exact value "true" enables it');
  check(loadNarrativeConfig({ NARRATIVE_ENABLED: "true" }).status === "misconfigured", "enabled without a provider is misconfigured");
  check(loadNarrativeConfig({ NARRATIVE_ENABLED: "true", NARRATIVE_PROVIDER: "foo" }).status === "misconfigured", "unknown provider is misconfigured");

  const prod = loadNarrativeConfig({ NARRATIVE_ENABLED: "true", NARRATIVE_PROVIDER: "nvidia", NARRATIVE_MODEL: "m", NVIDIA_API_KEY: "secret-xyz", NODE_ENV: "production" });
  check(prod.status === "blocked", "nvidia is blocked in production");
  check(!JSON.stringify(prod).includes("secret-xyz"), "a blocked state never contains the key");

  const noKey = loadNarrativeConfig({ NARRATIVE_ENABLED: "true", NARRATIVE_PROVIDER: "nvidia", NARRATIVE_MODEL: "m" });
  check(noKey.status === "misconfigured" && noKey.reason.includes("NVIDIA_API_KEY"), "missing key names the variable");
  check(loadNarrativeConfig({ NARRATIVE_ENABLED: "true", NARRATIVE_PROVIDER: "nvidia", NVIDIA_API_KEY: "k" }).status === "misconfigured", "missing model is misconfigured");
  check(loadNarrativeConfig({ NARRATIVE_ENABLED: "true", NARRATIVE_PROVIDER: "nvidia", NARRATIVE_MODEL: "m", NVIDIA_API_KEY: "k", NARRATIVE_BASE_URL: "http://example.com" }).status === "misconfigured", "non-https base URL is rejected");

  const nv = loadNarrativeConfig({ NARRATIVE_ENABLED: "true", NARRATIVE_PROVIDER: "nvidia", NARRATIVE_MODEL: "m", NVIDIA_API_KEY: "k" });
  check(nv.status === "ready" && nv.config.baseUrl === "https://integrate.api.nvidia.com/v1" && nv.config.minGapMs === 2000, "nvidia ready: default endpoint, 2 s gap");
  const an = loadNarrativeConfig({ NARRATIVE_ENABLED: "true", NARRATIVE_PROVIDER: "anthropic", NARRATIVE_MODEL: "m", ANTHROPIC_API_KEY: "k", NODE_ENV: "production" });
  check(an.status === "ready" && an.config.minGapMs === 0, "anthropic ready, and allowed in production");

  // ---------------------------------------------------------------- throttle
  console.log("--- throttle");
  const starts: number[] = [];
  const slow: CompletionClient = { async complete() { starts.push(Date.now()); await new Promise((r) => setTimeout(r, 20)); return "x"; } };
  const t = throttled(slow, 150);
  await Promise.all([t.complete(prompt, new AbortController().signal), t.complete(prompt, new AbortController().signal)]);
  check(starts.length === 2 && starts[1] - starts[0] >= 130, `two calls start at least ~150 ms apart (${starts[1] - starts[0]} ms)`);

  // ---------------------------------------------------------------- adapters
  console.log("--- adapters (stubbed fetch)");
  {
    const stub = stubFetch(() => new Response(JSON.stringify({ choices: [{ message: { content: "hello nvidia" } }] }), { status: 200 }));
    const text = await nvidiaClient(nvidiaCfg).complete(prompt, new AbortController().signal);
    stub.restore();
    const call = stub.calls[0];
    const headers = call.init.headers as Record<string, string>;
    const body = JSON.parse(String(call.init.body));
    check(text === "hello nvidia", "nvidia: reply text returned");
    check(call.url === "https://integrate.api.nvidia.com/v1/chat/completions", "nvidia: correct URL");
    check(headers.Authorization === "Bearer test-key-123", "nvidia: bearer header");
    check(body.model === "test-model" && body.messages[0].role === "system" && body.messages[1].role === "user" && body.max_tokens === 500, "nvidia: body shape");
  }
  {
    const stub = stubFetch(() => new Response('{"error":"bad key test-key-123"}', { status: 401 }));
    let msg = "";
    try { await nvidiaClient(nvidiaCfg).complete(prompt, new AbortController().signal); } catch (e) { msg = (e as Error).message; }
    stub.restore();
    check(msg.includes("HTTP 401"), "nvidia: HTTP error reports the status");
    check(!msg.includes("test-key-123"), "nvidia: key echoed by the server is redacted");
  }
  {
    const stub = stubFetch(() => new Response(JSON.stringify({ choices: [{ message: { content: "" } }] }), { status: 200 }));
    let msg = "";
    try { await nvidiaClient(nvidiaCfg).complete(prompt, new AbortController().signal); } catch (e) { msg = (e as Error).message; }
    stub.restore();
    check(msg.includes("empty completion"), "nvidia: empty completion is an error");
  }
  {
    const stub = stubFetch(() => new Response(JSON.stringify({ content: [{ type: "text", text: "hello " }, { type: "text", text: "claude" }] }), { status: 200 }));
    const text = await anthropicClient(anthropicCfg).complete(prompt, new AbortController().signal);
    stub.restore();
    const call = stub.calls[0];
    const headers = call.init.headers as Record<string, string>;
    const body = JSON.parse(String(call.init.body));
    check(text === "hello claude", "anthropic: text blocks joined");
    check(call.url === "https://api.anthropic.com/v1/messages", "anthropic: correct URL");
    check(headers["x-api-key"] === "test-key-123" && headers["anthropic-version"] === "2023-06-01", "anthropic: key and version headers");
    check(typeof body.system === "string" && body.messages[0].role === "user" && body.max_tokens === 500, "anthropic: body shape");
  }

  // ---------------------------------------------------------------- generateNarrative
  console.log("--- generateNarrative (fake client)");
  const goodJson = JSON.stringify(good);
  {
    const f = scripted([goodJson]);
    const r = await generateNarrative(brief, { client: f.client });
    check(r.ok && r.attempts === 1, "good reply: accepted on the first attempt");
  }
  {
    const f = scripted([`<think>planning the tone {draft}</think>\nHere is the JSON you asked for:\n${goodJson}\nHope that helps!`]);
    const r = await generateNarrative(brief, { client: f.client });
    check(r.ok, "chatter and a <think> block around the JSON are tolerated");
  }
  {
    const bad = clone(good);
    bad.stops[0].whySelected[0] = "Supports the recovery your journey calls for";
    const f = scripted([JSON.stringify(bad), goodJson]);
    const r = await generateNarrative(brief, { client: f.client });
    check(r.ok && r.attempts === 2, "rejected first reply, repaired on the second attempt");
    check(f.prompts.length === 2 && f.prompts[1].user.includes("previous reply was rejected") && f.prompts[1].user.includes("stock wording"), "the repair prompt lists the reasons");
    check(!f.prompts[0].user.includes("<revision>"), "the first prompt has no revision block");
  }
  {
    const bad = clone(good);
    bad.stops[0].whySelected[0] = "Supports the recovery your journey calls for";
    const f = scripted([JSON.stringify(bad)]);
    const r = await generateNarrative(brief, { client: f.client });
    check(!r.ok && r.reason === "invalid_output" && r.attempts === 2 && r.issues.length > 0, "two rejected replies: invalid_output with the issues");
  }
  {
    const f = scripted(["I'm sorry, I cannot help with that."]);
    const r = await generateNarrative(brief, { client: f.client, maxAttempts: 1 });
    check(!r.ok && r.reason === "invalid_output" && r.attempts === 1, "maxAttempts 1: no retry");
  }
  {
    const f = scripted([new Error("HTTP 500")]);
    const r = await generateNarrative(brief, { client: f.client });
    check(!r.ok && r.reason === "provider_error" && r.attempts === 1 && f.prompts.length === 1, "provider error: no retry, reason provider_error");
  }
  {
    const hanging: CompletionClient = {
      complete: (_p, signal) =>
        new Promise((_, reject) => signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })))),
    };
    const r = await generateNarrative(brief, { client: hanging, timeoutMs: 60 });
    check(!r.ok && r.reason === "timeout", "no reply in time: reason timeout");
  }
  {
    const wrongOrder = clone(good);
    wrongOrder.stops.reverse();
    const f = scripted([JSON.stringify(wrongOrder)]);
    const r = await generateNarrative(brief, { client: f.client, maxAttempts: 1 });
    check(!r.ok && r.issues.some((i) => i.problem.includes("order")), "reordered lodges are rejected");
  }

  // ---------------------------------------------------------------- applyNarrative
  console.log("--- applyNarrative");
  const blueprint: any = {
    identityTitle: "The Reclaimer", identitySlug: "reclaimer", journeyTheme: "From exhaustion to calm.",
    journeyPhilosophy: "OLD PHILOSOPHY", compass, whyThisFits: "OLD WHY",
    architecture: stops.map((s) => ({ act: s.act, title: s.actTitle, purpose: "OLD ACT", lodgeId: s.lodgeId })),
    experienceCards: stops.map((s) => ({
      lodgeId: s.lodgeId, name: s.lodgeId, region: "Synthetic Region", journeyRole: "Recovery",
      tags: ["Peaceful"], emotionalDescription: "OLD CARD", whySelected: ["OLD BULLET"], tier: "strong",
    })),
    timeline: stops.map((s) => ({
      dayRange: s.dayRange, title: s.actTitle, region: "Synthetic Region", purpose: "OLD PURPOSE", lodgeId: s.lodgeId, highlights: ["OLD HIGHLIGHT"],
    })),
    summary: { journeyStyle: "Quiet Luxury Safari", duration: "6-8 Days", regions: ["Synthetic Region"], philosophy: "x" },
  };
  const before = JSON.stringify(blueprint);
  const applied = applyNarrative(blueprint, { ...good, travelerNote: "A plain, honest note for the traveler goes here." });

  check(!!applied, "applies when lodges match");
  if (applied) {
    const b = applied.blueprint;
    check(b.journeyPhilosophy === good.journeyPhilosophy && b.whyThisFits === good.whyThisFits, "philosophy and whyThisFits replaced");
    check(b.architecture[1].purpose === good.stops[1].actLine, "architecture purpose replaced");
    check(b.timeline[0].purpose === good.stops[0].timelinePurpose && b.timeline[0].highlights.length === 1 && b.timeline[0].highlights[0] === good.stops[0].timelineDetail, "timeline purpose and highlight replaced");
    check(b.experienceCards[1].emotionalDescription === good.stops[1].cardReason && b.experienceCards[1].whySelected.join("|") === good.stops[1].whySelected.join("|"), "card reason and bullets replaced");
    check(
      b.identityTitle === "The Reclaimer" && b.journeyTheme === blueprint.journeyTheme && b.timeline[0].dayRange === "Days 1-3" &&
        b.timeline[1].lodgeId === "lodge-beta" && b.experienceCards[0].tier === "strong" && b.experienceCards[0].tags[0] === "Peaceful" && b.architecture[0].act === "immersion",
      "lodges, order, days, tags, tiers and acts untouched"
    );
    check(applied.travelerNote === "A plain, honest note for the traveler goes here.", "travelerNote passed through");
  }
  check(JSON.stringify(blueprint) === before, "the input blueprint is not mutated");

  const swapped = clone(good);
  swapped.stops.reverse();
  check(applyNarrative(blueprint, swapped) === null, "different lodge order: null");
  const missing = clone(good);
  missing.stops = [missing.stops[0]];
  check(applyNarrative(blueprint, missing) === null, "missing lodge: null");

  console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});