// lib/narrative/validateNarrative.ts
// Pure function: checks a model reply against the brief. Never trusts the model.
// ok === false means the caller must fall back to the template text.
// `narrative` is returned whenever the SHAPE is valid, so a reviewer can still read a rejected draft.

import { journeyNarrativeSchema, type JourneyNarrative, type NarrativeBrief } from "./types";

export interface ValidationIssue { where: string; problem: string }
export interface ValidationResult { ok: boolean; issues: ValidationIssue[]; narrative: JourneyNarrative | null }

const BANNED: Array<[RegExp, string]> = [
  [/\bscor(?:e|es|ed|ing)\b/i, "mentions a score"],
  [/\bdatabase\b/i, "mentions the database"],
  [/\balgorithm\w*/i, "mentions an algorithm"],
  [/\b(?:AI|A\.I\.|LLM|chatbot)\b/, "mentions AI"],
  [/\b(?:our|the) (?:system|engine|model)\b/i, "mentions the system"],
  [/\bmatching engine\b/i, "mentions the matching engine"],
  [/\brank(?:ed|ing|ings)?\b/i, "mentions ranking"],
  [/%/, "contains a percentage"],
  [/\b\d+(?:\.\d+)?\s*\/\s*(?:10|100)\b/, "contains a rating out of ten or a hundred"],
  [/\bout of (?:10|100)\b/i, "contains a rating out of ten or a hundred"],
  [/\b\d+(?:\.\d+)?\s*(?:-|–|to)?\s*(?:\d+(?:\.\d+)?\s*)?(?:hours?|hrs?)\b/i, "gives an exact driving time"],
  [/\b\d+(?:\.\d+)?h\b/i, "gives an exact driving time"],
  [/\b(?:one|two|three|four|five|six|seven|eight|nine|ten)(?:\s+and a half)?\s+hours?\b/i, "gives an exact driving time"],
  [/\b\d+(?:\.\d+)?\s*(?:km|kilomet(?:er|re)s?|miles?)\b/i, "gives an exact distance"],
  [/\bcortisol\b|\bhormon\w*|\bserotonin\b|\bdopamine\b|\bnervous system\b|\bblood pressure\b|\bheart rate\b|\bscientifically\b|\bclinically\b|\bproven to\b/i, "makes a health or science claim"],
  [/\bguarantee\w*/i, "promises or guarantees something"],
  [
    /\byou(?:'ll|\u2019ll| will)\b[^.!?]{0,140}\b(?:elephants?|giraffes?|lions?|leopards?|cheetahs?|rhinos?|zebras?|buffalos?|buffaloes|hippos?|wildlife|predators?|animals?)\b/i,
    "promises a wildlife sighting (use 'you may' or 'guests often')",
  ],
  [/\b(?:the|this|a|an) (?:traveller|traveler)s?\b/i, "refers to the traveler in the third person (speak to 'you')"],
];

/** The old template lines. They must never come back. */
const STOCK = [
  "supports the recovery your journey calls for",
  "fits the emotional intention behind your journey",
  "offers a solid, well-rounded experience",
  "discovering kenya's landscapes and rhythms",
  "the moment your journey reaches its emotional height",
  "space to process and restore before the journey closes",
  "creating the memory that will stay with you",
  "creating comfort and psychological safety as your journey begins",
  "traveler profile",
];

/** Specific animals. Generic words (wildlife, animals) are deliberately not here: "your interest in wildlife" is fine. */
const SPECIES = /\b(?:elephants?|giraffes?|lions?|lionesses?|leopards?|cheetahs?|rhinos?|rhinoceros(?:es)?|zebras?|buffalos?|buffaloes|hippos?|hippopotam(?:us|uses|i)|wildebeest|gazelles?|antelopes?|impalas?|predators?|crocodiles?|flamingos?)\b/i;
const HEDGE = /\b(?:may|might|can|could|often|sometimes|usually|typically|occasionally|chance|possible|possibly|likely|tend|tends|at times)\b|if you(?:'re| are)? lucky|some mornings|many mornings/i;
const SECOND_PERSON = /\byou(?:r|rs|rself|'re|'ll|'ve|\u2019re|\u2019ll|\u2019ve)?\b/i;
const NUMBER = /\d[\d,]*(?:\.\d+)?/g;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const numbersIn = (t: string): string[] => (t.match(NUMBER) ?? []).map((x) => x.replace(/[,.]+$/, ""));
const sentencesOf = (t: string): string[] => t.match(/[^.!?]+[.!?]*/g) ?? [t];

function textsOf(n: JourneyNarrative): Array<{ where: string; text: string }> {
  const out: Array<{ where: string; text: string }> = [
    { where: "journeyPhilosophy", text: n.journeyPhilosophy },
    { where: "whyThisFits", text: n.whyThisFits },
  ];
  if (n.travelerNote) out.push({ where: "travelerNote", text: n.travelerNote });
  n.stops.forEach((s, i) => {
    out.push({ where: `stops.${i}.actLine`, text: s.actLine });
    out.push({ where: `stops.${i}.timelinePurpose`, text: s.timelinePurpose });
    out.push({ where: `stops.${i}.timelineDetail`, text: s.timelineDetail });
    out.push({ where: `stops.${i}.cardReason`, text: s.cardReason });
    s.whySelected.forEach((b, j) => out.push({ where: `stops.${i}.whySelected.${j}`, text: b }));
  });
  return out;
}

const needsSecondPerson = (where: string) => where === "journeyPhilosophy" || where === "whyThisFits" || /^stops\.\d+\.cardReason$/.test(where);

/** Removes lodge names (and their name without a trailing "Lodge", "Camp", ...) so "Elephant Camp" is not read as a sighting. */
function stripNames(text: string, names: string[]): string {
  let out = text;
  for (const name of names) {
    const base = name.replace(/\s+(?:lodge|camp|hotel|resort|cottages?|house|villa|retreat|spa|suites|safari)\b.*$/i, "").trim();
    for (const variant of new Set([name, base])) {
      if (variant.length >= 3) out = out.split(new RegExp(escapeRe(variant), "gi")).join(" ");
    }
  }
  return out;
}

/** The traveler's own type labels, read from the brief ("Burned-Out Executives", ...), as patterns that also match singular and plural. */
function typeLabelPatterns(brief: NarrativeBrief): RegExp[] {
  const fact = brief.traveler.facts.find((f) => f.id === "T.type");
  const m = fact?.text.match(/Primary traveler type:\s*(.+?)\.\s*Secondary:\s*(.+?)\.\s*Finer type:\s*(.+?)\.?\s*$/);
  if (!m) return [];
  const patterns: RegExp[] = [];
  for (const label of [m[1], m[2], m[3]]) {
    const words = label.trim().replace(/s$/i, "").split(/[-\s]+/).filter(Boolean);
    if (words.join("").length < 4) continue;
    patterns.push(new RegExp(`\\b${words.map(escapeRe).join("[-\\s]+")}s?\\b`, "i"));
  }
  return patterns;
}

const firstWords = (s: string, n = 5) => s.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(Boolean).slice(0, n).join(" ");

const valueAt = (root: unknown, path: ReadonlyArray<PropertyKey>): unknown =>
  path.reduce<unknown>((cur, key) => (cur !== null && typeof cur === "object" ? (cur as Record<string, unknown>)[String(key)] : undefined), root);

/** A shape problem in words a repair attempt can act on: length errors say how long the text is and what the limit is. */
function shapeProblem(issue: { code: string; path: PropertyKey[]; message: string; maximum?: unknown; minimum?: unknown }, data: unknown): string {
  const value = valueAt(data, issue.path);
  if (typeof value === "string" && issue.code === "too_big") {
    return `shape: too long: ${value.length} characters, maximum ${String(issue.maximum)}. Shorten it.`;
  }
  if (typeof value === "string" && issue.code === "too_small") {
    return `shape: too short: ${value.length} characters, minimum ${String(issue.minimum)}. Lengthen it.`;
  }
  return `shape: ${issue.message}`;
}

export function validateNarrative(
  raw: unknown,
  brief: NarrativeBrief,
  opts: { otherLodgeNames?: string[] } = {}
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const add = (where: string, problem: string) => issues.push({ where, problem });

  // 1. parse (tolerate a markdown fence around the JSON)
  let data: unknown = raw;
  if (typeof raw === "string") {
    const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    try { data = JSON.parse(cleaned); }
    catch { return { ok: false, issues: [{ where: "output", problem: "output is not valid JSON" }], narrative: null }; }
  }

  // 2. shape and lengths
  const parsed = journeyNarrativeSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      narrative: null,
      issues: parsed.error.issues.map((i) => ({
        where: i.path.map(String).join(".") || "output",
        problem: shapeProblem(i as unknown as { code: string; path: PropertyKey[]; message: string; maximum?: unknown; minimum?: unknown }, data),
      })),
    };
  }
  const n = parsed.data;

  // 3. the lodges: same stops, same order, nothing added or dropped
  const expected = brief.stops.map((s) => s.lodgeId);
  if (n.stops.length !== expected.length) add("stops", `stop count differs: expected ${expected.length}, got ${n.stops.length}`);
  n.stops.forEach((s, i) => {
    if (expected[i] !== undefined && s.lodgeId !== expected[i]) add(`stops.${i}.lodgeId`, `wrong lodge or order: expected ${expected[i]} here`);
  });

  // 4. grounding: every cited fact id must exist and be allowed here; one traveler anchor, one stop anchor
  const idsOf = (facts: { id: string }[]) => facts.map((f) => f.id);
  const travelerIds = idsOf(brief.traveler.facts);
  const routeIds = idsOf(brief.route.facts);
  n.stops.forEach((s, i) => {
    const own = brief.stops[i];
    if (!own) return;
    const allowed = new Set<string>([...travelerIds, ...routeIds, ...idsOf(own.facts)]);
    for (const nb of [brief.stops[i - 1], brief.stops[i + 1]]) if (nb) idsOf(nb.facts).forEach((id) => allowed.add(id)); // neighbours, for continuity
    for (const id of s.usedFacts) if (!allowed.has(id)) add(`stops.${i}.usedFacts`, `cites unknown fact id "${id}"`);
    if (!s.usedFacts.some((id) => id.startsWith("T."))) add(`stops.${i}.usedFacts`, "must cite at least one fact about the traveler (T.*)");
    if (!s.usedFacts.some((id) => id.startsWith(`${own.key}.`))) add(`stops.${i}.usedFacts`, `must cite at least one fact about this stop (${own.key}.*)`);
  });

  // 5. wording: nothing technical, no invented figures, no health claims, certain sightings or type labels,
  //    none of the old stock lines, no foreign lodges, and the traveler is spoken to as "you"
  const texts = textsOf(n);
  const routeNames = brief.stops.map((s) => s.name.toLowerCase());
  const labelPatterns = typeLabelPatterns(brief);
  const factNumbers = new Set<string>();
  for (const f of [...brief.traveler.facts, ...brief.route.facts, ...brief.stops.flatMap((s) => s.facts)]) {
    for (const num of numbersIn(f.text)) factNumbers.add(num);
  }
  const stopNames = brief.stops.map((s) => s.name);

  for (const { where, text } of texts) {
    for (const [re, msg] of BANNED) if (re.test(text)) add(where, msg);

    for (const re of labelPatterns) {
      const m = text.match(re);
      if (m) add(where, `refers to the traveler by type label ("${m[0]}"): speak about their situation and say 'you'`);
    }

    const low = text.toLowerCase();
    for (const s of STOCK) if (low.includes(s)) add(where, `uses stock wording: "${s}"`);
    for (const other of opts.otherLodgeNames ?? []) {
      const o = other.toLowerCase();
      if (o.length < 4 || routeNames.some((r) => r.includes(o) || o.includes(r))) continue;
      if (low.includes(o)) add(where, `mentions a lodge that is not in this journey (${other})`);
    }

    for (const num of new Set(numbersIn(text))) {
      if (!factNumbers.has(num)) add(where, `uses a figure that is not in the facts ("${num}")`);
    }

    for (const sentence of sentencesOf(stripNames(text, stopNames))) {
      if (SPECIES.test(sentence) && !HEDGE.test(sentence)) {
        add(where, `states wildlife as certain ("${sentence.trim().slice(0, 70)}"): hedge it with may, often or sometimes`);
      }
    }

    if (needsSecondPerson(where) && !SECOND_PERSON.test(text)) add(where, "does not speak to the traveler (use 'you' or 'your')");
  }

  // 6. specificity: nothing repeated across stops
  const seen = new Map<string, number>();
  n.stops.forEach((s, i) => {
    for (const b of s.whySelected) {
      const k = b.toLowerCase().replace(/\s+/g, " ").trim();
      if (seen.has(k) && seen.get(k) !== i) add(`stops.${i}.whySelected`, "repeats a line used on another stop");
      seen.set(k, i);
    }
  });
  const openers = new Map<string, number>();
  n.stops.forEach((s, i) => {
    const k = firstWords(s.cardReason);
    if (openers.has(k) && openers.get(k) !== i) add(`stops.${i}.cardReason`, "opens like another stop's card reason");
    openers.set(k, i);
  });

  // 7. things the traveler must be told honestly
  if (brief.route.noteRequired && !n.travelerNote) add("travelerNote", "travelerNote is required here (budget or pacing note) but is null");
  if (!brief.route.noteRequired && n.travelerNote) add("travelerNote", "travelerNote must be null when there is nothing to disclose");
  if (brief.route.mustMentionGatewayNight && n.stops[0]) {
    const s = n.stops[0];
    if (!/\b(?:night|nights|overnight)\b/i.test(`${s.timelinePurpose} ${s.timelineDetail} ${s.cardReason}`)) {
      add("stops.0", "the first stop must mention the one-night gateway stay in Nairobi");
    }
  }

  return { ok: issues.length === 0, issues, narrative: n };
}