// lib/sre/travelerSafeText.ts
// The ALLOWLIST of knowledge-base copy that may reach a traveler's screen in the template (non-AI) path.
// Lodge fields such as bestUsedFor, lessSuitableFor, journeyPositionNote and most of whyChosen are written for
// administrators and for matching: they name other traveler types and use internal vocabulary, so they are
// never shown as they are. Allowed here: the lodge's setting (ecosystem) and ONE description sentence that
// passes the internal-wording filter.
// Standing rule (2026-10-17): traveler-facing text comes only from the validated AI narrative or from this allowlist.
// Decision (2026-10-25, option A): the lodge's generic role ("..., positioned as a recovery stop") is cut from the
// description, and whole "X is the reference example for ..." sentences are never shown. The role of a stop for THIS
// traveler and THIS itinerary position is written separately, not taken from the lodge's generic positioning.
// Standing rule 3 (never promise wildlife sightings): sentences with guarantee wording are never shown.
// Decision (2026-10-28, option A): trailing audience/role clauses (", making it ...", ", ideal for ...") are cut and
// sentences about itinerary role ("entry point", "anchor", "finale", ...) are skipped.

const INTERNAL = new RegExp(
  [
    "scores?", "database", "system", "(?<!multi-)tiers?", "ontology", "archetypes?", "personas?", "swafaris",
    "transformation goal", "uhnw", "requires_verification", "price[- ]guide", "midpoint",
    "opening immersion", "adventure peak", "safari climax", "mid-journey transition", "grand finale", "recovery reset",
  ].map((w) => `\\b${w}\\b`).join("|"),
  "i"
);

/** True when the text contains vocabulary that belongs to the platform's internals, not to a traveler's screen. */
export const hasInternalWording = (text: string): boolean => INTERNAL.test(text);

// Wording that promises an outcome (for example a sighting). Traveler text may hedge ("may", "often"), never guarantee.
const PROMISE = /\bguarantee[ds]?\b|\b(?:sure|certain) to (?:see|spot|find)\b/i;

/** True when the text promises or guarantees an outcome, which traveler-facing text must never do. */
export const hasPromiseWording = (text: string): boolean => PROMISE.test(text);

// Admin-voice patterns in lodge descriptions (see the 2026-10-25 data check).
const REFERENCE_EXAMPLE = /\breference example for\b/i;
const STARTS_WITH_ROLE = /^positioned as\b/i;
const ROLE_CLAUSE = /,?\s+positioned as\b.*$/i;
// A trailing clause about who the lodge is for or what role it plays (", making it an efficient entry point ...").
const AUDIENCE_CLAUSE = /,\s+(?:making it|serving as|ideal for|perfect for|designed for)\b.*$/i;
// A sentence whose job is to state the lodge's generic role in a journey ("the chapter built to front-load excitement").
const GENERIC_ROLE = /\b(?:chapter|stop|stay|anchor) (?:built|designed|meant) to\b/i;
// Itinerary-role vocabulary: a sentence containing it describes the lodge's job in a route, not the lodge.
const ITINERARY_ROLE = /\b(?:entry point|landing pad|anchor|finale|itinerary|breakpoint|transit)\b/i;

/**
 * Cuts the lodge's generic role clause from one sentence: from ", positioned as" (or " positioned as") to the end,
 * and a trailing audience clause (", making it ...", ", ideal for ..."), then tidies a dangling comma, dash or
 * conjunction. "positioned 2 km from the gate" is not a role clause and stays.
 * The input is one sentence without its closing punctuation; the result has none either.
 */
export function stripRoleClause(sentence: string): string {
  return sentence
    .replace(ROLE_CLAUSE, "")
    .replace(AUDIENCE_CLAUSE, "")
    .replace(/[\s,;:\u2014\u2013-]+$/, "")
    .replace(/\s+(and|or|but|with|while)$/i, "")
    .replace(/[\s,;:\u2014\u2013-]+$/, "")
    .trim();
}

/** "Semi-arid wilderness / Acacia scrubland" -> "Semi-arid wilderness · Acacia scrubland". Null when nothing usable remains. */
export function settingLine(ecosystem: unknown): string | null {
  if (typeof ecosystem !== "string") return null;
  const seen = new Set<string>();
  const parts = ecosystem
    .split(/\s*[\/;]\s*/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && p.length <= 80 && !INTERNAL.test(p))
    .filter((p) => {
      const key = p.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 4);
  return parts.length ? parts.join(" · ") : null;
}

/**
 * The first sentence of a lodge text that is safe for a traveler's screen, with exactly one closing period, or null
 * when no sentence qualifies. Sentences saying "reference example for" or starting with "Positioned as" are skipped;
 * a trailing "positioned as ..." role clause or audience clause is cut; sentences with internal wording, promises,
 * a generic role statement or itinerary-role vocabulary are skipped.
 */
export function firstSafeSentence(text: unknown): string | null {
  const t = typeof text === "string" ? text.replace(/\s+/g, " ").trim() : "";
  const sentences = t.match(/[^.!?]+[.!?]*/g) ?? [];
  for (const raw of sentences) {
    const original = raw.trim().replace(/[.!?]+$/, "").trim();
    if (REFERENCE_EXAMPLE.test(original) || STARTS_WITH_ROLE.test(original)) continue;
    const s = stripRoleClause(original);
    if (s.length < 25 || /^[a-z]/.test(s) || INTERNAL.test(s) || PROMISE.test(s) || GENERIC_ROLE.test(s) || ITINERARY_ROLE.test(s)) continue;
    return `${s}.`;
  }
  return null;
}

/** The first safe sentence of the lodge's own description, or "{name} in {region}." when no sentence qualifies. */
export function safeDescription(whyChosen: unknown, name: string, region: string): string {
  return firstSafeSentence(whyChosen) ?? `${name} in ${region}.`;
}