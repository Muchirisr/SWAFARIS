// scripts/role-sentence-test.ts
// Tests the position-aware role sentences. Pure: no database, no network.
//   npx tsx scripts/role-sentence-test.ts
import type { JourneyAct } from "@/types/jse";
import { positionOf, roleSentence } from "@/lib/sre/roleSentence";
import { hasInternalWording, hasPromiseWording } from "@/lib/sre/travelerSafeText";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};

const base = { count: 4, act: "immersion" as JourneyAct, gatewayNight: false, adventure: "Balanced Exploration", restoration: "Balanced Renewal" };

console.log("--- position");
check(positionOf(0, 4) === "first" && positionOf(1, 4) === "middle" && positionOf(2, 4) === "middle" && positionOf(3, 4) === "last", "first, middle, last");
check(positionOf(0, 2) === "first" && positionOf(1, 2) === "last", "two stops: first and last");

console.log("--- the approved sentences");
check(roleSentence({ ...base, index: 0, gatewayNight: true }).startsWith("You begin with one night in Nairobi"), "first stop, Nairobi gateway");
check(roleSentence({ ...base, index: 0, restoration: "Deep Renewal" }).includes("let the pace slow"), "first stop, Deep Renewal");
check(roleSentence({ ...base, index: 0, restoration: "Balanced Renewal" }).includes("a comfortable place to settle in"), "first stop, Balanced Renewal");
check(roleSentence({ ...base, index: 0, restoration: "Constant Activity" }).includes("a base to settle into"), "first stop, Constant Activity");
check(roleSentence({ ...base, index: 1, act: "immersion" }).startsWith("Here the journey deepens"), "middle, immersion");
check(roleSentence({ ...base, index: 1, act: "climax", adventure: "Wild Adventure" }).startsWith("This is the most active stretch"), "middle, climax, Wild Adventure");
check(roleSentence({ ...base, index: 1, act: "climax" }).startsWith("This is the high point of your journey"), "middle, climax, other adventure types");
check(roleSentence({ ...base, index: 2, act: "reflection" }).startsWith("Here the pace eases"), "middle, reflection");
check(roleSentence({ ...base, index: 3, act: "farewell" }).startsWith("Your journey closes here"), "last stop");
check(roleSentence({ ...base, index: 3, act: "climax" }).startsWith("Your journey closes here"), "last stop, whatever its act");
check(roleSentence({ ...base, index: 1, act: "arrival" }).startsWith("Here the journey deepens"), "an unusual middle act falls back to the immersion sentence");

console.log("--- wording rules (same spirit as the narrative validator)");
const acts: JourneyAct[] = ["arrival", "immersion", "climax", "reflection", "farewell"];
const all = new Set<string>();
for (const act of acts)
  for (const adventure of ["Quiet Exploration", "Balanced Exploration", "Wild Adventure"])
    for (const restoration of ["Constant Activity", "Balanced Renewal", "Deep Renewal"])
      for (const gatewayNight of [true, false])
        for (const [index, count] of [[0, 3], [1, 3], [2, 3], [0, 5], [2, 5], [4, 5]])
          all.add(roleSentence({ index, count, act, gatewayNight, adventure, restoration }));
check(all.size === 9, `exactly the 9 approved sentences exist (${all.size})`);
const sentences = [...all];
check(sentences.every((s) => !/\d/.test(s)), "no digits or exact figures");
check(sentences.every((s) => !/\b(?:traveller|traveler)s?\b/i.test(s)), "never says 'the traveler'");
check(sentences.filter((s) => /\byou(?:r)?\b/i.test(s)).length >= 8, "eight of the nine sentences speak to 'you' or 'your' (the validator requires it only on philosophy, why-it-fits and card text)");
check(sentences.every((s) => !/\b(?:score|rank\w*|guarantee\w*|database|system|algorithm|AI)\b/i.test(s)), "no technical wording");
check(sentences.every((s) => !hasInternalWording(s) && !hasPromiseWording(s)), "passes the allowlist filters");
check(sentences.every((s) => !/\b(?:elephants?|lions?|rhinos?|giraffes?|zebras?|hippos?|wildlife)\b/i.test(s)), "no wildlife");
check(sentences.every((s) => s.endsWith(".") && !s.includes("..")), "one closing period");
check(roleSentence({ ...base, index: 0, gatewayNight: true }).toLowerCase().includes("night"), "the gateway sentence mentions the night, as the narrative validator requires");

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);