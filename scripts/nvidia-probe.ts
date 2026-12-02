// scripts/nvidia-probe.ts
// Finds which NVIDIA models your key can actually CALL. A model can appear in the /models list and still
// answer 404 when called. Sends one tiny request per model, one at a time, 2 s apart.
// Prints status codes only: never the key, never the provider's error body.
//   npx tsx scripts/nvidia-probe.ts                  a shortlist of large instruction-tuned models
//   npx tsx scripts/nvidia-probe.ts --ids=a/b,c/d    specific model ids (max 40)
import "dotenv/config";
import { loadNarrativeConfig, nvidiaClient } from "@/lib/narrative/providers";
import { extractJsonText } from "@/lib/narrative/generateNarrative";
import type { NarrativePrompt } from "@/lib/narrative/buildPrompt";

const SHORTLIST = [
  "nvidia/llama-3.1-nemotron-70b-instruct",
  "nvidia/llama-3.1-nemotron-51b-instruct",
  "nvidia/nemotron-4-340b-instruct",
  "mistralai/mistral-large",
  "mistralai/mixtral-8x22b-v0.1",
  "writer/palmyra-creative-122b",
  "01-ai/yi-large",
  "ai21labs/jamba-1.5-large-instruct",
  "databricks/dbrx-instruct",
  "google/gemma-3-12b-it",
  "google/gemma-4-31b-it",
  "microsoft/phi-3.5-moe-instruct",
  "nvidia/nemotron-3-super-120b-a12b",
  "z-ai/glm-5.3-flash",
];

const args = process.argv.slice(2);
const idsArg = args.find((a) => a.startsWith("--ids="))?.slice("--ids=".length);
const unknown = args.filter((a) => !a.startsWith("--ids="));
if (unknown.length) {
  console.error(`Unknown argument(s): ${unknown.join(" ")}\nSupported: --ids=<a,b,c>`);
  process.exit(1);
}

const PROBE: NarrativePrompt = {
  version: "probe",
  system: "You follow output-format instructions exactly.",
  user: 'Reply with only this JSON object and nothing else: {"ok": true}',
};

const isJson = (t: string) => {
  try {
    JSON.parse(t);
    return true;
  } catch {
    return false;
  }
};
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function main() {
  const state = loadNarrativeConfig();
  if (state.status !== "ready") {
    const why = state.status === "disabled" ? 'NARRATIVE_ENABLED is not "true" in .env' : state.reason;
    console.error(`Narrative provider not ready: ${why}`);
    process.exitCode = 1;
    return;
  }
  if (state.config.provider !== "nvidia") {
    console.error("This probe is for NARRATIVE_PROVIDER=nvidia.");
    process.exitCode = 1;
    return;
  }

  const ids = idsArg ? idsArg.split(",").map((s) => s.trim()).filter(Boolean) : SHORTLIST;
  if (ids.length === 0 || ids.length > 40) throw new Error("Give between 1 and 40 model ids.");
  console.log(`Probing ${ids.length} model(s), one at a time, 2 s apart...\n`);

  const rows: Array<{ model: string; status: string; seconds: string; clean_json: string; usable_json: string; reply_start: string }> = [];
  for (let i = 0; i < ids.length; i++) {
    if (i > 0) await sleep(2000);
    const id = ids[i];
    const cfg = { ...state.config, model: id, maxTokens: 120, timeoutMs: 45_000 };
    const started = Date.now();
    let status = "200";
    let reply = "";
    try {
      reply = await nvidiaClient(cfg).complete(PROBE, AbortSignal.timeout(cfg.timeoutMs));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      status = /HTTP (\d{3})/.exec(msg)?.[1] ?? (/abort|timeout/i.test(msg) ? "timeout" : /empty completion/.test(msg) ? "empty" : "error");
    }
    const ok = status === "200";
    rows.push({
      model: id,
      status,
      seconds: ((Date.now() - started) / 1000).toFixed(1),
      clean_json: ok ? (isJson(reply.trim()) ? "yes" : "no") : "-",
      usable_json: ok ? (isJson(extractJsonText(reply)) ? "yes" : "no") : "-",
      reply_start: ok ? reply.replace(/\s+/g, " ").slice(0, 40) : "",
    });
  }

  console.table(rows);
  const good = rows.filter((r) => r.usable_json === "yes").map((r) => r.model);
  console.log(good.length ? `Callable and able to return JSON:\n  ${good.join("\n  ")}` : "No model in this list was callable with usable JSON.");
  console.log("\nNotes: 404 = not callable with your key; 429 = rate limited (wait a minute and retry); timeout = too slow right now.");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});