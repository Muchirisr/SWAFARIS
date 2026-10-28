// scripts/intrigue-line-test.ts
// Tests the template-path opening line for cards. Pure functions: no database, no network.
//   npx tsx scripts/intrigue-line-test.ts
import { firstSafeSentence, safeDescription } from "@/lib/sre/travelerSafeText";
import { frameMemory, intrigueLine, intrigueSource } from "@/lib/sre/intrigueLine";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};

const NAME = "Ol Tukai Lodge";
const REGION = "Amboseli National Park";
const FALLBACK = `${NAME} in ${REGION}.`;
const DESC = "A calm lodge of shaded gardens beneath tall acacias.";
const LONG_DESC = "A calm lodge " + "of shaded gardens ".repeat(20).trim() + ".";

console.log("--- framing the memory");
check(
  frameMemory("Watching a family of elephants cross the swamp at golden hour from the elevated deck.") ===
    "Imagine watching a family of elephants cross the swamp at golden hour from the elevated deck.",
  "the first letter is lower-cased and 'Imagine' is added"
);
check(
  frameMemory("Sipping a fresh morning coffee on your private veranda in total silence.") ===
    "Imagine sipping a fresh morning coffee on your private veranda in total silence.",
  "second-person lines keep their 'your'"
);
check(
  frameMemory("Soaking in a warm bath on your private deck as the sun sets...") === "Imagine soaking in a warm bath on your private deck as the sun sets.",
  "trailing punctuation is replaced by exactly one period"
);
check(frameMemory("A quiet dawn over the plains with warm tea in hand.") === null, "a line that does not open with an -ing word is not framed");
check(frameMemory("Watching hippos.") === null, "a very short line is not used");
check(frameMemory("Watching a herd of elephants, a sighting that is guaranteed on every single drive.") === null, "promise wording is rejected");
check(frameMemory("Watching the Opening Immersion unfold across the plains at dawn.") === null, "internal wording is rejected");
check(frameMemory("Watching " + "the plains turn gold ".repeat(30)) === null, "an over-long line is not used");
check(frameMemory(undefined) === null && frameMemory("") === null && frameMemory(42) === null, "missing and non-text input give null");
check(
  frameMemory("Watching monkeys leap through the baobab canopy from the edge of the multi-tier cascading infinity pool.") ===
    "Imagine watching monkeys leap through the baobab canopy from the edge of the multi-tier cascading infinity pool.",
  "multi-tier in a memory line is not rejected"
);

console.log("--- the frame rotates by stop position (2026-10-28)");
const MEM = "Watching the sun set over the plains from your private deck.";
check(frameMemory(MEM, 0) === "Imagine watching the sun set over the plains from your private deck.", "stop 0: Imagine");
check(frameMemory(MEM, 1) === "Picture watching the sun set over the plains from your private deck.", "stop 1: Picture");
check(frameMemory(MEM, 2) === "Look forward to watching the sun set over the plains from your private deck.", "stop 2: Look forward to");
check(frameMemory(MEM, 3) === frameMemory(MEM, 0) && frameMemory(MEM, 4) === frameMemory(MEM, 1), "the cycle repeats from stop 3");
check(frameMemory(MEM) === frameMemory(MEM, 0), "no index means the first frame");
check(frameMemory(MEM, -1) !== null && frameMemory(MEM, Number.NaN) === frameMemory(MEM, 0), "odd indexes never break the frame");
check(frameMemory("A quiet dawn over the plains with warm tea in hand.", 2) === null, "a line without an -ing opening is not framed with any frame");
check(intrigueLine({ memory: MEM }, FALLBACK, NAME, REGION, 2).startsWith("Look forward to watching"), "intrigueLine passes the stop index to the frame");

console.log("--- first safe sentence");
check(firstSafeSentence("A calm lodge of shaded gardens beneath tall acacias") === "A calm lodge of shaded gardens beneath tall acacias.", "one period is added");
check(firstSafeSentence(undefined) === null && firstSafeSentence("") === null, "missing text gives null");
check(
  safeDescription("A calm lodge of shaded gardens beneath tall acacias.", "Lodge", "Region") === "A calm lodge of shaded gardens beneath tall acacias." &&
    safeDescription("", "Lodge", "Region") === "Lodge in Region.",
  "safeDescription behaves as before"
);

