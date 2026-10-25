// scripts/glued-word-scan.ts
// Read-only. Scans prose strings in data/knowledge-base for words that look like two words fused together
// (for example "thecrisp", "lookingdown", "deckof"). Changes nothing. Uses the dev-only "word-list" dictionary.
//   npx tsx scripts/glued-word-scan.ts
// Priority: the three fields a traveler can see (signatureMemory, emotionalFeel, whyChosen). Everything else goes to the
// report file only. Console lines are short on purpose (terminal wrapping can drop spaces when copied).
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "data", "knowledge-base");
const DICT_PATH = path.join(process.cwd(), "node_modules", "word-list", "words.txt");
const REPORT_DIR = path.join(process.cwd(), "narrative-out");
const REPORT_PATH = path.join(REPORT_DIR, "glued-word-report.txt");
const TRAVELER_FIELDS = new Set(["signatureMemory", "emotionalFeel", "whyChosen"]);

if (!fs.existsSync(DICT_PATH)) {
  console.error(`Dictionary not found at ${DICT_PATH}. Run: npm install --save-dev word-list`);
  process.exit(1);
}
const dict = new Set(fs.readFileSync(DICT_PATH, "utf8").split(/\r?\n/).map((w) => w.trim().toLowerCase()).filter(Boolean));
const FUNC = new Set(["a", "an", "to", "of", "in", "on", "at", "as", "by", "or", "is", "it", "no", "so", "up", "we",
  "the", "and", "for", "out", "off", "down", "with", "from", "over", "into", "his", "her", "its", "our", "your"]);

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.isFile() && e.name.endsWith(".ts")) out.push(p);
  }
  return out;
}

type Lit = { file: string; line: number; field: string; text: string };
const lits: Lit[] = [];
for (const file of walk(ROOT)) {
  fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((ln, i) => {
    const t = ln.trim();
    if (t.startsWith("//") || t.startsWith("*") || t.startsWith("/*")) return;
    const field = /^\s*([A-Za-z_]\w*)\s*:/.exec(ln)?.[1] ?? "";
    for (const m of ln.matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
      if (m[1].length >= 20 && m[1].includes(" ")) lits.push({ file: path.relative(ROOT, file).replace(/\\/g, "/"), line: i + 1, field, text: m[1] });
    }
  });
}

// Word frequency across all prose (lower-cased): recurring words are legitimate (waterhole, basecamp), glue is usually one-off.
const freq = new Map<string, number>();
const WORD = /[A-Za-z]+/g;
for (const l of lits) for (const m of l.text.matchAll(WORD)) freq.set(m[0].toLowerCase(), (freq.get(m[0].toLowerCase()) ?? 0) + 1);

const isWord = (s: string) => dict.has(s);
/** Finds a split into two known words. Function-word splits (the|crisp, a|drink) win over content pairs. */
function splitOf(w: string): { a: string; b: string; func: boolean } | null {
  let pair: { a: string; b: string; func: boolean } | null = null;
  let pairScore = 0;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i), b = w.slice(i);
    const aF = FUNC.has(a), bF = FUNC.has(b);
    const aOk = aF || (a.length >= 3 && isWord(a));
    const bOk = bF || (b.length >= 3 && isWord(b));
    if (!aOk || !bOk || (aF && bF)) continue;
    if (aF && b.length < 4) continue;
    if (bF && a.length < 4) continue;
    if (aF || bF) return { a, b, func: true };
    const score = Math.min(a.length, b.length) + Math.max(a.length, b.length) / 100;
    if (score > pairScore) { pair = { a, b, func: false }; pairScore = score; }
  }
  return pair;
}

type Kind = "func" | "pair" | "camel";
type Hit = { kind: Kind; traveler: boolean; file: string; line: number; field: string; word: string; hint: string; ctx: string };
const hits: Hit[] = [];
const seen = new Set<string>();
const ctxOf = (t: string, idx: number, len: number) => t.slice(Math.max(0, idx - 14), idx + len + 14);

for (const l of lits) {
  const traveler = TRAVELER_FIELDS.has(l.field);
  for (const m of l.text.matchAll(WORD)) {
    const w = m[0], lw = w.toLowerCase(), idx = m.index ?? 0;
    let hit: Hit | null = null;
    if (/[a-z][A-Z]/.test(w)) {
      hit = { kind: "camel", traveler, file: l.file, line: l.line, field: l.field, word: w, hint: "", ctx: ctxOf(l.text, idx, w.length) };
    } else if (!/^[A-Z]/.test(w) && !isWord(lw) && (freq.get(lw) ?? 0) < 3 && lw.length >= 6) {
      const sp = splitOf(lw);
      if (sp) hit = { kind: sp.func ? "func" : "pair", traveler, file: l.file, line: l.line, field: l.field, word: w, hint: `${sp.a} | ${sp.b}`, ctx: ctxOf(l.text, idx, w.length) };
    }
    if (!hit) continue;
    const k = `${hit.kind}|${hit.file}|${hit.line}|${hit.word}`;
    if (!seen.has(k)) { seen.add(k); hits.push(hit); }
  }
}

const sel = (kind: Kind, traveler: boolean) => hits.filter((h) => h.kind === kind && h.traveler === traveler);
const fmt = (h: Hit) => `${h.file}:${h.line} [${h.field}] ${h.word} (${h.hint || "camel"}) ..${h.ctx}..`;
const lodgesWith = (hs: Hit[]) => new Set(hs.map((h) => h.file)).size;

const report: string[] = [];
const section = (title: string, hs: Hit[]) => { report.push(`\n=== ${title} (${hs.length}) ===`, ...hs.map(fmt)); };
section("TRAVELER FIELDS: function-word glue (high confidence)", sel("func", true));
section("TRAVELER FIELDS: word-pair glue (check by eye)", sel("pair", true));
section("TRAVELER FIELDS: camel-case joins", sel("camel", true));
section("OTHER FIELDS (not shown to travelers): function-word glue", sel("func", false));
section("OTHER FIELDS: word-pair glue", sel("pair", false));
fs.mkdirSync(REPORT_DIR, { recursive: true });
fs.writeFileSync(REPORT_PATH, report.join("\n") + "\n", "utf8");

const tf = sel("func", true), tp = sel("pair", true), tc = sel("camel", true);
console.log(`${lits.length} prose strings scanned; ${lits.filter((l) => TRAVELER_FIELDS.has(l.field)).length} in traveler fields`);
console.log(`TRAVELER fields: function-word glue ${tf.length} (${lodgesWith(tf)} files), pair glue ${tp.length} (${lodgesWith(tp)} files), camel ${tc.length}`);
console.log(`other fields:    function-word glue ${sel("func", false).length}, pair glue ${sel("pair", false).length}`);
const show = (title: string, hs: Hit[], max: number) => {
  console.log(`\n${title} (showing ${Math.min(max, hs.length)} of ${hs.length}):`);
  hs.slice(0, max).forEach((h) => console.log(`- ${fmt(h)}`));
};
show("Function-word glue in traveler fields", tf, 80);
show("Pair glue in traveler fields", tp, 60);
show("Camel-case in traveler fields", tc, 20);
console.log(`\nFull report: ${path.relative(process.cwd(), REPORT_PATH)}`);