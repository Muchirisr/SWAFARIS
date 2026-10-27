// lib/sre/intrigueLine.ts
// Pure. The line that opens a stop's card text in the template (non-AI) path: something to look forward to.
// Decisions (2026-10-25): the lodge's signatureMemory is framed as an invitation ("Imagine watching ..."), which states
// nothing about other guests and promises nothing; the memory is used whole; the cleaned description follows as the
// second sentence unless it is only the "{name} in {region}." fallback.
// Every candidate passes the internal-wording and promise filters. Nothing is invented: the text is the lodge's own.

import { firstSafeSentence, hasInternalWording, hasPromiseWording } from "@/lib/sre/travelerSafeText";

const MIN_MEMORY = 25;
const MAX_MEMORY = 420;
// All lodge memory lines open with an "-ing" word (Watching, Sipping, Stepping ...); "Imagine" only reads well before one.
const GERUND_START = /^[A-Z][a-z]+ing\b/;

/** "Watching a family of elephants cross the swamp." -> "Imagine watching a family of elephants cross the swamp." Null when unusable. */
export function frameMemory(memory: unknown): string | null {
  if (typeof memory !== "string") return null;
  const s = memory.replace(/\s+/g, " ").trim().replace(/[.!?\u2026\s]+$/, "").trim();
  if (s.length < MIN_MEMORY || s.length > MAX_MEMORY || !GERUND_START.test(s)) return null;
  if (hasInternalWording(s) || hasPromiseWording(s)) return null;
  return `Imagine ${s.charAt(0).toLowerCase()}${s.slice(1)}.`;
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
 * when it adds something. With no lead line the cleaned description is returned as it is (which may be the fallback).
 */
export function intrigueLine(fields: IntrigueFields | undefined, description: string, name: string, region: string): string {
  const lead = frameMemory(fields?.memory) ?? firstSafeSentence(fields?.feel);
  if (!lead) return description;
  const isFallback = description === `${name} in ${region}.`;
  if (isFallback || norm(description) === norm(lead)) return lead;
  return `${lead} ${description}`;
}