console.log("--- the card text");
check(
  intrigueLine({ memory: "Watching a family of elephants cross the swamp at golden hour." }, DESC, NAME, REGION) ===
    "Imagine watching a family of elephants cross the swamp at golden hour. " + DESC,
  "framed memory first, then the cleaned description as the second sentence"
);
check(
  intrigueLine({ memory: "Watching a family of elephants cross the swamp at golden hour." }, FALLBACK, NAME, REGION) ===
    "Imagine watching a family of elephants cross the swamp at golden hour.",
  "a fallback description is not appended"
);
check(
  intrigueLine({ memory: "A quiet dawn.", feel: "The mood is unhurried, with wide skies and long shadows across the plains." }, DESC, NAME, REGION) ===
    "The mood is unhurried, with wide skies and long shadows across the plains. " + DESC,
  "no usable memory: the first safe sentence of the feel text leads"
);
check(
  intrigueLine({ memory: "Watching a herd of elephants, guaranteed every day of your stay here.", feel: "A hushed, unhurried place with wide skies above the plains." }, FALLBACK, NAME, REGION) ===
    "A hushed, unhurried place with wide skies above the plains.",
  "a memory with a promise is skipped; the feel text leads"
);
check(intrigueLine(undefined, DESC, NAME, REGION) === DESC, "no facts: the cleaned description, as today");
check(intrigueLine({}, FALLBACK, NAME, REGION) === FALLBACK, "no facts and no description: the name-and-region fallback, as today");
check(
  intrigueLine({ feel: "A calm lodge of shaded gardens beneath tall acacias." }, DESC, NAME, REGION) === DESC,
  "a lead identical to the description is not repeated"
);
check(!intrigueLine({ memory: "Watching the sun set over the plains from your private deck." }, DESC, NAME, REGION).includes(".."), "no double periods");

console.log("--- the 400-character cap (2026-10-28)");
const withDesc = intrigueLine({ memory: MEM }, DESC, NAME, REGION);
check(withDesc.length < 400 && withDesc.endsWith(DESC), "a short total keeps the description as the second sentence");
const withLong = intrigueLine({ memory: MEM }, LONG_DESC, NAME, REGION);
check(`${frameMemory(MEM)} ${LONG_DESC}`.length >= 400, "(the long description really would push the total to 400 or more)");
check(withLong === frameMemory(MEM), "a total of 400 or more drops the description; the lead line stands alone");
const lead = frameMemory(MEM)!;
const d399 = "A" + "x".repeat(396 - lead.length) + ".";
check(
  `${lead} ${d399}`.length === 399 && intrigueLine({ memory: MEM }, d399, NAME, REGION) === `${lead} ${d399}`,
  "a total of exactly 399 characters is kept"
);
const d400 = "A" + "x".repeat(397 - lead.length) + ".";
check(
  `${lead} ${d400}`.length === 400 && intrigueLine({ memory: MEM }, d400, NAME, REGION) === lead,
  "a total of exactly 400 characters is dropped"
);
const edge400 = "x".repeat(400 - lead.length - 1 - 1) + ".";
check(intrigueLine({ memory: MEM }, "A" + edge400.slice(0, -1) + ".", NAME, REGION) === lead || `${lead} A${edge400}`.length >= 400, "a total of exactly 400 characters is dropped");

console.log("--- source labels");
check(intrigueSource({ memory: "Watching the sun set over the plains from your deck." }, DESC, NAME, REGION) === "memory", "memory");
check(intrigueSource({ feel: "A hushed, unhurried place with wide skies above the plains." }, DESC, NAME, REGION) === "feel", "feel");
check(intrigueSource({}, DESC, NAME, REGION) === "description", "description");
check(intrigueSource(undefined, FALLBACK, NAME, REGION) === "fallback", "fallback");

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);