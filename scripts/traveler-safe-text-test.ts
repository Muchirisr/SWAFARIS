// scripts/traveler-safe-text-test.ts
// Tests the traveler-safe text allowlist. Pure functions: no database, no network.
//   npx tsx scripts/traveler-safe-text-test.ts
import { hasInternalWording, safeDescription, settingLine } from "@/lib/sre/travelerSafeText";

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

console.log("--- internal wording filter");
check(hasInternalWording("the highest relaxation score") && hasInternalWording("a top-tier camp") && hasInternalWording("UHNW individuals"), "internal words are detected");
check(!hasInternalWording("a quiet ecosystem of acacia and birdlife"), "ordinary words are not");

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);