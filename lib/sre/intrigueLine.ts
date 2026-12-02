// lib/sre/intrigueLine.ts
// Pure. The line that opens a stop's card text in the template (non-AI) path: something to look forward to.
// Decisions (2026-10-25): the lodge's signatureMemory is framed as an invitation, which states nothing about other
// guests and promises nothing; the memory is used whole.
// Decisions (2026-10-28): the frame rotates by stop position ("Imagine", "Picture", "Look forward to"), and the cleaned
// description follows as a second sentence only when the whole text stays under 400 characters and the description is
// not just the "{name} in {region}." fallback.
// Every candidate passes the internal-wording and promise filters. Nothing is invented: the text is the lodge's own.

import { firstSafeSentence, hasInternalWording, hasPromiseWording } from "@/lib/sre/travelerSafeText";

const MIN_MEMORY = 25;
const MAX_MEMORY = 420;
export const MAX_CARD_TEXT = 400;
// All lodge memory lines open with an "-ing" word (Watching, Sipping, Stepping ...); every frame only reads well before one.
const GERUND_START = /^[A-Z][a-z]+ing\b/;
export const FRAMES = ["Imagine", "Picture", "Look forward to"] as const;

const frameFor = (index: number): string => FRAMES[((Math.trunc(index) % FRAMES.length) + FRAMES.length) % FRAMES.length];

/** "Watching a family of elephants cross the swamp." -> "Imagine watching a family of elephants cross the swamp." Null when unusable. */
export function frameMemory(memory: unknown, index = 0): string | null {
  if (typeof memory !== "string") return null;
  const s = memory.replace(/\s+/g, " ").trim().replace(/[.!?\u2026\s]+$/, "").trim();
  if (s.length < MIN_MEMORY || s.length > MAX_MEMORY || !GERUND_START.test(s)) return null;
  if (hasInternalWording(s) || hasPromiseWording(s)) return null;
  return `${frameFor(Number.isFinite(index) ? index : 0)} ${s.charAt(0).toLowerCase()}${s.slice(1)}.`;
}

/** Where a card's lead line comes from, for audits. */
export type IntrigueSource = "memory" | "feel" | "description" | "fallback";

export interface IntrigueFields {
  memory?: string;
  feel?: string;
}

const norm = (s: string) => s.toLowerCase().replace(/[.!?\s]+$/, "");

export function intrigueSource(fields: IntrigueFields | undefined, description: string, name: string, region: string): IntrigueSource {
  if (frameMemory(fields?.memory)) return "memory";
  if (firstSafeSentence(fields?.feel)) return "feel";
  return description === `${name} in ${region}.` ? "fallback" : "description";
}

/**
 * The card text: lead line (framed memory, else a safe sentence of the emotional feel), then the cleaned description
 * when it adds something and the total stays under MAX_CARD_TEXT characters. With no lead line the cleaned description
 * is returned as it is (which may be the fallback).
 */
export function intrigueLine(fields: IntrigueFields | undefined, description: string, name: string, region: string, index = 0): string {
  const lead = frameMemory(fields?.memory, index) ?? firstSafeSentence(fields?.feel);
  if (!lead) return description;
  const isFallback = description === `${name} in ${region}.`;
  if (isFallback || norm(description) === norm(lead)) return lead;
  const combined = `${lead} ${description}`;
  return combined.length < MAX_CARD_TEXT ? combined : lead;
}