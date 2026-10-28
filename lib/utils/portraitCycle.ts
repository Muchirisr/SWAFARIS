// lib/utils/portraitCycle.ts
// Pure logic for the two-portrait identity image: which variants are usable, and which one comes next.

export type Missing = [boolean, boolean];

/** Indexes (0 = female, 1 = male) of the portraits that have not failed to load. */
export function usableVariants(missing: Missing): number[] {
  return [0, 1].filter((i) => !missing[i]);
}

/** The portrait to show after `current`. With fewer than two usable portraits there is nothing to switch to. */
export function nextVariant(current: number, missing: Missing): number {
  const usable = usableVariants(missing);
  if (usable.length < 2) return usable[0] ?? current;
  return usable.find((i) => i !== current) ?? current;
}

/** The auto-shift runs only with two usable portraits, no manual choice and no reduced-motion setting. */
export function shouldAutoShift(missing: Missing, manual: boolean, reducedMotion: boolean): boolean {
  return usableVariants(missing).length === 2 && !manual && !reducedMotion;
}