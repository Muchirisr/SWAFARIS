// lib/narrative/buildBrief.ts
// Pure function: turns the traveler, the chosen route and the lodge facts into an
// id-tagged brief. No database, no network. Facts equal to "REQUIRES_VERIFICATION"
// or empty are never passed on (they are not facts).

import type { OnboardingAnswers, TravelerProfile } from "@/types/stm";
import type { JourneyCompass } from "@/types/journey";
import type { JourneyAct } from "@/types/jse";
import type {
  BriefFact, LodgeFacts, LodgeTravelerMatchFacts, NarrativeBrief, RouteContext, StopBrief,
} from "./types";

export interface BuildBriefInput {
  answers: OnboardingAnswers;
  profile: TravelerProfile;
  identityTitle: string;
  compass: JourneyCompass;
  theme: string;
  emotionalArc?: string | null;
  stops: Array<{ lodgeId: string; act: JourneyAct; actTitle: string; dayRange: string }>;
  lodgeFacts: Map<string, LodgeFacts>;
  /** SME strengths by lodgeId (already traveler-safe sentences). */
  strengths?: Map<string, string[]>;
  /** SME compatibility tier words by lodgeId ("exceptional" | "strong" | "supporting"). */
  tiers?: Map<string, string>;
  route?: RouteContext | null;
}

const MAX_FACT_CHARS = 260;

const usable = (s: string | null | undefined): s is string =>
  typeof s === "string" && s.trim().length > 0 && !/REQUIRES_VERIFICATION/i.test(s);

function clip(s: string, max = MAX_FACT_CHARS): string {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  if (stop > max * 0.5) return cut.slice(0, stop + 1).trim();
  const space = cut.lastIndexOf(" ");
  return (space > 0 ? cut.slice(0, space) : cut).trim() + "…";
}

