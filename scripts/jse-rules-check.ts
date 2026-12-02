// scripts/jse-rules-check.ts
// Regression check for the JSE rules, on REAL data: every shared persona, every allowed stop count,
// the top 5 routes each (so re-do routes are covered too). Exits with code 1 if any route breaks a rule
// that was not explicitly eased (the route carries a *Relaxed flag when the engine had to ease a rule).
//   npx tsx scripts/jse-rules-check.ts
// Run it after any change to lib/jse/*, lib/sme/*, the lodge data, or the importer. Read-only.
//
// Rules checked (constants come from the engine itself, so this cannot drift):
//   - no unplaced or duplicate lodges; the requested number of stops; day ranges cover the whole trip, in order
//   - Nairobi lodges only as the first stop, as a fixed gateway stay
//   - each zone once (or only consecutively when that rule was eased); a zone never revisited after leaving it
//   - at most MAX_LODGES_PER_REGION lodges per destination region; a region never revisited after leaving it
//   - long-leg (tier 3) cap, counting the arrival leg: 1, or 2 on trips of 10+ days
//   - no leg longer than MAX_LEG_HOURS (arrival included)
//   - no doubling back (A -> B -> C where C is nearer to A than B and the detour exceeds DETOUR_SLACK_HOURS)
//   - budget band: 1 tier above to 2 tiers below the traveler's budget
//   - the re-do routes returned in one list have distinct zone signatures

import { onboardingAnswersSchema } from "@/lib/validation/onboardingAnswers";
import { scoreProfile } from "@/lib/stm/scoreProfile";
import { getAllLodges } from "@/lib/edf/lodgeQueries";
import { scoreLodges } from "@/lib/sme/scoreLodges";
import { prisma } from "@/lib/db/client";
import {
  rankJourneyRoutes, getStopRange, doublesBack, MAX_LEG_HOURS, MAX_LODGES_PER_REGION,
  MAX_TIERS_ABOVE_BUDGET, MAX_TIERS_BELOW_BUDGET, GATEWAY_STAY_DAYS, type RankedRoute,
} from "@/lib/jse/sequenceJourney";
import { ARRIVAL_ZONE, arrivalLegHours, legHours, regionOfZone, zoneOf } from "@/lib/jse/regionTravel";
import { budgetTierIndex } from "@/lib/ontology/vocabulary";
import { PERSONAS, assertScoredValues } from "./jse-personas";

