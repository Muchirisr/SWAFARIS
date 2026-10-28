// scripts/traveler-safe-text-test.ts
// Tests the traveler-safe text allowlist. Pure functions: no database, no network.
//   npx tsx scripts/traveler-safe-text-test.ts
import { hasInternalWording, hasPromiseWording, safeDescription, settingLine, stripRoleClause } from "@/lib/sre/travelerSafeText";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};

console.log("--- setting line");
check(settingLine("Semi-arid wilderness / Acacia scrubland / Montane plains foothills") === "Semi-arid wilderness · Acacia scrubland · Montane plains foothills", "slashes become middle dots");
check(settingLine("Riverine woodland; Riverine woodland / Open savanna") === "Riverine woodland · Open savanna", "semicolons work and duplicates are removed");
check(settingLine("A / B / C / D / E") === "A · B · C · D", "at most four parts");
check(settingLine("Semi-arid / Opening Immersion zone") === "Semi-arid", "a part with internal wording is dropped");
check(settingLine("REQUIRES_VERIFICATION") === null, "an unverified placeholder is never shown");
check(settingLine("") === null && settingLine(undefined) === null && settingLine(42) === null, "empty and non-text input give null");

console.log("--- description sentence");
check(
  safeDescription("Saruni Samburu holds the highest Authenticity Score in the database, and it earns it. Deep community ties make the distinction real rather than marketed.", "Saruni Samburu", "Kalama Conservancy, Samburu") ===
    "Deep community ties make the distinction real rather than marketed.",
  "a sentence mentioning a score and the database is skipped; the next safe one is used"
);
check(
  safeDescription("A calm, shaded garden resort beside the lake.", "Lodge", "Region") === "A calm, shaded garden resort beside the lake.",
  "a sentence that already ends in a period is not given a second one"
);
check(
  safeDescription("A calm, shaded garden resort beside the lake", "Lodge", "Region") === "A calm, shaded garden resort beside the lake.",
  "a sentence without a period gets exactly one"
);
check(
  safeDescription("Almanara is where a Swafaris journey exhales.", "Almanara Luxury Boutique Hotel", "Diani, Kenyan Coast") === "Almanara Luxury Boutique Hotel in Diani, Kenyan Coast.",
  "no safe sentence: falls back to the name and region"
);
check(
  safeDescription("The reference example for a spacious, secure Opening Immersion with large gardens.", "Amboseli Sopa Lodge", "Amboseli National Park") === "Amboseli Sopa Lodge in Amboseli National Park.",
  "an internal role name is filtered out"
);
check(
  safeDescription("The ecosystem around the lodge is rich in birdlife and quiet trails.", "Lodge", "Region") === "The ecosystem around the lodge is rich in birdlife and quiet trails.",
  "the word 'ecosystem' is not mistaken for 'system'"
);
check(
  safeDescription("e.g. quiet gardens. A calm, shaded garden resort beside the lake.", "Lodge", "Region") === "A calm, shaded garden resort beside the lake.",
  "tiny and lowercase fragments are skipped"
);
check(
  safeDescription("&Beyond Suyian Lodge offers wellness and quiet valley views.", "Lodge", "Region") === "&Beyond Suyian Lodge offers wellness and quiet valley views.",
  "a name that starts with an ampersand is accepted"
);
check(safeDescription(undefined, "Lodge", "Region") === "Lodge in Region." && safeDescription("", "Lodge", "Region") === "Lodge in Region.", "missing text falls back");

