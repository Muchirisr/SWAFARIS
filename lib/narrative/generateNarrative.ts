// lib/narrative/generateNarrative.ts
// Brief -> prompt -> provider -> validated narrative. NEVER throws: every failure comes back as a
// typed outcome so the caller can fall back to the template text. If the first reply is rejected,
// one repair attempt is made with the validator's reasons appended. The brief and the raw reply are
// not logged here (the brief can contain the traveler's own words).

import type { JourneyNarrative, NarrativeBrief } from "./types";
import { buildNarrativePrompt, type NarrativePrompt } from "./buildPrompt";
import { validateNarrative, type ValidationIssue } from "./validateNarrative";
import type { CompletionClient } from "./providers";

export type NarrativeFailure = "provider_error" | "timeout" | "invalid_output";

export type GenerateOutcome =
  | { ok: true; narrative: JourneyNarrative; attempts: number }
  | {
      ok: false;
      reason: NarrativeFailure;
      attempts: number;
      issues: ValidationIssue[];
      detail: string | null;
      /** The last raw reply, for offline review scripts only. Never log or show this in the app. */
      lastRaw: string | null;
    };

export interface GenerateOptions {
  client: CompletionClient;
  timeoutMs?: number; // per attempt, default 60 000
  maxAttempts?: number; // default 2 (one repair retry), max 3
  otherLodgeNames?: string[]; // lets the validator catch lodges that are not in this journey
}

/** Open models sometimes add chatter or a <think> block around the JSON. Keep only the JSON object. */
export function extractJsonText(raw: string): string {
  let t = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  const a = t.indexOf("{");
  const b = t.lastIndexOf("}");
  return a >= 0 && b > a ? t.slice(a, b + 1) : t;
}

function withRevision(base: NarrativePrompt, issues: ValidationIssue[]): NarrativePrompt {
  const list = issues.slice(0, 12).map((i) => `- ${i.where}: ${i.problem}`).join("\n");
  return {
    ...base,
    user:
      `${base.user}\n\n<revision>\nYour previous reply was rejected for these reasons:\n${list}\n` +
      `Write the whole JSON object again, fixing every point. Same keys, same stops, same order. Output only the JSON.\n</revision>`,
  };
}

export async function generateNarrative(brief: NarrativeBrief, opts: GenerateOptions): Promise<GenerateOutcome> {
  const timeoutMs = opts.timeoutMs ?? 60_000;
  const maxAttempts = Math.max(1, Math.min(opts.maxAttempts ?? 2, 3));
  const base = buildNarrativePrompt(brief);

  let prompt = base;
  let issues: ValidationIssue[] = [];
  let lastRaw: string | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    let raw: string;
    try {
      raw = await opts.client.complete(prompt, ctl.signal);
    } catch (e) {
      const aborted = ctl.signal.aborted || (e as Error)?.name === "AbortError";
      return {
        ok: false,
        reason: aborted ? "timeout" : "provider_error",
        attempts: attempt,
        issues,
        detail: aborted ? `no reply within ${timeoutMs} ms` : e instanceof Error ? e.message : "unknown error",
        lastRaw,
      };
    } finally {
      clearTimeout(timer);
    }

    lastRaw = raw;
    const result = validateNarrative(extractJsonText(raw), brief, { otherLodgeNames: opts.otherLodgeNames });
    if (result.ok && result.narrative) return { ok: true, narrative: result.narrative, attempts: attempt };

    issues = result.issues;
    prompt = withRevision(base, issues);
  }

  return { ok: false, reason: "invalid_output", attempts: maxAttempts, issues, detail: null, lastRaw };
}