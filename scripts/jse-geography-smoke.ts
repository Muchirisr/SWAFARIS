// scripts/jse-geography-smoke.ts
// Offline smoke test for the geography-aware JSE using SYNTHETIC scores/roles
// (deterministic). It checks mechanics, not recommendation quality; compare-jse.ts
// does that against the real pipeline.
// Every synthetic lodge and traveler uses budgetTier "Mid-range" so the budget band keeps all lodges
// eligible (and the engine's unknown-tier warning stays quiet).
//   npx tsx scripts/jse-geography-smoke.ts
import { LODGE_PLACEMENT, legHours, ZONES, zoneLeg, type ZoneId } from "@/lib/jse/regionTravel";
import { rankJourneyRoutes, getStopRange, sequenceJourney, MAX_LEG_HOURS } from "@/lib/jse/sequenceJourney";
import { sequenceJourneyLegacy } from "./legacy/sequenceJourneyLegacy";

const ROLES = ["Opening Immersion","Adventure Peak","Safari Climax","Mid-Journey Transition","Reflection","Recovery","Grand Finale"] as const;
const BUDGET = "Mid-range";
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const ids = Object.keys(LODGE_PLACEMENT);
const lodges: any[] = ids.map((id) => ({ id, name: id, region: "x", budgetTier: BUDGET, experienceDNA: { journeyRole: ROLES[hash(id) % 7] } }));
const scores: any[] = ids.map((id) => ({ lodgeId: id, score: 40 + (hash(id + "s") % 56), tier: "strong", strengths: [] }));

const durations = ["3-5 Days", "6-8 Days", "9-12 Days", "13+ Days"] as const;
const paces = { normal: 50, slow: 20 };
let failures = 0;
const check = (ok: boolean, msg: string) => { if (!ok) { failures++; console.log("FAIL:", msg); } };

// Informational: how many zone pairs the leg ceiling blocks (0 = it never limits a journey).
const zids = Object.keys(ZONES).map(Number) as ZoneId[];
const totalPairs = (zids.length * (zids.length - 1)) / 2;
let blocked = 0;
for (const a of zids) for (const b of zids) if (a < b && zoneLeg(a, b).planning > MAX_LEG_HOURS) blocked++;
console.log(`MAX_LEG_HOURS = ${MAX_LEG_HOURS}: blocks ${blocked} of ${totalPairs} zone pairs`);

/** True when no zone reappears after a different zone (repeats only in consecutive stops). */
const isGrouped = (zs: string[]) => zs.every((z, i) => i === 0 || z === zs[i - 1] || !zs.slice(0, i).includes(z));

const roadHours = (entries: { lodgeId: string }[]) =>
  entries.slice(1).reduce((s, e, i) => s + (legHours(entries[i].lodgeId, e.lodgeId)?.hours ?? 0), 0);

