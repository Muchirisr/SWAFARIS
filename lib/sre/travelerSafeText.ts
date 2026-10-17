// lib/sre/travelerSafeText.ts
// The ALLOWLIST of knowledge-base copy that may reach a traveler's screen in the template (non-AI) path.
// Lodge fields such as bestUsedFor, lessSuitableFor, journeyPositionNote and most of whyChosen are written for
// administrators and for matching: they name other traveler types and use internal vocabulary, so they are
// never shown as they are. Allowed here: the lodge's setting (ecosystem) and ONE description sentence that
// passes the internal-wording filter.
// Standing rule (2026-10-17): traveler-facing text comes only from the validated AI narrative or from this allowlist.

const INTERNAL = new RegExp(
  [
    "scores?", "database", "system", "tiers?", "ontology", "archetypes?", "personas?", "swafaris",
    "transformation goal", "uhnw", "requires_verification", "price[- ]guide", "midpoint",
    "opening immersion", "adventure peak", "safari climax", "mid-journey transition", "grand finale", "recovery reset",
  ].map((w) => `\\b${w}\\b`).join("|"),
  "i"
);

/** True when the text contains vocabulary that belongs to the platform's internals, not to a traveler's screen. */
export const hasInternalWording = (text: string): boolean => INTERNAL.test(text);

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
 * The first sentence of the lodge's own description that is free of internal wording, with exactly one closing
 * period. Falls back to "{name} in {region}." when no sentence qualifies.
 */
export function safeDescription(whyChosen: unknown, name: string, region: string): string {
  const text = typeof whyChosen === "string" ? whyChosen.replace(/\s+/g, " ").trim() : "";
  const sentences = text.match(/[^.!?]+[.!?]*/g) ?? [];
  for (const raw of sentences) {
    const s = raw.trim().replace(/[.!?]+$/, "").trim();
    if (s.length < 25 || /^[a-z]/.test(s) || INTERNAL.test(s)) continue;
    return `${s}.`;
  }
  return `${name} in ${region}.`;
}