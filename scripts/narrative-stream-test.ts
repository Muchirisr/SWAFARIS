// scripts/narrative-stream-test.ts
// Tests the streaming path and the network-error reporting of lib/narrative/providers.ts.
// Stubbed fetch only: no network, no API key.
//   npx tsx scripts/narrative-stream-test.ts
import { anthropicClient, loadNarrativeConfig, nvidiaClient, type ProviderConfig } from "@/lib/narrative/providers";
import type { NarrativePrompt } from "@/lib/narrative/buildPrompt";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
};

const prompt: NarrativePrompt = { version: "t", system: "system text", user: "user text" };
const signal = () => new AbortController().signal;
const cfg: ProviderConfig = {
  provider: "nvidia", model: "test-model", apiKey: "test-key-123", baseUrl: "https://integrate.api.nvidia.com/v1",
  timeoutMs: 1000, maxTokens: 500, minGapMs: 0, stream: true,
};

const enc = new TextEncoder();
const ev = (obj: unknown) => `data: ${JSON.stringify(obj)}\n\n`;
const delta = (text: string) => ev({ choices: [{ delta: { content: text } }] });
const DONE = "data: [DONE]\n\n";

function streamed(chunks: string[], status = 200): Response {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const c of chunks) controller.enqueue(enc.encode(c));
      controller.close();
    },
  });
  return new Response(body, { status, headers: { "Content-Type": "text/event-stream" } });
}

function stubFetch(responder: (call: { url: string; init: RequestInit }) => Response | Promise<Response>) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
    const call = { url: String(url), init: init ?? {} };
    calls.push(call);
    return responder(call);
  }) as typeof fetch;
  return { calls, restore: () => { globalThis.fetch = original; } };
}

async function run(responder: Parameters<typeof stubFetch>[0], c: ProviderConfig = cfg) {
  const stub = stubFetch(responder);
  try {
    return { text: await nvidiaClient(c).complete(prompt, signal()), error: null as Error | null, calls: stub.calls };
  } catch (e) {
    return { text: null as string | null, error: e as Error, calls: stub.calls };
  } finally {
    stub.restore();
  }
}

async function main() {
  console.log("--- streaming");
  {
    const r = await run(() => streamed([ev({ choices: [{ delta: { role: "assistant" } }] }), delta("Hel"), delta("lo"), DONE]));
    check(r.text === "Hello", "deltas are assembled; a role-only chunk is ignored");
    const body = JSON.parse(String(r.calls[0].init.body));
    const headers = r.calls[0].init.headers as Record<string, string>;
    check(body.stream === true && headers.Accept === "text/event-stream", "request asks for a stream");
  }
  {
    const whole = delta("The quick ") + delta("brown fox") + DONE;
    const pieces = whole.match(/[\s\S]{1,7}/g) ?? [];
    const r = await run(() => streamed(pieces));
    check(r.text === "The quick brown fox", "lines split across chunks are reassembled");
  }
  {
    const r = await run(() => streamed([delta("a").replace(/\n/g, "\r\n") + delta("b").replace(/\n/g, "\r\n") + DONE.replace(/\n/g, "\r\n")]));
    check(r.text === "ab", "CRLF line endings are handled");
  }
  {
    const r = await run(() => streamed([ev({ choices: [{ delta: { reasoning_content: "thinking about it" } }] }), delta("answer"), DONE]));
    check(r.text === "answer", "reasoning_content is ignored; only content is kept");
  }
  {
    const r = await run(() => streamed([delta("no done marker")]));
    check(r.text === "no done marker", "a stream that just ends (no [DONE]) still returns its text");
  }
  {
    const r = await run(() => streamed([delta("a"), ev({ error: { message: "boom test-key-123" } })]));
    check(!!r.error && /during the stream/.test(r.error.message) && !r.error.message.includes("test-key-123"), "an error event mid-stream fails without echoing its body");
  }
  {
    const r = await run(() => streamed([DONE]));
    check(!!r.error && r.error.message.includes("empty completion"), "an empty stream is an error");
  }
  {
    const r = await run(() => new Response('{"error":"bad key test-key-123"}', { status: 401 }));
    check(!!r.error && r.error.message.includes("HTTP 401") && !r.error.message.includes("test-key-123"), "HTTP errors still report the status and redact the key");
  }
  {
    const r = await run(() => new Response(JSON.stringify({ choices: [{ message: { content: "plain" } }] }), { status: 200 }), { ...cfg, stream: false });
    const body = JSON.parse(String(r.calls[0].init.body));
    check(r.text === "plain" && body.stream === false, "stream:false keeps the single-response path");
  }

  console.log("--- network errors");
  {
    const r = await run(() => {
      throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ECONNRESET" } });
    });
    check(!!r.error && r.error.message.includes("fetch failed") && r.error.message.includes("ECONNRESET"), "the cause code is surfaced (ECONNRESET)");
  }
  {
    const r = await run(() =>
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controller.error(Object.assign(new TypeError("terminated"), { cause: { code: "UND_ERR_SOCKET" } }));
          },
        }),
        { status: 200 }
      )
    );
    check(!!r.error && r.error.message.includes("terminated") && r.error.message.includes("UND_ERR_SOCKET"), "a drop in the middle of a stream is reported with its cause");
  }
  {
    const r = await run(() => {
      throw Object.assign(new Error("The operation was aborted"), { name: "AbortError" });
    });
    check(!!r.error && r.error.name === "AbortError", "aborts pass through unchanged (timeouts are recognised upstream)");
  }
  {
    const stub = stubFetch(() => {
      throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ETIMEDOUT" } });
    });
    let msg = "";
    try {
      await anthropicClient({ ...cfg, provider: "anthropic", baseUrl: "https://api.anthropic.com/v1", stream: false }).complete(prompt, signal());
    } catch (e) {
      msg = (e as Error).message;
    }
    stub.restore();
    check(msg.includes("ETIMEDOUT"), "the anthropic adapter reports the cause code too");
  }

  console.log("--- config");
  const base = { NARRATIVE_ENABLED: "true", NARRATIVE_MODEL: "m" };
  const nv = loadNarrativeConfig({ ...base, NARRATIVE_PROVIDER: "nvidia", NVIDIA_API_KEY: "k" });
  check(nv.status === "ready" && nv.config.stream === true, "nvidia streams by default");
  const nvOff = loadNarrativeConfig({ ...base, NARRATIVE_PROVIDER: "nvidia", NVIDIA_API_KEY: "k", NARRATIVE_STREAM: "false" });
  check(nvOff.status === "ready" && nvOff.config.stream === false, "NARRATIVE_STREAM=false turns streaming off");
  const an = loadNarrativeConfig({ ...base, NARRATIVE_PROVIDER: "anthropic", ANTHROPIC_API_KEY: "k" });
  check(an.status === "ready" && an.config.stream === false, "anthropic does not stream yet");

  console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});