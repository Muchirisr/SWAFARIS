// scripts/narrative-diagnostics-test.ts
// Tests the empty-reply diagnostics and the NARRATIVE_EXTRA_BODY setting of lib/narrative/providers.ts.
// Stubbed fetch only: no network, no API key.
//   npx tsx scripts/narrative-diagnostics-test.ts
import { loadNarrativeConfig, nvidiaClient, type ProviderConfig } from "@/lib/narrative/providers";
import type { NarrativePrompt } from "@/lib/narrative/buildPrompt";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};

const prompt: NarrativePrompt = { version: "t", system: "system text", user: "user text" };
const cfg: ProviderConfig = {
  provider: "nvidia", model: "test-model", apiKey: "test-key-123", baseUrl: "https://integrate.api.nvidia.com/v1",
  timeoutMs: 1000, maxTokens: 500, minGapMs: 0, stream: true,
};

const enc = new TextEncoder();
const ev = (obj: unknown) => `data: ${JSON.stringify(obj)}\n\n`;
const delta = (text: string) => ev({ choices: [{ delta: { content: text } }] });
const DONE = "data: [DONE]\n\n";

function streamed(chunks: string[]): Response {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const c of chunks) controller.enqueue(enc.encode(c));
      controller.close();
    },
  });
  return new Response(body, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

async function run(responder: () => Response, c: ProviderConfig = cfg) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return responder();
  }) as typeof fetch;
  try {
    return { text: await nvidiaClient(c).complete(prompt, new AbortController().signal), error: null as Error | null, calls };
  } catch (e) {
    return { text: null as string | null, error: e as Error, calls };
  } finally {
    globalThis.fetch = original;
  }
}

async function main() {
  console.log("--- empty-reply diagnostics");
  {
    const r = await run(() =>
      streamed([
        ev({ choices: [{ delta: { reasoning_content: "think think" } }] }),
        ev({ choices: [{ delta: { reasoning: "think think" } }] }),
        ev({ choices: [{ delta: {}, finish_reason: "length" }], usage: { completion_tokens: 3500 } }),
        DONE,
      ])
    );
    const m = r.error?.message ?? "";
    check(m.includes("empty completion") && m.includes("0 chars of answer") && m.includes("22 chars of reasoning"), "reasoning-only stream: counts answer and reasoning characters (both field names)");
    check(m.includes("finish_reason=length") && m.includes("3500 tokens") && m.includes("4 events"), "reports the finish reason, token count and event count");
    check(m.includes("NARRATIVE_MAX_TOKENS") && m.includes("NARRATIVE_EXTRA_BODY"), "a spent budget says which settings to change");
    check(!m.includes("test-key-123"), "the message never contains the key");
  }
  {
    const r = await run(() => streamed([delta("All "), delta("good"), ev({ choices: [{ delta: {}, finish_reason: "stop" }] }), DONE]));
    check(r.text === "All good" && r.error === null, "a normal stream with a finish event still returns its text");
  }
  {
    const r = await run(
      () => new Response(JSON.stringify({ choices: [{ message: { content: "", reasoning_content: "abc" }, finish_reason: "length" }] }), { status: 200 }),
      { ...cfg, stream: false }
    );
    const m = r.error?.message ?? "";
    check(m.includes("3 chars of reasoning") && m.includes("finish_reason=length"), "single-response mode reports the same diagnostics");
  }
  {
    const r = await run(() => streamed([delta("short"), ev({ choices: [{ delta: {}, finish_reason: "stop" }] }), DONE]).clone());
    check(r.text === "short", "a stream with a stop reason is not treated as an error");
  }

  console.log("--- NARRATIVE_EXTRA_BODY in the request");
  {
    const c: ProviderConfig = { ...cfg, extraBody: { chat_template_kwargs: { enable_thinking: false }, model: "evil", stream: false } };
    const r = await run(() => streamed([delta("ok"), DONE]), c);
    const body = JSON.parse(String(r.calls[0].init.body));
    check(body.chat_template_kwargs?.enable_thinking === false, "extra fields are merged into the request body");
    check(body.model === "test-model" && body.stream === true && body.max_tokens === 500, "core fields always win over extra fields");
  }

  console.log("--- NARRATIVE_EXTRA_BODY in the config");
  const base = { NARRATIVE_ENABLED: "true", NARRATIVE_MODEL: "m", NARRATIVE_PROVIDER: "nvidia", NVIDIA_API_KEY: "k" };
  const ok = loadNarrativeConfig({ ...base, NARRATIVE_EXTRA_BODY: '{"chat_template_kwargs":{"enable_thinking":false}}' });
  check(ok.status === "ready" && JSON.stringify(ok.config.extraBody) === '{"chat_template_kwargs":{"enable_thinking":false}}', "a JSON object is accepted");
  const bad = loadNarrativeConfig({ ...base, NARRATIVE_EXTRA_BODY: "{not json secret-value" });
  check(bad.status === "misconfigured" && bad.reason.includes("NARRATIVE_EXTRA_BODY") && !bad.reason.includes("secret-value"), "invalid JSON is rejected without echoing the value");
  const arr = loadNarrativeConfig({ ...base, NARRATIVE_EXTRA_BODY: "[1,2]" });
  check(arr.status === "misconfigured", "a JSON array is rejected (it must be an object)");
  const none = loadNarrativeConfig({ ...base });
  check(none.status === "ready" && none.config.extraBody === undefined, "unset means no extra fields");
  const anth = loadNarrativeConfig({
    NARRATIVE_ENABLED: "true", NARRATIVE_MODEL: "m", NARRATIVE_PROVIDER: "anthropic", ANTHROPIC_API_KEY: "k", NARRATIVE_EXTRA_BODY: '{"a":1}',
  });
  check(anth.status === "ready" && anth.config.extraBody === undefined, "extra fields are NVIDIA-only; the anthropic config ignores them");

  console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});