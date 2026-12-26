// scripts/path-pacing-check.ts
// No database. Checks the "moment" screens on the way to the inquiry (lib/journey/pacing.ts):
//   - the waits keep the lengths we agreed (the labour-illusion research supports a short, specific wait),
//   - a timer can only move a screen forward, so a tap-skip is never undone by a late timer,
//   - both waits can be skipped by a tap, and the blueprint page has a direct way to the inquiry.
//   npx tsx scripts/path-pacing-check.ts
import { readFileSync } from "node:fs";
import { PROCESSING_STAGE_MS, REVEAL_CONTENT_MS, REVEAL_LINE_ONE_MS, atLeast } from "@/lib/journey/pacing";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? `  (${detail})` : ""}`);
}
const read = (p: string) => readFileSync(p, "utf8");

console.log("--- the waits");
const stages = (read("app/(onboarding)/processing/page.tsx").match(/^\s+"[^"]+\.\.\.",$/gm) ?? []).length;
check("the processing screen has four lines", stages === 4, `found ${stages}`);
check("a processing line shows for 1.3 seconds", PROCESSING_STAGE_MS === 1300);
const processingTotal = (stages) * PROCESSING_STAGE_MS;
check("an untouched processing screen takes about 5.2 seconds (as before)", processingTotal === 5200, `${processingTotal}`);
check("an untouched reveal shows the identity after 4.6 seconds (as before)", REVEAL_CONTENT_MS === 4600 && REVEAL_LINE_ONE_MS === 2200);
check("the reveal's first line comes before its content", REVEAL_LINE_ONE_MS < REVEAL_CONTENT_MS);

console.log("--- timers only move forward");
check("a timer cannot pull a skipped screen back", atLeast(2, 1) === 2 && atLeast(2, 2) === 2);
check("a timer still moves a screen forward", atLeast(0, 1) === 1 && atLeast(1, 2) === 2);

console.log("--- the screens can be skipped");
const processing = read("app/(onboarding)/processing/page.tsx");
const reveal = read("app/(journey)/reveal/page.tsx");
const blueprint = read("app/(journey)/blueprint/page.tsx");
check("processing: a tap anywhere calls skip", /<main onClick=\{skip\}/.test(processing));
check("processing: skip does nothing on the error screen (its own buttons keep working)", /function skip\(\) \{\s*if \(errored\) return;/.test(processing));
check("processing: a ready journey goes straight to the reveal", /if \(blueprintReady\) router\.push\("\/reveal"\)/.test(processing));
check("processing: a Continue button appears only when the journey is ready", /blueprintReady && !errored && \(\s*<button/.test(processing));
check("reveal: both timers use atLeast", (reveal.match(/atLeast\(s, [12]\)/g) ?? []).length >= 3);
check("reveal: a tap jumps to the identity", /<main onClick=\{\(\) => setStage\(\(s\) => atLeast\(s, 2\)\)\}/.test(reveal));
check("reveal: the 'Tap to continue' hint is shown only before the identity", /stage < 2 && \(\s*<p[^>]*>Tap to continue<\/p>/.test(reveal));
check("neither page keeps the old hard-coded timings", !/1300|2200|4600/.test(processing + reveal));

console.log("--- the blueprint page");
check("it links straight to the inquiry", /href="\/inquiry"/.test(blueprint) && /Enquire about this journey/.test(blueprint));
check("the timeline link is still there", /href="\/timeline"/.test(blueprint));

console.log(failures ? `\n${failures} CHECK(S) FAILED` : "\nALL CHECKS PASSED");
if (failures) process.exitCode = 1;