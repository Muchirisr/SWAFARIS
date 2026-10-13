// lib/narrative/providers.ts
// SERVER-ONLY. Provider adapters and configuration for the narrative layer.
// The rest of lib/narrative never knows which provider is in use: it only sees a CompletionClient.
// Secrets: the API key is read from the environment here and nowhere else. It is never logged,
// never placed in an error message, and never sent anywhere except the provider's own endpoint.

import type { NarrativePrompt } from "./buildPrompt";

export type ProviderName = "nvidia" | "anthropic";

export interface ProviderConfig {
  provider: ProviderName;
  model: string;
  apiKey: string;
  baseUrl: string;
  timeoutMs: number;
  maxTokens: number;
  /** Minimum gap between call starts (calls are also made one at a time). 0 = no throttling. */
  minGapMs: number;
  /** Receive the reply as a stream (server-sent events) instead of waiting for it whole. Long silent
   *  requests are often cut by networks; a stream keeps bytes flowing. Absent/false = single response. */
  stream?: boolean;
}

export interface CompletionClient {
  complete(prompt: NarrativePrompt, signal: AbortSignal): Promise<string>;
}

export class ProviderError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "ProviderError";
  }
}

// ---------------------------------------------------------------- configuration

export type NarrativeConfigState =
  | { status: "disabled" }
  | { status: "blocked"; reason: string }
  | { status: "misconfigured"; reason: string }
  | { status: "ready"; config: ProviderConfig };

const KEY_VAR: Record<ProviderName, string> = { nvidia: "NVIDIA_API_KEY", anthropic: "ANTHROPIC_API_KEY" };
const DEFAULT_BASE: Record<ProviderName, string> = {
  nvidia: "https://integrate.api.nvidia.com/v1",
  anthropic: "https://api.anthropic.com/v1",
};

const positive = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

/**
 * Reads the narrative settings. Reasons only ever name variables, never their values.
 *   NARRATIVE_ENABLED=true            (anything else = off)
 *   NARRATIVE_PROVIDER=nvidia|anthropic
 *   NARRATIVE_MODEL=<model id>
 *   NVIDIA_API_KEY / ANTHROPIC_API_KEY
 *   optional: NARRATIVE_BASE_URL (https only), NARRATIVE_TIMEOUT_MS, NARRATIVE_MAX_TOKENS,
 *             NARRATIVE_STREAM=false (NVIDIA streams by default)
 */