function add(list: BriefFact[], id: string, text: string | null | undefined, max?: number) {
  if (!usable(text)) return;
  list.push({ id, text: clip(text, max) });
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** The traveler's free text is untrusted input: strip control characters and angle brackets, cap length. */
export function cleanFreeText(raw: string): string {
  return String(raw ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
}

function tierWords(tier: string | undefined): string | undefined {
  if (tier === "exceptional") return "an exceptional fit for this traveler";
  if (tier === "strong") return "a strong fit for this traveler";
  if (tier === "supporting") return "a supporting stop: it helps the journey more than it defines it";
  return undefined;
}

function legWording(tier: 1 | 2 | 3, provisional: boolean, from: string): string {
  const base = tier === 1 ? "a short drive" : tier === 2 ? "a half-day drive" : "a long drive";
  return `Getting here from ${from} is ${base}${provisional ? " (approximate: say 'roughly' and give no figure)" : ""}.`;
}

/** Picks what the LODGE itself says about travelers like this one: sub-archetype first, then primary, then secondary type. */
function selectMatches(lf: LodgeFacts, profile: TravelerProfile) {
  const sub = norm(String(profile.subArchetype ?? ""));
  const prim = norm(String(profile.archetypes.primary));
  const sec = norm(String(profile.archetypes.secondary));
  const ranked: Array<{ rank: number; m: LodgeTravelerMatchFacts }> = [];
  for (const m of lf.travelerMatches) {
    if (sub && norm(m.archetype) === sub) ranked.push({ rank: 0, m });
    else if (norm(m.category) === prim) ranked.push({ rank: 1, m });
    else if (norm(m.category) === sec) ranked.push({ rank: 2, m });
  }
  ranked.sort((a, b) => a.rank - b.rank);
  const isPoor = (m: LodgeTravelerMatchFacts) => /poor|not/i.test(m.fitType);
  const fits = ranked.filter((r) => !isPoor(r.m)).slice(0, 2);
  const caveats = ranked.filter((r) => isPoor(r.m) && r.rank <= 1).slice(0, 1);
  return { fits, caveats };
}

export function buildNarrativeBrief(input: BuildBriefInput): NarrativeBrief {
  const { answers: a, profile, identityTitle, compass, route } = input;

  // ---- traveler facts (their own choices, as labels; no numbers)
  const t: BriefFact[] = [];
  add(t, "T.identity", `The journey identity given to this traveler is "${identityTitle}".`);
  add(t, "T.type", `Primary traveler type: ${profile.archetypes.primary}. Secondary: ${profile.archetypes.secondary}. Finer type: ${profile.subArchetype}.`);
  add(t, "T.intention", `Why they are travelling: ${a.travelIntention}.`);
  add(t, "T.transformation", `What they hope to feel or change: ${a.transformationGoal}.`);
  add(t, "T.state", `How they arrive: ${a.recoveryState}.`);
  add(t, "T.energy", `The energy they want from the trip: ${a.desiredEnergyLevel}.`);
  add(t, "T.nature", `The relationship with nature they chose: ${a.natureConnection}.`);
  add(t, "T.authenticity", `Their appetite for authenticity: ${a.authenticityAppetite}.`);
  add(t, "T.comfort", `Their comfort philosophy: ${profile.comfortPhilosophy}.`);
  add(t, "T.pace", `The pace they want: ${compass.journeyPace}.`);
  add(t, "T.social", `The social setting they want: ${compass.socialEnergy}.`);
  add(t, "T.adventure", `Their appetite for adventure: ${compass.adventure}.`);
  add(t, "T.restoration", `How much restoration they need: ${compass.restoration}.`);
  add(t, "T.duration", `Trip length: ${profile.tripDuration}.`);
  const free = cleanFreeText(profile.hiddenIntent);
  if (free) t.push({ id: "T.words", text: free });

  // ---- route facts
  const r: BriefFact[] = [];
  add(r, "R.theme", `Journey theme: ${input.theme}`);
  if (input.emotionalArc) add(r, "R.arc", `Emotional arc of the journey: ${input.emotionalArc}`);
  if (route?.gatewayNight) {
    add(r, "R.gateway", "The first stop is a fixed one-night gateway stay in Nairobi, so arrival is gentle before the journey heads out.");
  }
  if (route?.budgetRuleRelaxed) {
    add(r, "R.budget", "Some stops sit outside the budget range the traveler gave, because no journey inside it was possible. Tell them honestly in travelerNote, without mentioning prices.");
  }
  if (route?.fatigueNote) add(r, "R.fatigue", `Pacing note for the traveler: ${route.fatigueNote}`);
  if (route) {
    const h = route.totalRoadHoursWithArrival;
    const load = h <= 6 ? "light" : h <= 10 ? "moderate" : "substantial";
    add(r, "R.driving", `Overall time on the road is ${load}.`);
  }
  const noteRequired = Boolean(route?.budgetRuleRelaxed || route?.fatigueNote);

  // ---- stop facts
  const stops: StopBrief[] = input.stops.map((s, i) => {
    const key = `S${i + 1}`;
    const lf = input.lodgeFacts.get(s.lodgeId);
    if (!lf) throw new Error(`Narrative brief: no lodge facts loaded for "${s.lodgeId}".`);
    const f: BriefFact[] = [];

    add(f, `${key}.slot`, `In this journey this stop is the "${s.actTitle}" chapter (${s.dayRange}).`);
    add(f, `${key}.role`, `The lodge's own natural role in a journey: ${lf.journeyRole}.`);
    add(f, `${key}.place`, `${lf.name} is in ${lf.region}. Setting: ${lf.ecosystem}.`);
    if (lf.emotionalTone.length) add(f, `${key}.tone`, `Emotional tone: ${lf.emotionalTone.join(", ")}.`);
    add(f, `${key}.comfort`, `Comfort style: ${lf.comfortPhilosophyDetailed ?? lf.comfortPhilosophy.join(", ")}.`);
    if (lf.experiencePace || lf.socialDynamic) {
      add(f, `${key}.pace`, `Pace of life there: ${lf.experiencePace ?? "unspecified"}. Social atmosphere: ${lf.socialDynamic ?? "unspecified"}.`);
    }
    add(f, `${key}.character`, lf.character);
    add(f, `${key}.feel`, lf.feel);
    add(f, `${key}.memory`, lf.memory ? `A moment guests tend to remember: ${lf.memory}` : undefined);
    const sense = [...lf.sensory.visual.slice(0, 2), ...lf.sensory.auditory.slice(0, 2)].filter(usable);
    if (sense.length) add(f, `${key}.sense`, `What you notice there: ${sense.join("; ")}.`);
    add(f, `${key}.gem`, lf.hiddenGems[0]);
    lf.positiveSignals.filter(usable).slice(0, 2).forEach((p, k) => add(f, `${key}.pos${k + 1}`, p));
    add(f, `${key}.expect`, lf.expectation ? `What to expect honestly: ${lf.expectation}` : undefined);
    add(f, `${key}.before`, lf.whatComesBefore ? `What suits the time before this stop: ${lf.whatComesBefore}` : undefined);
    add(f, `${key}.after`, lf.whatComesAfter ? `What suits the time after this stop: ${lf.whatComesAfter}` : undefined);
    add(f, `${key}.transition`, lf.transition ? `Why this stop helps the journey emotionally: ${lf.transition}` : undefined);
    add(f, `${key}.limit`, lf.mainLimitation ? `Its main limitation: ${lf.mainLimitation}` : undefined);
    add(f, `${key}.positioning`, lf.positioning);

    const { fits, caveats } = selectMatches(lf, profile);
    fits.forEach(({ m }, k) => {
      const watch = m.mismatch.find(usable);
      add(f, `${key}.fit${k + 1}`,
        `The lodge's own assessment for a traveler like this (${m.archetype}, ${m.category}): ${m.reasoning}${watch ? ` Watch-out: ${watch}` : ""}`);
    });
    caveats.forEach(({ m }, k) => {
      add(f, `${key}.caveat${k + 1}`, `Honest caveat for a traveler like this (${m.archetype}): ${m.reasoning}`);
    });

    (input.strengths?.get(s.lodgeId) ?? []).slice(0, 3).forEach((txt, k) => {
      add(f, `${key}.signal${k + 1}`, `Matching signal noted (rephrase, do not copy): ${txt}`);
    });
    add(f, `${key}.fitlevel`, tierWords(input.tiers?.get(s.lodgeId)) ? `Overall, this lodge is ${tierWords(input.tiers?.get(s.lodgeId))}.` : undefined);

    // how the traveler gets here (wording only, never hours)
    if (i === 0 && route?.gatewayNight) {
      add(f, `${key}.gateway`, "This is the one-night Nairobi gateway stay that eases arrival before the journey heads out.");
    } else if (i === 0 && route?.arrivalLeg) {
      add(f, `${key}.leg`, legWording(route.arrivalLeg.tier, route.arrivalLeg.provisional, "Nairobi"));
    } else if (i > 0 && route) {
      const prev = input.lodgeFacts.get(input.stops[i - 1].lodgeId);
      const leg = route.legs.find((l) => l.toLodgeId === s.lodgeId);
      if (leg && prev) add(f, `${key}.leg`, legWording(leg.tier, leg.provisional, prev.name));
    }

    return { key, lodgeId: s.lodgeId, name: lf.name, region: lf.region, act: s.act, actTitle: s.actTitle, dayRange: s.dayRange, facts: f };
  });

  return {
    traveler: { identityTitle, facts: t },
    route: {
      theme: input.theme,
      emotionalArc: input.emotionalArc ?? null,
      stopCount: stops.length,
      noteRequired,
      mustMentionGatewayNight: Boolean(route?.gatewayNight),
      facts: r,
    },
    stops,
  };
}

/**
 * Adapter from the JSE's ranked route to RouteContext. The ONLY place that knows the
 * shape of rankJourneyRoutes() output. Reads defensively: if a field is missing it
 * falls back to "nothing special" rather than throwing.
 */
export function toRouteContext(route: unknown): RouteContext | null {
  if (!route || typeof route !== "object") return null;
  const r = route as Record<string, unknown>;
  const tier = (v: unknown): 1 | 2 | 3 => (v === 1 || v === 2 || v === 3 ? v : 2);
  const legs = (Array.isArray(r.legs) ? r.legs : []).map((l) => {
    const x = (l ?? {}) as Record<string, unknown>;
    return { fromLodgeId: String(x.fromLodgeId), toLodgeId: String(x.toLodgeId), tier: tier(x.tier), provisional: Boolean(x.provisional) };
  });
  const arr = r.arrivalLeg && typeof r.arrivalLeg === "object" ? (r.arrivalLeg as Record<string, unknown>) : null;
  return {
    gatewayNight: Boolean(r.gatewayNight),
    fatigueNote: typeof r.fatigueNote === "string" ? r.fatigueNote : r.fatigueNote ? "This journey has more stops than we would usually recommend for its length." : null,
    budgetRuleRelaxed: Boolean(r.budgetRuleRelaxed),
    usesProvisionalLegs: Boolean(r.usesProvisionalLegs),
    totalRoadHoursWithArrival: typeof r.totalRoadHoursWithArrival === "number" ? r.totalRoadHoursWithArrival : 0,
    legs,
    arrivalLeg: arr ? { tier: tier(arr.tier), provisional: Boolean(arr.provisional) } : null,
  };
}