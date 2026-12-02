// lib/narrative/formatArc.ts
// The JSE's emotionalArc is a list of steps (types/jse.ts: string[]); the brief wants one sentence fragment.
// Accepts either shape and returns null when there is nothing to say.

export function formatEmotionalArc(arc: unknown): string | null {
  if (typeof arc === "string") return arc.trim() || null;
  if (Array.isArray(arc)) {
    const steps = arc.filter((s): s is string => typeof s === "string" && s.trim().length > 0).map((s) => s.trim());
    return steps.length ? steps.join(", then ") : null;
  }
  return null;
}