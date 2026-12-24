// scripts/budget-bands-check.ts
// No database. Checks config/budgetTiers.ts and lib/pricing/ratePlan.ts:
//   1) the five bands are complete, in order and without gaps, and use the names in lib/ontology/vocabulary.ts,
//   2) the onboarding budget cards say exactly what the config says (they cannot drift apart),
//   3) a rate becomes the right level at every boundary, and the seasonal spread is measured,
//   4) the rate sheet is read strictly, matched to lodges, and the SQL contains only what you approved.
//   npx tsx scripts/budget-bands-check.ts
import { ONBOARDING_SCREENS } from "@/data/onboardingScreens";
import {
  BUDGET_BANDS, STALE_AFTER_DAYS, assessRange, perPersonRate, priceIsShowable, rateIsStale, tierForPerPersonRate,
} from "@/config/budgetTiers";
import { BUDGET_TIERS } from "@/lib/ontology/vocabulary";
import { buildPlan, buildSql, nameKey, parseCsv, parseRateRows, poolCounts } from "@/lib/pricing/ratePlan";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? `  (${detail})` : ""}`);
}
const throws = (fn: () => unknown) => { try { fn(); return false; } catch { return true; } };

console.log("--- the five bands");
check("five bands, named exactly as in the vocabulary, in order", BUDGET_BANDS.map((b) => b.tier).join("|") === BUDGET_TIERS.join("|"));
check("the first band starts at 0 and the last has no ceiling", BUDGET_BANDS[0].minUsd === 0 && BUDGET_BANDS[BUDGET_BANDS.length - 1].maxUsd === null);
check("no gaps or overlaps (each band ends where the next begins)", BUDGET_BANDS.every((b, i) => i === BUDGET_BANDS.length - 1 || b.maxUsd === BUDGET_BANDS[i + 1].minUsd));

console.log("--- the onboarding cards say what the config says");
const cards = ONBOARDING_SCREENS.flatMap((s) => s.groups.flatMap((g) => g.options.filter((o) => "budgetTier" in o.sets)));
check("five budget cards", cards.length === 5, `found ${cards.length}`);
check("labels are word for word the config labels", cards.map((c) => c.label).join("|") === BUDGET_BANDS.map((b) => b.label).join("|"),
  `cards: ${cards.map((c) => c.label).join(" | ")}`);
check("each card sets the matching level", cards.every((c, i) => c.sets.budgetTier === BUDGET_BANDS[i].tier));

console.log("--- a per-person rate becomes the right level");
const expect: [number, string][] = [
  [0, "Value"], [149.99, "Value"], [150, "Mid-range"], [299.99, "Mid-range"], [300, "Premium"],
  [499.99, "Premium"], [500, "Luxury"], [799.99, "Luxury"], [800, "Ultra Luxury"], [5000, "Ultra Luxury"],
];
for (const [usd, tier] of expect) check(`$${usd} is ${tier}`, tierForPerPersonRate(usd) === tier, `got ${tierForPerPersonRate(usd)}`);
check("a negative or non-number rate is refused", throws(() => tierForPerPersonRate(-1)) && throws(() => tierForPerPersonRate(NaN)));

console.log("--- published rate to per person");
check("per person sharing is used as it is", perPersonRate(385, "per_person_sharing") === 385);
check("a room for two is halved", perPersonRate(800, "per_room_for_two") === 400);
check("a whole house has no per-person figure", perPersonRate(180, "exclusive_use") === null);

console.log("--- level and seasonal spread");
const cliff = assessRange(perPersonRate(800, "per_room_for_two")!, perPersonRate(1400, "per_room_for_two")!);
check("The Cliff (room $800-1400, so $400-700 per person) is filed Luxury and spans Premium to Luxury",
  cliff.tier === "Luxury" && cliff.lowTier === "Premium" && cliff.highTier === "Luxury" && cliff.levelsSpanned === 2 && cliff.spans);
const intrepids = assessRange(350, 1020);
check("Mara Intrepids $350-1020 is filed Luxury and spans three levels (Premium to Ultra Luxury)", intrepids.tier === "Luxury" && intrepids.levelsSpanned === 3 && intrepids.lowTier === "Premium" && intrepids.highTier === "Ultra Luxury",
  `tier ${intrepids.tier}, spans ${intrepids.levelsSpanned}`);
check("Sirai House $3000-3200 sits in one level", !assessRange(3000, 3200).spans && assessRange(3000, 3200).tier === "Ultra Luxury");
check("a low above a high is refused", throws(() => assessRange(500, 400)));

console.log("--- showing and staleness");
check("only a verified price may be shown", priceIsShowable("verified") && !priceIsShowable("provisional") && !priceIsShowable("unverified") && !priceIsShowable(null));
const today = new Date("2026-12-24");
check("a rate checked today is fresh", !rateIsStale(new Date("2026-12-24"), 2026, today));
check(`a rate checked more than ${STALE_AFTER_DAYS} days ago is stale`, rateIsStale(new Date("2025-12-01"), 2026, today));
check("a rate sheet from two years back is stale even if checked today", rateIsStale(new Date("2026-12-24"), 2024, today));

console.log("--- the rate sheet is read strictly");
const HEADER = "lodge,price_basis,rate_low,rate_high,board_basis,fees_note,source_url,rate_year,status,approved_rates,approved_tier";
const sheet = [
  HEADER,
  'The Cliff,per_room_for_two,800,1400,Full board,"Park fees, transfers",https://example.com/cliff,2026,verified,yes,yes',
  "Borana Lodge,per_person_sharing,1040,1333,Fully inclusive,,https://example.com/borana,2027,verified,yes,",
  "Soroi Larsens Camp,per_person_sharing,535,750,Full board,,https://example.com/soroi,2026,provisional,yes,yes",
  "Laragai House,exclusive_use,,,Full board,,https://example.com/laragai,2026,provisional,yes,yes",
  "Maiyan \u2013 Villa Napaiyan,per_person_sharing,250,450,B&B,,,2026,verified,,",
  "Ghost Lodge,per_person_sharing,100,200,,,,2026,verified,yes,",
  "Bad Basis,per_whatever,100,200,,,,2026,verified,,",
  "Bad Order,per_person_sharing,500,400,,,,2026,verified,,",
  "Missing Rate,per_person_sharing,,,,,,2026,verified,,",
].join("\r\n");
const parsed = parseRateRows("\uFEFF" + sheet);
check("quoted commas survive, a BOM and CRLF are tolerated", parsed.rows[0]?.feesNote === "Park fees, transfers" && parsed.rows[0]?.lodge === "The Cliff");
check("three bad rows are reported and skipped, not guessed", parsed.problems.length === 3 && parsed.rows.length === 6, parsed.problems.join(" | "));
check("a sheet with a missing column is refused whole", parseRateRows("lodge,price_basis\nA,per_person_sharing").problems.length === 1);
check("parseCsv handles a doubled quote", parseCsv('a,"b ""c"" d"\n')[0][1] === 'b "c" d');

console.log("--- matching to the database");
const lodges = [
  { id: "the-cliff", name: "The Cliff", budgetTier: "Luxury" },
  { id: "borana", name: "Borana Lodge", budgetTier: "Luxury" },
  { id: "soroi", name: "Soroi Larsens Camp", budgetTier: "Premium" },
  { id: "laragai", name: "Laragai House", budgetTier: "Ultra Luxury" },
  { id: "maiyan", name: "Maiyan - Villa Napaiyan", budgetTier: "Ultra Luxury" },
  { id: "norate", name: "No Rate Lodge", budgetTier: "Value" },
];
const { plan, withoutRate } = buildPlan(parsed.rows, lodges);
const by = (n: string) => plan.find((p) => p.row.lodge === n)!;
check("a dash written two ways still matches", by("Maiyan \u2013 Villa Napaiyan").lodge?.id === "maiyan" && nameKey("A \u2013 B") === nameKey("A - B"));
check("a name that is not in the database is reported", by("Ghost Lodge").problems.some((x) => x.includes("no lodge")));
check("a lodge with no row is listed", withoutRate.length === 1 && withoutRate[0].id === "norate");
check("The Cliff stays Luxury (no change)", by("The Cliff").verdict?.tier === "Luxury" && by("The Cliff").levelsMoved === 0);
check("Borana moves up one level, to Ultra Luxury", by("Borana Lodge").verdict?.tier === "Ultra Luxury" && by("Borana Lodge").levelsMoved === 1);
check("Soroi moves up one level, to Luxury", by("Soroi Larsens Camp").verdict?.tier === "Luxury" && by("Soroi Larsens Camp").levelsMoved === 1);
check("a whole house gets no level", by("Laragai House").verdict === null && by("Laragai House").problems.some((x) => x.includes("approved_tier")));
const pools = poolCounts(lodges, plan);
const want = { Value: 1, "Mid-range": 0, Premium: 1, Luxury: 2, "Ultra Luxury": 2 };
check("level counts add up to the six lodges, now and after the moves", JSON.stringify(pools.now) === JSON.stringify(want) && JSON.stringify(pools.proposed) === JSON.stringify(want), JSON.stringify(pools));

console.log("--- the SQL holds only what you approved");
const { sql, ratesWritten, tiersChanged } = buildSql(plan, "2026-12-24");
check("rates are written for the approved rows only (The Cliff, Borana, Soroi, Laragai)", ratesWritten === 4, `wrote ${ratesWritten}`);
const lineFor = (id: string) => sql.split("\n").find((l) => l.endsWith(`WHERE id = '${id}';`)) ?? "";
check("the level is written only for a verified row that you approved (not Borana, not provisional Soroi, not the whole house)",
  !lineFor("borana").includes("budget_tier") && !lineFor("soroi").includes("budget_tier") && !lineFor("laragai").includes("budget_tier") && lineFor("the-cliff").includes("budget_tier"));
check("no level actually changed in this sample (The Cliff stays Luxury)", tiersChanged === 0, `levels changed ${tiersChanged}`);
check("The Cliff, approved for its level, gets budget_tier written", /UPDATE lodges SET .*budget_tier = 'Luxury'.* WHERE id = 'the-cliff';/.test(sql));
check("the ghost lodge and unapproved rows are not in the SQL", !/ghost/i.test(sql) && !/maiyan/.test(sql));
check("the SQL is wrapped in a transaction and ends with a check query", sql.startsWith("BEGIN;") && sql.includes("COMMIT;") && /SELECT count\(\*\)/.test(sql));
check("an apostrophe in text is escaped", /Park fees, transfers/.test(sql) && buildSql(buildPlan(parseRateRows(`${HEADER}\nThe Cliff,per_person_sharing,100,200,O'Brien's,,,2026,verified,yes,\n`).rows, lodges).plan, "2026-12-24").sql.includes("'O''Brien''s'"));
check("a bad date is refused", throws(() => buildSql(plan, "24/12/2026")));

console.log(failures ? `\n${failures} CHECK(S) FAILED` : "\nALL CHECKS PASSED");
if (failures) process.exitCode = 1;