/** Retries a DB call a few times: Supabase sometimes drops idle connections (Prisma P1017). */
async function withRetry<T>(fn: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try { return await fn(); }
    catch (e) {
      if (i >= tries) throw e;
      console.log(`DB call failed (attempt ${i}/${tries}), retrying...`);
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
}

interface Ctx {
  stops: number;
  totalDays: number;
  budgetIdx: number;
  tierOfLodge: (id: string) => string;
}

function checkRoute(r: RankedRoute, ctx: Ctx): string[] {
  const v: string[] = [];
  const entries = r.sequence.entries;
  const ids = entries.map((e) => e.lodgeId);
  const zones = ids.map((id) => zoneOf(id));

  if (zones.some((z) => z === null)) { v.push("route contains an unplaced lodge"); return v; }
  const zs = zones as number[];

  if (new Set(ids).size !== ids.length) v.push("duplicate lodge in route");
  if (ids.length !== ctx.stops) v.push(`expected ${ctx.stops} stops, got ${ids.length}`);

  // days: contiguous, ordered, covering the whole trip
  let next = 1;
  for (const e of entries) {
    const single = e.dayRange.match(/^Day (\d+)$/);
    const range = e.dayRange.match(/^Days (\d+)-(\d+)$/);
    const start = single ? +single[1] : range ? +range[1] : NaN;
    const end = single ? +single[1] : range ? +range[2] : NaN;
    if (!Number.isFinite(start) || start !== next || end < start) v.push(`bad day range "${e.dayRange}" (expected to start at day ${next})`);
    next = (Number.isFinite(end) ? end : next) + 1;
  }
  if (next - 1 !== ctx.totalDays) v.push(`days cover ${next - 1} of ${ctx.totalDays}`);

  // Nairobi gateway
  zs.forEach((z, i) => { if (z === ARRIVAL_ZONE && i > 0) v.push(`Nairobi lodge at stop ${i + 1}`); });
  if (zs[0] === ARRIVAL_ZONE) {
    const first = entries[0].dayRange;
    const days = first.match(/^Day (\d+)$/) ? 1 : (() => { const m = first.match(/^Days (\d+)-(\d+)$/); return m ? +m[2] - +m[1] + 1 : -1; })();
    if (days !== GATEWAY_STAY_DAYS) v.push(`Nairobi gateway stay is ${days} day(s), expected ${GATEWAY_STAY_DAYS}`);
  }

  // zones: never revisited after leaving; once each unless eased
  zs.forEach((z, i) => { if (i > 0 && zs.slice(0, i).includes(z) && zs[i - 1] !== z) v.push(`zone ${z} revisited after leaving it`); });
  if (!r.zoneRuleRelaxed && new Set(zs).size !== zs.length) v.push("a zone repeats but the zone rule was not eased");

  // regions
  if (!r.regionRuleRelaxed) {
    const regions = zs.map((z) => regionOfZone(z as Parameters<typeof regionOfZone>[0]));
    const counts = new Map<string, number>();
    regions.forEach((g) => counts.set(g, (counts.get(g) ?? 0) + 1));
    for (const [g, n] of counts) if (n > MAX_LODGES_PER_REGION) v.push(`${n} lodges in region ${g} (max ${MAX_LODGES_PER_REGION})`);
    regions.forEach((g, i) => { if (i > 0 && regions.slice(0, i).includes(g) && regions[i - 1] !== g) v.push(`region ${g} revisited after leaving it`); });
  }

  // long legs, counting the arrival leg
  const tier3 = (r.arrivalLeg.tier === 3 ? 1 : 0) + r.legs.filter((l) => l.tier === 3).length;
  const cap = ctx.totalDays >= 10 ? 2 : 1;
  if (!r.longLegCapRelaxed && tier3 > cap) v.push(`${tier3} long legs (cap ${cap})`);

  // ceiling
  if (r.arrivalLeg.hours > MAX_LEG_HOURS) v.push(`arrival leg ${r.arrivalLeg.hours}h exceeds ${MAX_LEG_HOURS}h`);
  r.legs.forEach((l, i) => { if (l.hours > MAX_LEG_HOURS) v.push(`leg ${i + 1} is ${l.hours}h (max ${MAX_LEG_HOURS}h)`); });

  // doubling back
  if (!r.backtrackRuleRelaxed) {
    for (let i = 1; i < ids.length; i++) {
      let ab: number, ac: number;
      if (i === 1) { ab = arrivalLegHours(ids[0])!.hours; ac = arrivalLegHours(ids[1])!.hours; }
      else { ab = legHours(ids[i - 2], ids[i - 1])!.hours; ac = legHours(ids[i - 2], ids[i])!.hours; }
      const bc = legHours(ids[i - 1], ids[i])!.hours;
      if (doublesBack(ab, bc, ac)) v.push(`doubles back at stop ${i + 1} (${ids[i - 1]} then ${ids[i]})`);
    }
  }

  // budget band
  if (!r.budgetRuleRelaxed && ctx.budgetIdx >= 0) {
    for (const id of ids) {
      const idx = budgetTierIndex(ctx.tierOfLodge(id));
      if (idx < 0) v.push(`${id} has unknown budget tier "${ctx.tierOfLodge(id)}"`);
      else if (idx - ctx.budgetIdx > MAX_TIERS_ABOVE_BUDGET) v.push(`${id} (${ctx.tierOfLodge(id)}) is more than ${MAX_TIERS_ABOVE_BUDGET} tier above the budget`);
      else if (ctx.budgetIdx - idx > MAX_TIERS_BELOW_BUDGET) v.push(`${id} (${ctx.tierOfLodge(id)}) is more than ${MAX_TIERS_BELOW_BUDGET} tiers below the budget`);
    }
  }
  return v;
}

async function main() {
  const lodges = await withRetry(() => getAllLodges());
  const tierById = new Map(lodges.map((l) => [l.id, String(l.budgetTier)]));

  let routesChecked = 0;
  let noRoute = 0;
  const violations: string[] = [];
  const eased = { cap: 0, zone: 0, region: 0, backtrack: 0, budget: 0 };

  for (const [name, answers] of Object.entries(PERSONAS)) {
    const problems = assertScoredValues(answers);
    const parsed = onboardingAnswersSchema.safeParse(answers);
    if (problems.length || !parsed.success) { violations.push(`${name}: invalid persona`); continue; }
    const profile = scoreProfile(parsed.data);
    const scores = scoreLodges(profile, lodges);
    const range = getStopRange(profile);
    const budgetIdx = budgetTierIndex(String(profile.budgetTier));

    const lines: string[] = [];
    for (let stops = range.min; stops <= range.max; stops++) {
      const routes = rankJourneyRoutes(profile, scores, lodges, { stops, maxRoutes: 5 });
      if (routes.length === 0) { noRoute++; lines.push(`stops ${stops}: NO ROUTE`); continue; }

      const sigs = routes.map((r) => r.signature);
      if (new Set(sigs).size !== sigs.length) violations.push(`${name} / ${stops} stops: duplicate signatures in the returned routes`);

      let bad = 0;
      for (const r of routes) {
        routesChecked++;
        if (r.longLegCapRelaxed) eased.cap++;
        if (r.zoneRuleRelaxed) eased.zone++;
        if (r.regionRuleRelaxed) eased.region++;
        if (r.backtrackRuleRelaxed) eased.backtrack++;
        if (r.budgetRuleRelaxed) eased.budget++;
        const v = checkRoute(r, { stops, totalDays: range.totalDays, budgetIdx, tierOfLodge: (id) => tierById.get(id) ?? "?" });
        if (v.length) {
          bad++;
          v.forEach((m) => violations.push(`${name} / ${stops} stops / ${r.signature}: ${m}`));
        }
      }
      lines.push(`stops ${stops}: ${routes.length} route(s) ${bad ? `FAIL (${bad})` : "ok"}`);
    }
    console.log(`${name.padEnd(42)} budget ${String(profile.budgetTier).padEnd(13)} ${lines.join("  |  ")}`);
  }

  console.log(`\n${routesChecked} routes checked; ${noRoute} persona/stop-count combination(s) returned no route.`);
  console.log(`Rules eased (routes): long-leg cap ${eased.cap}, zone rule ${eased.zone}, region cap ${eased.region}, doubling-back ${eased.backtrack}, budget band ${eased.budget}`);
  if (violations.length) {
    console.log(`\nVIOLATIONS (${violations.length}):`);
    violations.slice(0, 60).forEach((m) => console.log("  " + m));
    if (violations.length > 60) console.log(`  ... and ${violations.length - 60} more`);
    console.log("\nRESULT: FAIL");
    process.exitCode = 1;
  } else {
    console.log("\nRESULT: PASS, every rule holds on every route");
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());