console.log("--- generic role clauses (2026-10-25)");
check(
  safeDescription("An elite, family-owned conservation sanctuary offering rare active wildlife experiences, positioned as an energizing mid-journey peak.", "Borana", "Laikipia") ===
    "An elite, family-owned conservation sanctuary offering rare active wildlife experiences.",
  "a trailing ', positioned as ...' clause is cut and the sentence still reads as complete"
);
check(
  safeDescription("A quiet riverside camp with deep shaded decks positioned as a restful stop.", "Lodge", "Region") === "A quiet riverside camp with deep shaded decks.",
  "a role clause without a comma is cut too"
);
check(
  safeDescription("A quiet camp on the river bank, positioned as the Opening Immersion for a journey.", "Lodge", "Region") === "A quiet camp on the river bank.",
  "internal role names inside the cut clause no longer disqualify the sentence"
);
check(
  safeDescription("A calm lakeside camp offering quiet decks and wide skies and positioned as an opener.", "Lodge", "Region") === "A calm lakeside camp offering quiet decks and wide skies.",
  "a dangling 'and' left by the cut is removed"
);
check(
  safeDescription("Positioned as a bridge between two regions. A calm, shaded garden resort beside the lake.", "Lodge", "Region") === "A calm, shaded garden resort beside the lake.",
  "a sentence that starts with 'Positioned as' is skipped; the next safe one is used"
);
check(
  safeDescription("Positioned as a bridge between two regions.", "Lodge", "Region") === "Lodge in Region.",
  "a sentence that starts with 'Positioned as' and has nothing after it falls back"
);
check(
  safeDescription("A canvas tent camp positioned 2 km from the gate, an easy first stop.", "Lodge", "Region") === "A canvas tent camp positioned 2 km from the gate, an easy first stop.",
  "'positioned' meaning a place is not a role clause and stays"
);
check(
  safeDescription("Short camp, positioned as a lovely stop in the hills for everyone.", "Lodge", "Region") === "Lodge in Region.",
  "if the cut leaves too little text the sentence is skipped, not patched"
);
check(
  safeDescription("Kibo is the reference example for a soft landing. Canvas tents sit beneath tall acacias near the gate.", "Kibo", "Amboseli") === "Canvas tents sit beneath tall acacias near the gate.",
  "a 'reference example for' sentence is skipped; the next safe one is used"
);
check(
  safeDescription("Avian Court is the reference example for a clean, contemporary decompression stop along the corridor.", "Avian Court", "Naivasha") === "Avian Court in Naivasha.",
  "a 'reference example for' sentence with no safe sentence after it falls back, even when it has no internal words"
);
check(
  stripRoleClause("A calm camp, positioned as a gentle opener") === "A calm camp" && stripRoleClause("A calm camp with no role clause") === "A calm camp with no role clause",
  "stripRoleClause cuts a role clause and leaves other text alone"
);

console.log("--- promises and generic role sentences (2026-10-25)");
check(
  safeDescription("A family garden estate near the reserve, delivering a near-guaranteed rhino sighting. Quiet decks overlook the slow river bend below.", "Lodge", "Region") ===
    "Quiet decks overlook the slow river bend below.",
  "a sentence with 'near-guaranteed' is skipped; the next safe one is used"
);
check(
  safeDescription("A family garden estate near the reserve, with guaranteed rhino sightings.", "Lodge", "Region") === "Lodge in Region.",
  "a promise with nothing safe after it falls back"
);
check(
  safeDescription("A tented camp beside the river, sure to see elephants every morning.", "Lodge", "Region") === "Lodge in Region.",
  "'sure to see' is treated as a promise"
);
check(
  safeDescription("It's the chapter built to front-load excitement early in a journey. Canvas tents sit beneath tall acacias near the gate.", "Lodge", "Region") ===
    "Canvas tents sit beneath tall acacias near the gate.",
  "a generic role sentence ('the chapter built to ...') is skipped"
);
check(
  safeDescription("It's the stop designed to ease you into the journey gently.", "Lodge", "Region") === "Lodge in Region.",
  "a generic role sentence with nothing after it falls back"
);
check(
  hasPromiseWording("a near-guaranteed sighting") && hasPromiseWording("Guaranteed views") && hasPromiseWording("sure to see lions"),
  "promise wording is detected"
);
check(
  !hasPromiseWording("you may often see elephants near the river") && !hasPromiseWording("a quiet guard post by the gate"),
  "hedged wording and look-alike words are not promises"
);

console.log("--- internal wording filter");
check(hasInternalWording("the highest relaxation score") && hasInternalWording("a top-tier camp") && hasInternalWording("UHNW individuals"), "internal words are detected");
check(!hasInternalWording("a quiet ecosystem of acacia and birdlife"), "ordinary words are not");
check(!hasInternalWording("a multi-tier cascading infinity pool") && hasInternalWording("a top-tier camp"), "multi-tier (a pool) is not internal wording; top-tier still is");

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);