export function loadNarrativeConfig(env: Record<string, string | undefined> = process.env): NarrativeConfigState {
  if (env.NARRATIVE_ENABLED !== "true") return { status: "disabled" };

  const provider = env.NARRATIVE_PROVIDER;
  if (provider !== "nvidia" && provider !== "anthropic") {
    return { status: "misconfigured", reason: 'NARRATIVE_PROVIDER must be "nvidia" or "anthropic"' };
  }
  if (provider === "nvidia" && env.NODE_ENV === "production") {
    return { status: "blocked", reason: "The NVIDIA free-tier key is for testing only and is never used in production builds." };
  }

  const model = env.NARRATIVE_MODEL?.trim();
  if (!model) return { status: "misconfigured", reason: "NARRATIVE_MODEL is not set" };

  const apiKey = env[KEY_VAR[provider]]?.trim();
  if (!apiKey) return { status: "misconfigured", reason: `${KEY_VAR[provider]} is not set` };

  const baseUrl = (env.NARRATIVE_BASE_URL?.trim() || DEFAULT_BASE[provider]).replace(/\/+$/, "");
  if (!/^https:\/\//.test(baseUrl)) return { status: "misconfigured", reason: "NARRATIVE_BASE_URL must start with https://" };

  return {
    status: "ready",
    config: {
      provider,
      model,
      apiKey,
      baseUrl,
      timeoutMs: positive(env.NARRATIVE_TIMEOUT_MS, 60_000),
      maxTokens: positive(env.NARRATIVE_MAX_TOKENS, 3_500),
      minGapMs: provider === "nvidia" ? 2_000 : 0,
      stream: provider === "nvidia" && env.NARRATIVE_STREAM !== "false",
    },
  };
}

// ---------------------------------------------------------------- shared helpers

const redact = (text: string, secret: string) => (secret ? text.split(secret).join("[redacted]") : text);

async function failure(res: Response, secret: string): Promise<ProviderError> {
  let body = "";
  try {
    body = redact(await res.text(), secret).slice(0, 300);
  } catch {
    /* no body */
  }
  return new ProviderError(`HTTP ${res.status}${body ? `: ${body}` : ""}`, res.status);
}

const isAbort = (e: unknown) => {
  const name = (e as { name?: string } | null)?.name;
  return name === "AbortError" || name === "TimeoutError";
};

/**
 * Network failures arrive as a bare "fetch failed"; the useful part (ECONNRESET, ETIMEDOUT,
 * UND_ERR_SOCKET ...) hides in `cause`. Surface it. Aborts and ProviderErrors pass through unchanged.
 */
function asProviderError(e: unknown, secret: string): Error {
  if (e instanceof ProviderError || isAbort(e)) return e as Error;
  const err = e instanceof Error ? e : new Error(String(e));
  const cause = (err as { cause?: { code?: unknown; errno?: unknown } }).cause;
  const code = typeof cause?.code === "string" ? cause.code : typeof cause?.errno === "string" ? cause.errno : "";
  return new ProviderError(redact(`network error: ${err.message}${code ? ` (${code})` : ""}`, secret));
}

/** Reads a server-sent-events body, calling onEvent with each parsed `data:` JSON payload until [DONE]. */
async function readSse(res: Response, onEvent: (data: unknown) => void): Promise<void> {
  if (!res.body) throw new ProviderError("empty response body");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  /** Returns true when the stream signalled [DONE]. */
  const handle = (rawLine: string): boolean => {
    const line = rawLine.replace(/\r$/, "");
    if (!line.startsWith("data:")) return false;
    const payload = line.slice(5).trim();
    if (!payload) return false;
    if (payload === "[DONE]") return true;
    let json: unknown;
    try {
      json = JSON.parse(payload);
    } catch {
      return false; // a malformed line is skipped, not fatal
    }
    onEvent(json);
    return false;
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl = buffer.indexOf("\n");
    while (nl >= 0) {
      const line = buffer.slice(0, nl);
      buffer = buffer.slice(nl + 1);
      if (handle(line)) {
        await reader.cancel().catch(() => undefined);
        return;
      }
      nl = buffer.indexOf("\n");
    }
  }
  buffer += decoder.decode();
  if (buffer) handle(buffer);
}

// ---------------------------------------------------------------- adapters

/** NVIDIA's hosted endpoint speaks the OpenAI "chat completions" format. */
export function nvidiaClient(cfg: ProviderConfig): CompletionClient {
  return {
    async complete(prompt, signal) {
      try {
        const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
          method: "POST",
          signal,
          headers: {
            "Content-Type": "application/json",
            Accept: cfg.stream ? "text/event-stream" : "application/json",
            Authorization: `Bearer ${cfg.apiKey}`,
          },
          body: JSON.stringify({
            model: cfg.model,
            messages: [
              { role: "system", content: prompt.system },
              { role: "user", content: prompt.user },
            ],
            temperature: 0.7,
            max_tokens: cfg.maxTokens,
            stream: Boolean(cfg.stream),
          }),
        });
        if (!res.ok) throw await failure(res, cfg.apiKey);

        if (!cfg.stream) {
          const data = (await res.json()) as { choices?: Array<{ message?: { content?: unknown } }> };
          const text = data.choices?.[0]?.message?.content;
          if (typeof text !== "string" || !text.trim()) throw new ProviderError("empty completion");
          return text;
        }

        let text = "";
        await readSse(res, (data) => {
          const d = data as { error?: unknown; choices?: Array<{ delta?: { content?: unknown } }> };
          if (d.error) throw new ProviderError("the provider reported an error during the stream");
          const piece = d.choices?.[0]?.delta?.content; // reasoning_content, if any, is deliberately ignored
          if (typeof piece === "string") text += piece;
        });
        if (!text.trim()) throw new ProviderError("empty completion");
        return text;
      } catch (e) {
        throw asProviderError(e, cfg.apiKey);
      }
    },
  };
}

/** Anthropic Messages API. Written from the documented format; untested live until a key exists. */
export function anthropicClient(cfg: ProviderConfig): CompletionClient {
  return {
    async complete(prompt, signal) {
      try {
        const res = await fetch(`${cfg.baseUrl}/messages`, {
          method: "POST",
          signal,
          headers: { "Content-Type": "application/json", "x-api-key": cfg.apiKey, "anthropic-version": "2023-06-01" },
          body: JSON.stringify({
            model: cfg.model,
            max_tokens: cfg.maxTokens,
            system: prompt.system,
            messages: [{ role: "user", content: prompt.user }],
          }),
        });
        if (!res.ok) throw await failure(res, cfg.apiKey);
        const data = (await res.json()) as { content?: Array<{ type?: string; text?: string }> };
        const text = (data.content ?? []).filter((b) => b.type === "text" && typeof b.text === "string").map((b) => b.text).join("");
        if (!text.trim()) throw new ProviderError("empty completion");
        return text;
      } catch (e) {
        throw asProviderError(e, cfg.apiKey);
      }
    },
  };
}

/** Calls go one at a time, at least minGapMs apart. Time spent waiting counts toward the caller's timeout. */
export function throttled(client: CompletionClient, minGapMs: number): CompletionClient {
  if (minGapMs <= 0) return client;
  let chain: Promise<unknown> = Promise.resolve();
  let lastStart = 0;
  return {
    complete(prompt, signal) {
      const run = async () => {
        const wait = lastStart + minGapMs - Date.now();
        if (wait > 0) await new Promise<void>((r) => setTimeout(r, wait));
        lastStart = Date.now();
        return client.complete(prompt, signal);
      };
      const result = chain.then(run);
      chain = result.catch(() => undefined);
      return result;
    },
  };
}

export function createClient(cfg: ProviderConfig): CompletionClient {
  const raw = cfg.provider === "nvidia" ? nvidiaClient(cfg) : anthropicClient(cfg);
  return throttled(raw, cfg.minGapMs);
}