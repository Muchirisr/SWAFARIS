// lib/journey/pacing.ts
// How long the two "moment" screens hold a traveler, in one place. Both screens can also be skipped with a tap.
// Why they exist at all: showing specific work in progress makes a wait feel worth it (Buell and Norton, 2011).
// Why they can be skipped: a traveler who is ready should never be held. Check: scripts/path-pacing-check.ts.

/** The processing screen shows each line this long. There are four lines. */
export const PROCESSING_STAGE_MS = 1300;
/** The reveal screen changes from its first line to its second after this long. */
export const REVEAL_LINE_ONE_MS = 2200;
/** The reveal screen shows the traveler's identity after this long (unless they tap sooner). */
export const REVEAL_CONTENT_MS = 4600;

/** A timer or a tap may only move a screen FORWARD. Without this, a late timer would pull a skipped screen back. */
export function atLeast(current: number, target: number): number {
  return Math.max(current, target);
}