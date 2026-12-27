// scripts/experiences-candidates.ts
// Read-only. Reads the lodge files in data/knowledge-base and writes a CANDIDATE list of experiences
// for review (data/experiences/candidates.csv). Changes no lodge file and touches no database.
//   npx tsx scripts/experiences-candidates.ts
// Only words from the approved vocabulary are matched. Words outside it go to a separate "unmapped" file,
// never into the candidates. A sentence that looks like a denial is flagged, not dropped.
import fs from "node:fs";
import path from "node:path";
import { knowledgeBaseLodges } from "../data/knowledge-base";

const OUT_DIR = path.join(process.cwd(), "data", "experiences");

const TYPES: Array<{ code: string; re: RegExp }> = [
  { code: "game_drive", re: /\b(?:game|wildlife|safari) drives?\b/i },
  { code: "night_drive", re: /\bnight (?:game )?drives?\b|\bnocturnal (?:game )?drives?\b|\bnight safaris?\b/i },
  { code: "walking_safari", re: /\bwalking safaris?\b|\bguided (?:nature |bush )?walks?\b|\bnature walks?\b|\bbush walks?\b|\bbird ?walks?\b|\bwalking trails?\b/i },
  { code: "boat_safari", re: /\bboat (?:safaris?|rides?|trips?|cruises?)\b|\bboat-based\b|\blake cruises?\b/i },
  { code: "horse_riding", re: /\bhorse(?:back)? (?:riding|safaris?|rides?)\b|\bhorse-riding\b|\bhorses? for hire\b|\bequestrian\b/i },
  { code: "camel_ride", re: /\bcamel (?:rides?|treks?|trekking|safaris?|walks?)\b/i },
  { code: "cycling", re: /\bcycling\b|\bbicycles?\b|\bbike (?:rides?|tours?)\b|\bmountain bik(?:e|ing)\b/i },
  { code: "scenic_flight", re: /\bhelicopter\b|\bscenic flights?\b|\bflight-?seeing\b/i },
  { code: "rhino_tracking", re: /\brhino (?:tracking|trekking|treks?|sanctuary|conservancy visit)\b|\bsanctuary visits?\b/i },
  { code: "water_sport", re: /\bdhows?\b|\bsnorkel(?:l?ing)?\b|\bscuba\b|\bdiving\b|\bkayak(?:ing|s)?\b|\bcanoe?(?:ing|s)?\b|\bpaddle ?board(?:ing)?\b|\bwater ?sports?\b|\bkite ?surf(?:ing)?\b|\bwindsurf(?:ing)?\b/i },
  { code: "fishing", re: /\bfishing\b|\bangling\b/i },
  { code: "bush_meal", re: /\bbush (?:breakfasts?|dinners?|lunch(?:es)?|brunch(?:es)?)\b|\bsundowners?\b|\bchampagne breakfasts?\b/i },
  { code: "quad_biking", re: /\bquad[- ]?bik(?:e|es|ing)\b/i },
  { code: "spa_wellness", re: /\bmassages?\b|\byoga\b|\bspa (?:treatments?|therapies|therapy|centre|center|menu|services?)\b|\bwellness (?:centre|center|programmes?|programs?)\b/i },
  { code: "swimming", re: /\bswimming\b/i },
  { code: "hiking", re: /\bhik(?:e|es|ing)\b|\bclimbing\b|\btrekking\b/i },
  { code: "golf", re: /\bgolf\b/i },
  { code: "tennis", re: /\btennis\b/i },
  { code: "birding", re: /\bbird ?watching\b|\bbirding\b/i },
  { code: "heritage_visit", re: /\bmuseums?\b|\bheritage (?:site|tour)\b|\bgedi\b|\bruins\b/i },
  { code: "kids_programme", re: /\bkids'? club\b|\bchildren'?s (?:club|programme|program)\b/i },
  { code: "stargazing", re: /\bstar-?gazing\b|\bastronomy\b/i },
  { code: "photography", re: /\bphotograph(?:y|ic) (?:safari|tour|workshop|hide)\b|\bphoto(?:graphy)? hides?\b/i },
  { code: "balloon_flight", re: /\bballoon(?:s|ing)?\b/i },
  { code: "cultural_visit", re: /\b(?:cultural|village|manyatta|community) (?:visits?|tours?|experiences?)\b|\bmaasai (?:village|manyatta)\b/i },
  { code: "conservation_talk", re: /\bconservation (?:talk|programme|program)\b/i },
  { code: "conservation_experience", re: /\bconservation (?:experience|project)\b|\banti-?poaching\b/i },
  { code: "lodge_wildlife_viewing", re: /\bwater ?holes?\b|\bsalt licks?\b|\bviewing (?:hide|deck|platform)\b/i },
  { code: "park_excursion", re: /\bmzima springs\b|\bpoacher'?s lookout\b/i },
  { code: "zip_line", re: /\bzip[- ]?lin(?:e|es|ing)\b/i },
  { code: "farm_visit", re: /\b(?:flower|dairy) farm(?: visits?| tours?)?\b|\bcow milking\b/i },
  { code: "yoga", re: /\byoga\b/i },
  { code: "sleep_out", re: /\bsleep-?outs?\b|\bfly camping\b|\bstar ?beds?\b/i },
];

// Facilities are on-site amenities rather than outings. Kept as types (founder: "they're all activities") but labelled.
const FACILITY = new Set(["swimming", "golf", "tennis", "kids_programme", "spa_wellness"]);

// Words not in the vocabulary. Reported, never added. (Those the founder accepted on 2026-12-27 moved into TYPES.)
const UNMAPPED: Array<{ term: string; re: RegExp }> = [
  { term: "cooking class", re: /\bcooking (?:class(?:es)?|demonstrations?|lessons?)\b/i },
];

// Where the sentence sits decides what it can mean. Partner-place and transfer text is NOT an offering at the lodge.
function appliesTo(field: string): string {
  const root = field.split(/[.[]/)[0];
  const last = field.replace(/\[\d+\]/g, "").split(".").pop() ?? "";
  if (root === "pairings" || root === "pairsWellWith") return "elsewhere_pairing";
  if (last === "whatShouldComeBefore" || last === "whatShouldComeAfter" || last === "emotionalTransitionRationale" || last === "recommendedPositionNote") return "elsewhere_pairing";
  if (last === "transferTime" || last === "operationalLimitations" || last === "recommendConditions") return "logistics_or_limits";
  if (field.includes("mismatchConditions")) return "logistics_or_limits";
  if (field.includes(".reasoning")) return "match_reasoning";
  return "at_lodge";
}

const NEGATION = /\b(?:no|not|without|unavailable|does not|doesn't|do not|don't|cannot|can't|lacks?|lacking|never|prohibited|restricted|restricts|restricting|limited|only)\b/i;
const OFFER = /\b(?:offers?|offered|offering|available|includes?|included|provides?|provided|arrang(?:e|ed|es)|organi[sz]ed|guided|on request|can be|complimentary|daily|twice-daily|run by|operates?|conducted|organises)\b/i;

type Hit = { lodge: string; region: string; field: string; text: string };
const seen = new Set<string>();
const hits: Hit[] = [];

function sentences(s: string): string[] {
  return s.replace(/\s+/g, " ").split(/(?<=[.!?;])\s+(?=[A-Z"(])/).map((x) => x.trim()).filter(Boolean);
}

function walk(node: unknown, p: string, lodge: string, region: string): void {
  if (typeof node === "string") {
    for (const sent of sentences(node)) hits.push({ lodge, region, field: p, text: sent });
  } else if (Array.isArray(node)) {
    node.forEach((x, i) => walk(x, `${p}[${i}]`, lodge, region));
  } else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (k === "rawSourceJson") continue; // placeholder in most files; not a source we can quote line by line
      walk(v, p ? `${p}.${k}` : k, lodge, region);
    }
  }
}

function csv(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function programmeName(sentence: string, match: string): string {
  // A quoted name that contains the matched word, else a run of 2 to 6 Capitalised words containing it.
  const q = sentence.match(/["“]([^"”]{4,70})["”]/g)?.map((x) => x.slice(1, -1)).find((x) => x.toLowerCase().includes(match.toLowerCase().split(" ").pop()!));
  if (q) return q;
  const caps = sentence.match(/(?:[A-Z][\w'’&-]*\s+){0,4}[A-Z][\w'’&-]*/g) ?? [];
  const m = match.toLowerCase();
  const c = caps.find((x) => x.trim().split(/\s+/).length >= 2 && x.toLowerCase().includes(m.split(" ").pop()!));
  return c ? c.trim() : "";
}

for (const l of knowledgeBaseLodges as Array<Record<string, unknown>>) {
  const id = String(l.id ?? "");
  const region = String(l.region ?? "");
  walk(l, "", id, region);
}

const rows: string[] = ["lodge_id,region,type_code,matched_text,programme_name_as_written,kind,applies_to,confidence,possible_denial,source_field,source_text,offering_mode,status"];
const unmapped: string[] = ["lodge_id,term,source_field,source_text"];
const perType = new Map<string, number>();
const perApplies = new Map<string, number>();
const lodgesAtLodge = new Set<string>();
const lodgesWithAny = new Set<string>();
let deny = 0;

for (const h of hits) {
  if (h.text.length < 8) continue;
  for (const t of TYPES) {
    const m = h.text.match(t.re);
    if (!m) continue;
    const key = `${h.lodge}|${t.code}|${h.text.toLowerCase().slice(0, 160)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const denial = NEGATION.test(h.text);
    const conf = OFFER.test(h.text) && !denial ? "explicit" : "mention";
    if (denial) deny++;
    const ap = appliesTo(h.field);
    perApplies.set(ap, (perApplies.get(ap) ?? 0) + 1);
    if (ap === "at_lodge" || ap === "match_reasoning") lodgesAtLodge.add(h.lodge);
    perType.set(t.code, (perType.get(t.code) ?? 0) + 1);
    lodgesWithAny.add(h.lodge);
    rows.push([h.lodge, h.region, t.code, m[0], programmeName(h.text, m[0]), FACILITY.has(t.code) ? "facility" : "activity", appliesTo(h.field), conf, denial ? "yes" : "no", h.field,
      h.text.length > 420 ? h.text.slice(0, 417) + "..." : h.text, "unknown", "provisional"].map(csv).join(","));
  }
  for (const u of UNMAPPED) {
    if (u.re.test(h.text)) {
      const key = `U|${h.lodge}|${u.term}|${h.text.toLowerCase().slice(0, 160)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      unmapped.push([h.lodge, u.term, h.field, h.text.length > 300 ? h.text.slice(0, 297) + "..." : h.text].map(csv).join(","));
    }
  }
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "candidates.csv"), rows.join("\n") + "\n", "utf8");
fs.writeFileSync(path.join(OUT_DIR, "unmapped-terms.csv"), unmapped.join("\n") + "\n", "utf8");

const total = (knowledgeBaseLodges as unknown[]).length;
console.log(`Lodge files read: ${total}`);
console.log(`Candidate rows: ${rows.length - 1} (possible denials: ${deny})`);
console.log(`Lodges with at least one candidate: ${lodgesWithAny.size} of ${total}`);
for (const [k, v] of [...perType.entries()].sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v}`);
for (const [k, v] of perApplies) console.log(`  applies_to ${k}: ${v}`);
console.log(`Lodges with a candidate that sits in the lodge's own text or match reasoning: ${lodgesAtLodge.size} of ${total}`);
console.log(`Unmapped-term rows: ${unmapped.length - 1}`);
