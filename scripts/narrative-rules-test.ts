// scripts/narrative-rules-test.ts
// Tests the validator's integrity rules: length messages with counts, health claims, guarantees, wildlife promises
// and hedging, second person, type labels, and figures that must come from the facts.
// Hand-built brief and narrative; no database, no network, no API key.
//   npx tsx scripts/narrative-rules-test.ts
import { validateNarrative } from "@/lib/narrative/validateNarrative";
import type { JourneyNarrative, NarrativeBrief } from "@/lib/narrative/types";

let failures = 0;
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

const brief: NarrativeBrief = {
  traveler: {
    identityTitle: "The Reclaimer",
    facts: [
      { id: "T.type", text: "Primary traveler type: Burned-Out Executives. Secondary: Slow Travelers. Finer type: Incognito Ascetic." },
      { id: "T.state", text: "How they arrive: Burned out." },
      { id: "T.pace", text: "The pace they want: Slow Immersion." },
      { id: "T.restoration", text: "How much restoration they need: Deep Renewal." },
    ],
  },
  route: { theme: "From exhaustion to calm.", emotionalArc: null, stopCount: 2, noteRequired: false, mustMentionGatewayNight: false, facts: [] },
  stops: [
    { key: "S1", lodgeId: "lodge-alpha", name: "Lodge Alpha", region: "Synthetic Region", act: "immersion", actTitle: "Immersion", dayRange: "Days 1-3",
      facts: [{ id: "S1.feel", text: "Calm, shaded and unhurried." }, { id: "S1.role", text: "Opening Immersion." }] },
    { key: "S2", lodgeId: "lodge-beta", name: "Lodge Beta", region: "Synthetic Region", act: "reflection", actTitle: "Reflection", dayRange: "Days 4-7",
      facts: [
        { id: "S2.feel", text: "Quiet, private and slow." },
        { id: "S2.role", text: "Recovery." },
        { id: "S2.character", text: "Lodge Beta sits in a 12,000-acre private valley." },
      ] },
  ],
};

const good: JourneyNarrative = {
  journeyPhilosophy:
    "You arrive carrying real tiredness, so this journey begins by asking very little of you. It gives you space to land before anything is expected, then offers a different kind of quiet at each stop, from the shaded calm of Lodge Alpha to the deeper stillness of Lodge Beta, so the rest you came for has somewhere to settle.",
  whyThisFits:
    "You told us you are travelling to recover and that you want to feel refreshed rather than entertained. That is why the route keeps its pace slow, lets wildlife come to you instead of chasing it, and finishes where switching off completely is easiest.",
  travelerNote: null,
  stops: [
    {
      lodgeId: "lodge-alpha",
      actLine: "A soft landing before the wild begins",
      timelinePurpose: "Lodge Alpha is where the tiredness of arriving starts to lift: shaded paths to walk slowly, no schedule pulling at you, and room to let the first days be quiet.",
      timelineDetail: "Mornings start with birdsong along the shaded paths, and the pace is entirely yours.",
      cardReason: "Because you arrive burned out and want rest before anything else, Lodge Alpha opens the journey with calm instead of intensity: wide shaded grounds, an unhurried pace and nothing to prove, so the first nights can simply restore you.",
      whySelected: ["Gives a burned-out arrival room to land", "Its slow pace matches the unhurried start you asked for"],
      usedFacts: ["T.state", "T.pace", "S1.feel", "S1.role"],
    },
    {
      lodgeId: "lodge-beta",
      actLine: "Deeper stillness before you head home",
      timelinePurpose: "After the first quiet days, Lodge Beta lets the rest go deeper, with more privacy and fewer decisions, so you leave the journey feeling restored instead of rushed.",
      timelineDetail: "The days here are built around long, private stretches with nothing to organise.",
      cardReason: "Where Lodge Alpha eased you in, Lodge Beta is where you finally switch off: a private, slow setting that answers the deep renewal you are after, placed late so the journey closes on stillness rather than movement.",
      whySelected: ["Private setting suits the deep renewal you want", "Placed late so the journey ends in stillness"],
      usedFacts: ["T.restoration", "S2.feel", "S2.role", "S1.role"],
    },
  ],
};

const mutate = (fn: (n: JourneyNarrative) => void): JourneyNarrative => {
  const n = clone(good);
  fn(n);
  return n;
};

