// scripts/nvidia-models.ts
// Lists the model ids your NVIDIA key can call. Prints ids only, never the key.
//   npx tsx scripts/nvidia-models.ts              chat-style models (heuristic filter)
//   npx tsx scripts/nvidia-models.ts --all        everything the endpoint returns
//   npx tsx scripts/nvidia-models.ts --find=llama only ids containing this text
import "dotenv/config";

const args = process.argv.slice(2);
const ALL = args.includes("--all");
const find = args.find((a) => a.startsWith("--find="))?.slice("--find=".length).toLowerCase();
const unknown = args.filter((a) => a !== "--all" && !a.startsWith("--find="));
if (unknown.length) {
  console.error(`Unknown argument(s): ${unknown.join(" ")}\nSupported: --all, --find=<text>`);
  process.exit(1);
}

const key = process.env.NVIDIA_API_KEY?.trim();
const base = (process.env.NARRATIVE_BASE_URL?.trim() || "https://integrate.api.nvidia.com/v1").replace(/\/+$/, "");
if (!base.startsWith("https://")) {
  console.error("NARRATIVE_BASE_URL must start with https://");
  process.exit(1);
}

// Heuristic only: hides model families that cannot write our JSON narrative. Use --all to see everything.
const NOT_CHAT = /embed|rerank|guard|safety|vision|vlm|clip|retriev|ocr|parse|asr|tts|speech|whisper|diffusion|flux|sdxl|image|video|audio|reward|translate|fold|esm|genmol|molmim|bionemo/i;

async function main() {
  console.log(`NVIDIA_API_KEY in .env: ${key ? "found" : "NOT found (the list may still work without it)"}`);
  const headers: Record<string, string> = { Accept: "application/json" };
  if (key) headers.Authorization = `Bearer ${key}`;

  const res = await fetch(`${base}/models`, { headers, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) {
    let body = await res.text().catch(() => "");
    if (key) body = body.split(key).join("[redacted]");
    console.error(`HTTP ${res.status}: ${body.slice(0, 300)}`);
    if (res.status === 401 || res.status === 403) console.error("The key was rejected or missing. Check NVIDIA_API_KEY in .env.");
    process.exit(1);
  }

  const data = (await res.json()) as { data?: Array<{ id?: unknown }> };
  const all = (data.data ?? []).map((m) => m.id).filter((x): x is string => typeof x === "string").sort();
  let shown = ALL ? all : all.filter((id) => !NOT_CHAT.test(id));
  if (find) shown = shown.filter((id) => id.toLowerCase().includes(find));

  console.log(`HTTP ${res.status}. ${all.length} models returned, showing ${shown.length}${ALL ? "" : " (non-chat families hidden; use --all to see everything)"}.\n`);
  shown.forEach((id) => console.log(id));
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});