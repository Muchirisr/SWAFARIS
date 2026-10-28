// scripts/traveler-safe-text-audience-test.ts
// Tests the audience-clause and itinerary-role rules of the traveler-safe text allowlist. Pure: no database, no network.
//   npx tsx scripts/traveler-safe-text-audience-test.ts
import { safeDescription, stripRoleClause } from "@/lib/sre/travelerSafeText";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};

console.log("--- audience clauses are cut");
check(
  safeDescription("A high-capacity resort delivering unmatched logistical convenience, making it an efficient, family-capable entry point into the circuit.", "L", "R") ===
    "A high-capacity resort delivering unmatched logistical convenience.",
  "', making it ...' is cut"
);
check(
  safeDescription("A beautifully manicured beach sanctuary on the North Coast, offering lush palm privacy, perfect for families and safari-weary travelers seeking comfort.", "L", "R") ===
    "A beautifully manicured beach sanctuary on the North Coast, offering lush palm privacy.",
  "', perfect for ...' is cut and the rest still reads as complete"
);
check(
  safeDescription("A raw, open-fronted castaway retreat perched on massive sand dunes, ideal for high-end adventurers seeking isolation.", "L", "R") ===
    "A raw, open-fronted castaway retreat perched on massive sand dunes.",
  "', ideal for ...' is cut"
);
check(
  safeDescription("A legendary beach resort delivering panoramic ocean views, serving as the definitive premium base for the coast.", "L", "R") ===
    "A legendary beach resort delivering panoramic ocean views.",
  "', serving as ...' is cut"
);
check(
  safeDescription("A camp making it easy to relax by the river bank in comfort.", "L", "R") === "A camp making it easy to relax by the river bank in comfort.",
  "'making it' without a comma is ordinary prose and stays"
);
check(stripRoleClause("A calm camp, ideal for families") === "A calm camp", "stripRoleClause cuts an audience clause");

console.log("--- itinerary-role sentences are skipped");
for (const word of ["entry point", "landing pad", "anchor", "finale", "itinerary", "breakpoint", "transit"]) {
  check(
    safeDescription(`A lodge by the river that works as a useful ${word} for guests. Quiet decks overlook the slow river bend below.`, "L", "R") ===
      "Quiet decks overlook the slow river bend below.",
    `a sentence containing "${word}" is skipped; the next safe one is used`
  );
}
check(
  safeDescription("A lodge that works as a useful anchor for guests.", "Lodge", "Region") === "Lodge in Region.",
  "an itinerary-role sentence with nothing after it falls back"
);

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);