for (const d of durations) for (const [paceName, pace] of Object.entries(paces)) {
  const profile: any = { tripDuration: d, budgetTier: BUDGET, dimensions: { journeyPace: pace, recoveryNeed: 50, travelIntention: 50 } };
  const r = getStopRange(profile);
  const oldSeq = sequenceJourneyLegacy(profile, scores, lodges);
  console.log(`\n${d} / ${paceName}: stops ${r.min}-${r.max}, recommended ${r.recommended}, minStay ${r.minStayDays}`);
  console.log(`  OLD ${oldSeq.entries.map((e) => e.dayRange).join(" | ")}  road ${roadHours(oldSeq.entries).toFixed(1)}h`);
  for (let stops = r.min; stops <= r.max; stops++) {
    const routes = rankJourneyRoutes(profile, scores, lodges, { stops, maxRoutes: 3 });
    check(routes.length > 0, `${d}/${paceName}/${stops}: no route`);
    const sigs = new Set(routes.map((x) => x.signature));
    check(sigs.size === routes.length, "duplicate signatures in ranked list");
    const top = routes[0];
    if (!top) continue;
    const ranges = top.sequence.entries.map((e) => e.dayRange);
    const lens = ranges.map((x) => { const m = x.match(/(\d+)-(\d+)/); return m ? +m[2] - +m[1] + 1 : 1; });
    check(lens.reduce((a, b) => a + b, 0) === r.totalDays, `days don't sum to ${r.totalDays}: ${ranges}`);
    check(ranges.every((x) => { const m = x.match(/(\d+)-(\d+)/); return !m || +m[2] > +m[1]; }), `bad range ${ranges}`);
    check(new Set(top.sequence.entries.map((e) => e.lodgeId)).size === stops, "repeated lodge");
    check(top.sequence.entries.every((e) => LODGE_PLACEMENT[e.lodgeId].zone !== "UNPLACED"), "UNPLACED lodge routed");
    for (const rt of routes) {
      const zs = rt.signature.split(">");
      check(rt.zoneRuleRelaxed || new Set(zs).size === zs.length, `zone repeated without relaxation: ${rt.signature}`);
      check(isGrouped(zs), `zone revisited after leaving it: ${rt.signature}`);
      check(rt.legs.every((l) => l.hours <= MAX_LEG_HOURS), `leg above MAX_LEG_HOURS in ${rt.signature}`);
    }
    console.log(`  NEW ${stops} stops: ${ranges.join(" | ")}  zones ${top.signature}  road ${top.totalRoadHours}h` +
      `${top.fatigueNote ? "  [fatigue note]" : ""}${top.usesProvisionalLegs ? "  [provisional legs]" : ""}` +
      `${top.longLegCapRelaxed ? "  [long-leg cap relaxed]" : ""}${top.zoneRuleRelaxed ? "  [zone rule relaxed]" : ""}`);
  }
  // re-do: excluding shown signatures must yield a different zone sequence, deterministically
  const first = rankJourneyRoutes(profile, scores, lodges, { maxRoutes: 1 })[0];
  const redo = rankJourneyRoutes(profile, scores, lodges, { excludeSignatures: [first.signature], maxRoutes: 1 })[0];
  check(!!redo && redo.signature !== first.signature, "re-do returned same zone sequence");
  const again = rankJourneyRoutes(profile, scores, lodges, { excludeSignatures: [first.signature], maxRoutes: 1 })[0];
  check(redo?.signature === again?.signature, "re-do not deterministic");
  check(sequenceJourney(profile, scores, lodges).entries.length === r.recommended, "default stop count != recommended");
}

// Rule-lifting: with only ONE zone's lodges eligible, a multi-stop route can only exist by lifting the zone rule.
const mara = scores.filter((s) => LODGE_PLACEMENT[s.lodgeId].zone === 8);
const onlyMara = rankJourneyRoutes({ tripDuration: "6-8 Days", budgetTier: BUDGET, dimensions: { journeyPace: 50, recoveryNeed: 50, travelIntention: 50 } } as any, mara, lodges, { stops: 3 });
check(onlyMara.length > 0 && onlyMara[0].zoneRuleRelaxed, "zone rule should be lifted (and flagged) when no other route exists");

// Scatter test: only Naivasha (zone 2) and Nakuru (zone 3) lodges eligible, 4-5 stops. The repeat is unavoidable;
// it must be grouped (never 2>3>2>3).
const twoZones = scores.filter((s) => [2, 3].includes(LODGE_PLACEMENT[s.lodgeId].zone as number));
for (const stops of [4, 5]) {
  const prof: any = { tripDuration: "13+ Days", budgetTier: BUDGET, dimensions: { journeyPace: 50, recoveryNeed: 50, travelIntention: 50 } };
  const rts = rankJourneyRoutes(prof, twoZones, lodges, { stops, maxRoutes: 5 });
  check(rts.length > 0, `two-zone ${stops} stops: no route`);
  for (const rt of rts) { check(isGrouped(rt.signature.split(">")), `scattered: ${rt.signature}`); check(rt.zoneRuleRelaxed, "should be flagged as eased"); }
  console.log(`two-zone ${stops} stops ->`, rts.map((r) => r.signature).join("  "));
}
// Property test: many random score sets over random zone subsets; every returned route must be grouped.
let routesChecked = 0;
for (let seed = 1; seed <= 40; seed++) {
  const zonesPick = new Set(ids.map((i) => LODGE_PLACEMENT[i].zone).filter((z) => z !== "UNPLACED" && hash(String(z) + seed) % 3 === 0));
  const sc = scores.filter((s) => zonesPick.has(LODGE_PLACEMENT[s.lodgeId].zone)).map((s) => ({ ...s, score: 30 + (hash(s.lodgeId + seed) % 66) }));
  for (const stops of [3, 4, 5]) {
    const prof: any = { tripDuration: "13+ Days", budgetTier: BUDGET, dimensions: { journeyPace: 50, recoveryNeed: seed % 2 ? 80 : 20, travelIntention: 50 } };
    for (const rt of rankJourneyRoutes(prof, sc, lodges, { stops, maxRoutes: 5 })) { routesChecked++; check(isGrouped(rt.signature.split(">")), `property: scattered ${rt.signature} (seed ${seed})`); }
  }
}
console.log(`property test: ${routesChecked} routes checked for grouping`);

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);