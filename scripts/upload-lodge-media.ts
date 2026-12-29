// scripts/upload-lodge-media.ts
// Uploads one lodge's photos to the public Supabase Storage bucket "lodge-media".
// Run it on your own computer. The service key is read from your own .env and is never printed or sent anywhere
// except to your Supabase project.
//
//   npx tsx scripts/upload-lodge-media.ts hemingways-ol-seki-mara --dir "C:\path\to\photos" --dry-run
//   npx tsx scripts/upload-lodge-media.ts hemingways-ol-seki-mara --dir "C:\path\to\photos"
//
// Needs two lines in your .env (this file is git-ignored). These variable names are defined by this script:
//   SUPABASE_URL=<Project URL from Supabase: Project Settings > API>
//   SUPABASE_SECRET_KEY=<the Secret key (starts sb_secret_) from Project Settings > API Keys. Never paste it in chat, commits or PRs.
//                        Never use the Publishable key here: it cannot write to the bucket.>
//
// Behaviour: checks that every file listed in the manifest exists in --dir and that nothing else in --dir is
// unlisted; uploads each file to lodge-media/<folder>/<file> (overwrites a file of the same name); then asks the
// public URL of each file and reports any that do not answer 200. It never deletes anything.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { exploreNatureMaraLodgeMedia } from "../data/media/explore-nature-mara-lodge";
import { hemingwaysEdenResidenceMedia } from "../data/media/hemingways-eden-residence";
import { hemingwaysNairobiMedia } from "../data/media/hemingways-nairobi";
import { hemingwaysOlSekiMaraMedia } from "../data/media/hemingways-ol-seki-mara";
import { hemingwaysRiverCampMaraMedia } from "../data/media/hemingways-river-camp-mara";
import { hemingwaysWatamuWatamuMedia } from "../data/media/hemingways-watamu-watamu";
import type { LodgeMediaManifest } from "../data/media/types";

const MANIFESTS: Record<string, LodgeMediaManifest> = {
  [exploreNatureMaraLodgeMedia.lodgeId]: exploreNatureMaraLodgeMedia,
  [hemingwaysEdenResidenceMedia.lodgeId]: hemingwaysEdenResidenceMedia,
  [hemingwaysNairobiMedia.lodgeId]: hemingwaysNairobiMedia,
  [hemingwaysOlSekiMaraMedia.lodgeId]: hemingwaysOlSekiMaraMedia,
  [hemingwaysRiverCampMaraMedia.lodgeId]: hemingwaysRiverCampMaraMedia,
  [hemingwaysWatamuWatamuMedia.lodgeId]: hemingwaysWatamuWatamuMedia,
};

function fail(msg: string): never {
  console.error(`ERROR: ${msg}`);
  process.exit(1);
}

const args = process.argv.slice(2);
const known = new Set(["--dir", "--dry-run"]);
const lodgeId = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--dir");
const dirIdx = args.indexOf("--dir");
const dir = dirIdx >= 0 ? args[dirIdx + 1] : undefined;
const dryRun = args.includes("--dry-run");

for (const a of args) {
  if (a.startsWith("--") && !known.has(a)) fail(`unknown flag ${a} (a typo must never turn a dry run into an upload)`);
}
if (!lodgeId) fail(`give a lodge id. Known: ${Object.keys(MANIFESTS).join(", ")}`);
const manifest = MANIFESTS[lodgeId];
if (!manifest) fail(`no manifest for "${lodgeId}". Known: ${Object.keys(MANIFESTS).join(", ")}`);
if (!dir) fail('give the folder holding the photos: --dir "C:\\path\\to\\photos"');
if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) fail(`folder not found: ${dir}`);

// ---- files must match the manifest exactly
const listed = manifest.photos.map((p) => p.file);
const onDisk = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
const missing = listed.filter((f) => !onDisk.includes(f));
const unlisted = onDisk.filter((f) => !listed.includes(f));
if (missing.length) fail(`in the manifest but not in the folder (${missing.length}):\n  ${missing.join("\n  ")}`);
if (unlisted.length) fail(`in the folder but not in the manifest (${unlisted.length}):\n  ${unlisted.join("\n  ")}`);
console.log(`${listed.length} files match the manifest for ${manifest.lodgeId}.`);

const baseUrl = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
const key = process.env.SUPABASE_SECRET_KEY ?? "";

function contentType(file: string): string {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  return "image/jpeg";
}

async function main() {
  if (dryRun) {
    for (const p of manifest.photos) {
      const kb = Math.round(fs.statSync(path.join(dir!, p.file)).size / 1024);
      console.log(`  would upload ${manifest.bucket}/${manifest.folder}/${p.file}  (${kb} KB)`);
    }
    console.log("Dry run: nothing was uploaded.");
    return;
  }

  if (!baseUrl) fail("SUPABASE_URL is missing from your .env");
  if (!key) fail("SUPABASE_SECRET_KEY is missing from your .env");
  if (key.startsWith("sb_publishable_")) fail("that is the Publishable key. Use the Secret key (sb_secret_...) from the same page");

  const failures: string[] = [];
  for (const p of manifest.photos) {
    const objectPath = `${manifest.folder}/${p.file}`;
    const body = fs.readFileSync(path.join(dir!, p.file));
    const res = await fetch(`${baseUrl}/storage/v1/object/${manifest.bucket}/${objectPath}`, {
      method: "POST",
      // New-style keys (sb_secret_...) are not JWTs and go in the apikey header only.
      // A legacy service_role key is a JWT and is also sent as a Bearer token.
      headers: {
        apikey: key,
        ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
        "Content-Type": contentType(p.file),
        "x-upsert": "true",
      },
      body,
    });
    if (res.ok) {
      console.log(`  uploaded ${objectPath}`);
    } else {
      // The response body is the storage error message. It does not contain the key.
      const text = (await res.text()).slice(0, 200);
      console.log(`  FAILED   ${objectPath}  (HTTP ${res.status}) ${text}`);
      failures.push(objectPath);
    }
  }

  // ---- check each file answers on its public URL
  const notPublic: string[] = [];
  for (const p of manifest.photos) {
    const url = `${baseUrl}/storage/v1/object/public/${manifest.bucket}/${manifest.folder}/${p.file}`;
    const res = await fetch(url, { method: "HEAD" });
    if (res.status !== 200) notPublic.push(`${p.file} (HTTP ${res.status})`);
  }

  console.log("");
  console.log(`Uploaded ${listed.length - failures.length} of ${listed.length}.`);
  if (failures.length) console.log(`Upload failures: ${failures.length}`);
  if (notPublic.length) {
    console.log(`Not readable on the public URL (${notPublic.length}). Is the bucket set to Public?\n  ${notPublic.join("\n  ")}`);
  } else if (!failures.length) {
    console.log("All files answer on their public URL.");
  }
  if (failures.length || notPublic.length) process.exit(1);
}

main().catch((e) => {
  console.error("ERROR:", e instanceof Error ? e.message : String(e));
  process.exit(1);
});
