// scripts/card-price-check.ts
// No database. Checks lib/pricing/cardPrice.ts: the price text on a lodge card.
//   - only a verified, fresh, complete rate is shown (anything else gives no price line),
//   - the wording is words and dollar amounts only (never a score), and short enough for a phone,
//   - the generate route and the shared journey page both attach the price (they were wired to the helper).
//   npx tsx scripts/card-price-check.ts
import { readFileSync } from "node:fs";
import { cardPriceFromRow, shortBoard, type CardPriceRow } from "@/lib/pricing/cardPrice";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? `  (${detail})` : ""}`);
}

const today = new Date("2026-12-24");
const base: CardPriceRow = {
  priceStatus: "verified", ratePpLowUsd: 748, ratePpHighUsd: 1150, boardBasis: "Game package",
  priceFeesNote: "Park and conservancy fees", priceCheckedOn: new Date("2026-12-24"), priceRateYear: 2027,
};
const with_ = (o: Partial<CardPriceRow>) => ({ ...base, ...o });

console.log("--- what is shown");
const p = cardPriceFromRow(base, today);
check("a verified, fresh range is shown", p !== null);
check("the range reads $748 \u2013 $1,150 per person, per night", p?.rangeText === "$748 \u2013 $1,150 per person, per night", p?.rangeText);
check("the detail names the board and says it varies by season", p?.detailText === "Game package \u00b7 varies by season", p?.detailText ?? "");
check("with fees recorded, the note says some fees and extras may not be included", /fees and extras may not be included/.test(p?.noteText ?? ""));
check("the note always says indicative and confirmed when you enquire", /Indicative/.test(p?.noteText ?? "") && /Confirmed when you enquire/.test(p?.noteText ?? ""));
const flat = cardPriceFromRow(with_({ ratePpLowUsd: 170, ratePpHighUsd: 170, priceFeesNote: null }), today);
check("one figure (low equals high) is shown once, with no 'varies by season'", flat?.rangeText === "$170 per person, per night" && flat?.detailText === "Game package", `${flat?.rangeText} | ${flat?.detailText}`);
check("no fees recorded: the shorter note is used", flat?.noteText === "Indicative. Confirmed when you enquire.");
check("no board recorded: the detail is only the season line", cardPriceFromRow(with_({ boardBasis: null }), today)?.detailText === "varies by season");
check("no board and a single figure: no detail line at all", cardPriceFromRow(with_({ boardBasis: null, ratePpLowUsd: 90, ratePpHighUsd: 90 }), today)?.detailText === null);

console.log("--- what is never shown");
check("provisional is not shown", cardPriceFromRow(with_({ priceStatus: "provisional" }), today) === null);
check("unverified is not shown", cardPriceFromRow(with_({ priceStatus: "unverified" }), today) === null);
check("no status is not shown", cardPriceFromRow(with_({ priceStatus: null }), today) === null);
check("a missing low or high is not shown", cardPriceFromRow(with_({ ratePpLowUsd: null }), today) === null && cardPriceFromRow(with_({ ratePpHighUsd: null }), today) === null);
check("a low above the high is not shown", cardPriceFromRow(with_({ ratePpLowUsd: 900, ratePpHighUsd: 800 }), today) === null);
check("a negative rate is not shown", cardPriceFromRow(with_({ ratePpLowUsd: -5 }), today) === null);
check("no check date is not shown", cardPriceFromRow(with_({ priceCheckedOn: null }), today) === null);
check("a rate checked more than a year ago is not shown", cardPriceFromRow(with_({ priceCheckedOn: new Date("2025-12-01") }), today) === null);
check("a rate sheet from two years back is not shown, even if checked today", cardPriceFromRow(with_({ priceRateYear: 2024 }), today) === null);
check("a rate with no sheet year is still shown when verified and fresh", cardPriceFromRow(with_({ priceRateYear: null }), today) !== null);

console.log("--- the board wording");
check("brackets are dropped", shortBoard("Fully inclusive (incl. 24% conservation contribution)") === "Fully inclusive");
check("a trailing 'plus' is dropped with its brackets", shortBoard("Full board plus (incl. activities, house drinks)") === "Full board");
check("plain wording is kept", shortBoard("B&B to Full board") === "B&B to Full board");
check("empty gives null", shortBoard("") === null && shortBoard(null) === null && shortBoard("(only brackets)") === null);

console.log("--- the traveler-facing text");
const all = [p, flat].flatMap((x) => (x ? [x.rangeText, x.detailText ?? "", x.noteText] : []));
check("no score, percent or internal wording", all.every((t) => !/score|percent|%|tier|database|midpoint|provisional|verified/i.test(t)), all.join(" | "));
check("the range line is short enough for a phone (60 characters or fewer)", all.length > 0 && (p?.rangeText.length ?? 99) <= 60, `${p?.rangeText.length}`);
const biggest = cardPriceFromRow(with_({ ratePpLowUsd: 1760, ratePpHighUsd: 2700 }), today);
check("a four-figure range reads with a thousands comma", biggest?.rangeText === "$1,760 \u2013 $2,700 per person, per night", biggest?.rangeText);

console.log("--- the price reaches both cards");
const route = readFileSync("app/api/journey/generate/route.ts", "utf8");
const shared = readFileSync("lib/journey/getSharedJourney.ts", "utf8");
const bpCard = readFileSync("components/journey/ExperienceCard.tsx", "utf8");
const grid = readFileSync("components/journey/shared/ExperienceCardsGrid.tsx", "utf8");
check("the generate route loads and attaches card prices", /loadCardPrices\(/.test(route) && /price: prices\.get\(/.test(route));
check("the shared journey page attaches the price from the lodge row", /cardPriceFromRow\(/.test(shared));
check("the blueprint card and the shared page grid both show it", /<CardPrice price=\{card\.price\}/.test(bpCard) && /<CardPrice price=\{card\.price\}/.test(grid));
check("no locked engine file mentions card prices", !/cardPrice|CardPrice/.test(readFileSync("lib/sre/buildBlueprint.ts", "utf8")));

console.log(failures ? `\n${failures} CHECK(S) FAILED` : "\nALL CHECKS PASSED");
if (failures) process.exitCode = 1;