function run(name: string, narrative: JourneyNarrative, shouldPass: boolean, expectIncludes: string[] = [], b: NarrativeBrief = brief) {
  const r = validateNarrative(JSON.stringify(narrative), b);
  const text = r.issues.map((i) => `${i.where}: ${i.problem}`).join(" | ").toLowerCase();
  const ok = r.ok === shouldPass && expectIncludes.every((s) => text.includes(s.toLowerCase()));
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `\n        issues: ${text || "(none)"}`}`);
}

console.log("--- baseline and allowed wording");
run("the baseline narrative is valid", good, true);
run("careful wording about wildlife is allowed", mutate((n) => { n.stops[0].timelineDetail = "You may see elephants along the river on some mornings."; }), true);
run("a hedged species in a bullet is allowed", mutate((n) => { n.stops[0].whySelected[0] = "Elephants often pass by the veranda at dawn"; }), true);
run(
  "a species word inside a lodge name is not a sighting",
  JSON.parse(JSON.stringify(good).split("Lodge Alpha").join("Elephant Camp")),
  true,
  [],
  JSON.parse(JSON.stringify(brief).split("Lodge Alpha").join("Elephant Camp"))
);
run("a figure that appears in the facts is allowed", mutate((n) => { n.stops[1].timelineDetail = "The days here sit in a 12,000-acre private valley, with long stretches that need no organising."; }), true);

console.log("--- length messages carry counts");
const longReason = good.stops[0].cardReason + " " + "More words that make this card far too long for its space. ".repeat(8);
run("over-long text reports its length and the maximum", mutate((n) => { n.stops[0].cardReason = longReason; }), false, [`${longReason.length} characters`, "maximum 460", "shorten"]);
run("under-short text reports its length and the minimum", mutate((n) => { n.stops[0].whySelected[0] = "Too short"; }), false, ["9 characters", "minimum 20", "lengthen"]);

console.log("--- integrity rules");
run("a health claim is rejected", mutate((n) => { n.stops[0].timelinePurpose = "Lodge Alpha gently lowers cortisol: shaded paths to walk slowly, no schedule pulling at you, and room to let the first days be quiet."; }), false, ["health or science claim"]);
run("a nervous-system claim is rejected", mutate((n) => { n.stops[1].cardReason = good.stops[1].cardReason.replace("switch off", "calm your nervous system"); }), false, ["health or science claim"]);
run("a guarantee is rejected", mutate((n) => { n.stops[1].whySelected[0] = "Guaranteed calm from the first evening onward"; }), false, ["guarantees"]);
run("a promised sighting is rejected", mutate((n) => { n.stops[0].timelineDetail = "You will watch elephants cross the river while you drink your morning coffee."; }), false, ["promises a wildlife sighting"]);
run("a promised sighting with the contraction is rejected", mutate((n) => { n.stops[0].timelineDetail = "You'll sip coffee on the veranda as the giraffes drift across the valley below."; }), false, ["promises a wildlife sighting"]);

console.log("--- hedging, second person, labels, figures");
run("an unhedged species in a bullet is rejected", mutate((n) => { n.stops[0].whySelected[0] = "Private veranda with elephant sightings"; }), false, ["wildlife as certain"]);
run("an unhedged species in a detail line is rejected", mutate((n) => { n.stops[0].timelineDetail = "Elephants move slowly through the riverbed below your veranda every morning."; }), false, ["wildlife as certain"]);
run(
  "a type label is rejected",
  mutate((n) => { n.journeyPhilosophy = "This journey is for a burned-out executive who needs deep rest, so it begins by asking very little and lets the first days be quiet, then offers a deeper stillness at each stop, from the shaded calm of Lodge Alpha to the quiet of Lodge Beta."; }),
  false,
  ["type label"]
);
run(
  "'a traveler' in the third person is rejected",
  mutate((n) => { n.whyThisFits = "Suited to a traveler who wants to recover and feel refreshed rather than entertained, this route keeps its pace slow, lets wildlife come to the guest instead of chasing it, and finishes at the place where switching off completely is easiest."; }),
  false,
  ["third person"]
);
run(
  "a card that never says 'you' is rejected",
  mutate((n) => { n.stops[0].cardReason = "Lodge Alpha opens the journey with calm instead of intensity: wide shaded grounds, an unhurried pace and nothing to prove, so the first nights can simply restore body and mind after a long arrival."; }),
  false,
  ["does not speak to the traveler"]
);
run("a figure that is not in the facts is rejected", mutate((n) => { n.stops[0].timelineDetail = "Mornings start with birdsong across 44,000 acres of shaded paths, and the pace is entirely yours."; }), false, ["not in the facts", "44,000"]);

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);