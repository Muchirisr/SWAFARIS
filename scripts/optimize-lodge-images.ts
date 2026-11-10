// scripts/optimize-lodge-images.ts
// Resizes lodge photos to at most 1600 px wide and compresses them to JPEG until each is under ~400 KB.
// Originals are copied to Desktop\lodge-photos-originals (outside the repo) before anything is changed.
// Each result is written to a temporary file and then swapped in, so a locked file fails alone and cleanly.
//   npx tsx scripts/optimize-lodge-images.ts            (dry run)
//   npx tsx scripts/optimize-lodge-images.ts --apply    (does it)
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import sharp from "sharp";

const DIR = path.join(process.cwd(), "public", "images", "lodges");
const BACKUP = path.join(os.homedir(), "Desktop", "lodge-photos-originals");
const MAX_WIDTH = 1600;
const MAX_BYTES = 400 * 1024;
const apply = process.argv.includes("--apply");

async function encode(input: Buffer, quality: number): Promise<Buffer> {
  return sharp(input).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).jpeg({ quality, mozjpeg: true }).toBuffer();
}

async function main() {
  const files = fs.readdirSync(DIR).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  if (apply) fs.mkdirSync(BACKUP, { recursive: true });
  let changed = 0;
  const failed: string[] = [];

  for (const f of files) {
    try {
      const full = path.join(DIR, f);
      const input = fs.readFileSync(full);
      const meta = await sharp(input).metadata();
      const needs = input.length > MAX_BYTES || (meta.width ?? 0) > MAX_WIDTH || !/\.jpg$/.test(f);
      if (!needs) continue;

      let out = await encode(input, 82);
      for (const q of [76, 70, 64, 58]) {
        if (out.length <= MAX_BYTES) break;
        out = await encode(input, q);
      }
      console.log(`${apply ? "OPTIMIZE" : "WOULD OPTIMIZE"}  ${f}  ${Math.round(input.length / 1024)} KB -> ${Math.round(out.length / 1024)} KB`);
      if (!apply) continue;

      fs.copyFileSync(full, path.join(BACKUP, f));
      const target = path.join(DIR, f.replace(/\.[^.]+$/, "").toLowerCase() + ".jpg");
      const tmp = path.join(DIR, `.tmp-${Date.now()}-${changed}.jpg`);
      fs.writeFileSync(tmp, out);
      if (target.toLowerCase() !== full.toLowerCase()) fs.unlinkSync(full);
      fs.renameSync(tmp, target);
      changed++;
    } catch (e) {
      failed.push(`${f}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  console.log(apply ? `\nDone: ${changed} file(s) optimized. Originals are in ${BACKUP}` : "\nDry run only. Add --apply to do it.");
  if (failed.length) {
    console.log(`\n${failed.length} file(s) FAILED (probably locked by another program):`);
    failed.forEach((x) => console.log(`- ${x}`));
    process.exitCode = 1;
  }
}

main().catch((e) => { console.error(e); process.exit(1); });