// scripts/journey-prose-test.ts
// Tests the template-path journey philosophy and why-it-fits text. Pure: no database, no network.
//   npx tsx scripts/journey-prose-test.ts
import type { JourneyCompass } from "@/types/journey";
import { journeyPhilosophyText, joinNames, routeSentence, tidyRegions, whyThisFitsText } from "@/lib/sre/journeyProse";
import { hasInternalWording, hasPromiseWording } from "@/lib/sre/travelerSafeText";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};

const compass = (over: Partial<JourneyCompass>): JourneyCompass => ({
  adventure: "Balanced Exploration", journeyPace: "Balanced Exploration", comfortPhilosophy: "Quiet Luxury",
  socialEnergy: "Balanced Connection", restoration: "Balanced Renewal", ...over,
});

console.log("--- the two approved examples, word for word");
const quiet = compass({ restoration: "Deep Renewal", journeyPace: "Slow Immersion", socialEnergy: "Private Escape", comfortPhilosophy: "Quiet Luxury" });
check(
  journeyPhilosophyText(quiet) ===
    "This journey is built around rest. Nothing in it asks much of you before you are ready, and the first days are kept deliberately gentle. You stay long enough in each place to stop watching the clock. The comfort is understated: calm rooms, attentive service, nothing for show.",
  "Deep Renewal, slow, quiet luxury: philosophy"
);
check(
  whyThisFitsText(quiet, ["Laikipia", "Samburu"], 3) ===
    "Your answers point to a need to recover more than to cover ground. You value privacy and quiet, so the route favours places where you can have space to yourself. It moves through Laikipia and Samburu, with each stop giving you room before the next begins.",
  "Deep Renewal, private, three stops: why it fits"
);
const bright = compass({ restoration: "Constant Activity", journeyPace: "Fast Expedition", socialEnergy: "Social Exploration", comfortPhilosophy: "Adventure Luxury" });
check(
  journeyPhilosophyText(bright) ===
    "This journey is built for momentum. There is a lot to see and do, with just enough breathing room between chapters to keep your energy high. The pace is brisk, so every stop earns its place and the days stay full. The comfort is there to send you back out refreshed: wild places by day, a good bed to return to.",
  "Constant Activity, fast, adventure luxury: philosophy"
);
check(
  whyThisFitsText(bright, ["Maasai Mara National Reserve", "Amboseli National Park", "Tsavo"], 5) ===
    "Your answers point to an appetite for experience and the energy to go after it. You enjoy shared moments and company, so the route leaves room for lively evenings and good conversation. It covers Maasai Mara, Amboseli and Tsavo across five stops, a full journey that still gives every place its own chapter.",
  "Constant Activity, social, five stops: why it fits (region suffixes dropped)"
);

console.log("--- region names and the route sentence");
check(tidyRegions(["Maasai Mara National Reserve", "maasai mara", "  ", "Amboseli Ecosystem", "Nakuru"]).join("|") === "Maasai Mara|Amboseli|Nakuru", "suffixes dropped, duplicates and blanks removed");
check(joinNames(["A"]) === "A" && joinNames(["A", "B"]) === "A and B" && joinNames(["A", "B", "C"]) === "A, B and C", "names are joined as A, B and C");
check(routeSentence(["Laikipia"], 2, "Slow Immersion") === "It settles into Laikipia, so you unpack once and let the place do the work.", "one region");
check(routeSentence(["Laikipia", "Samburu"], 2, "Slow Immersion").startsWith("It keeps things simple with two stops, in Laikipia and Samburu"), "two stops");
check(routeSentence(["A", "B", "C"], 4, "Fast Expedition").endsWith("each stop adding something new."), "fast pace changes the ending");
check(routeSentence(["A", "B", "C"], 4, "Slow Immersion").endsWith("each stop giving you room before the next begins."), "other paces keep the room ending");
check(routeSentence(["A", "B"], 6, "Balanced Exploration") === "It moves through A and B.", "an unusual stop count still gives a plain sentence");
check(routeSentence([], 3, "Slow Immersion") === "" && routeSentence(["A", "B"], 0, "Slow Immersion") === "", "no regions or no stops: no route sentence");
check(!whyThisFitsText(quiet, [], 0).includes("  ") && whyThisFitsText(quiet, [], 0).endsWith("space to yourself."), "no route: the text ends cleanly");

console.log("--- unknown labels fall back");
check(journeyPhilosophyText(compass({ comfortPhilosophy: "Something New", journeyPace: "Odd", restoration: "Odd" })).includes("Each place is chosen for how good it feels to stay in."), "unknown comfort label");
check(journeyPhilosophyText(compass({ journeyPace: "Odd" })).includes("The pace sits in the middle"), "unknown pace uses the balanced sentence");
check(whyThisFitsText(compass({ socialEnergy: "Odd" }), ["A", "B"], 3).includes("roughly equal measure"), "unknown social label uses the balanced sentence");

console.log("--- every combination");
const labels = ["Quiet Exploration", "Balanced Exploration", "Wild Adventure", "Slow Immersion", "Fast Expedition", "Private Escape", "Balanced Connection", "Social Exploration", "Constant Activity", "Balanced Renewal", "Deep Renewal", "Quiet Luxury", "Authentic Luxury", "Comfort Luxury", "Adventure Luxury", "Exclusive Luxury"];
const texts: Array<{ kind: "p" | "w"; text: string }> = [];
for (const restoration of ["Deep Renewal", "Balanced Renewal", "Constant Activity"])
  for (const journeyPace of ["Slow Immersion", "Balanced Exploration", "Fast Expedition"])
    for (const socialEnergy of ["Private Escape", "Balanced Connection", "Social Exploration"])
      for (const comfortPhilosophy of ["Quiet Luxury", "Authentic Luxury", "Comfort Luxury", "Adventure Luxury", "Exclusive Luxury", "Other"])
        for (const [regions, stops] of [[["Laikipia"], 2], [["Laikipia", "Samburu"], 2], [["Laikipia", "Samburu", "Maasai Mara"], 3], [["A", "B", "C"], 4], [["A", "B", "C"], 5]] as Array<[string[], number]>) {
          const c = compass({ restoration, journeyPace, socialEnergy, comfortPhilosophy });
          texts.push({ kind: "p", text: journeyPhilosophyText(c) }, { kind: "w", text: whyThisFitsText(c, regions, stops) });
        }
const all = texts.map((t) => t.text);
check(all.every((t) => t.length >= 200 && t.length <= 700), `every paragraph is 200 to 700 characters (${texts.length} checked, longest ${Math.max(...all.map((t) => t.length))})`);
check(all.every((t) => !/\d/.test(t)), "no digits");
check(all.every((t) => !/\b(?:traveller|traveler)s?\b/i.test(t)), "never says 'the traveler'");
check(all.every((t) => !/\b(?:score|scores|rank\w*|guarantee\w*|database|system|algorithm|AI)\b/i.test(t)), "no technical wording");
check(all.every((t) => !hasInternalWording(t) && !hasPromiseWording(t)), "passes the allowlist filters");
check(all.every((t) => !/\b(?:elephants?|lions?|rhinos?|giraffes?|zebras?|hippos?|wildlife|animals?)\b/i.test(t)), "no wildlife");
check(all.every((t) => t.endsWith(".") && !t.includes("..") && !t.includes("  ")), "clean punctuation");
check(all.every((t) => !labels.some((l) => t.toLowerCase().includes(l.toLowerCase()))), "no compass label is pasted into the text");
check(texts.filter((t) => t.kind === "w").every((t) => /\byour?\b/i.test(t.text)), "why-it-fits always speaks to 'you' or 'your'");
check(journeyPhilosophyText(quiet) === journeyPhilosophyText(quiet) && whyThisFitsText(quiet, ["A", "B"], 3) === whyThisFitsText(quiet, ["A", "B"], 3), "the same input always gives the same text");

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);