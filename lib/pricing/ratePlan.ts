// lib/pricing/ratePlan.ts
// Pure helpers (no database, no files) behind scripts/price-tier-report.ts:
// read the lodge-rate sheet, match it to the lodges, work out each lodge's per-person range and level,
// and write the SQL for the rows YOU have approved. Nothing here touches the engines.

import {
  PRICE_BASES, PRICE_STATUSES, assessRange, perPersonRate,
  type PriceBasis, type PriceStatus, type RangeVerdict,
} from "@/config/budgetTiers";
import { BUDGET_TIERS } from "@/lib/ontology/vocabulary";

export interface RateRow {
  lodge: string;
  priceBasis: PriceBasis;
  /** Published rates, in the unit given by priceBasis (a per-room rate for per_room_for_two). null for a whole house. */
  low: number | null;
  high: number | null;
  boardBasis: string;
  feesNote: string;
  sourceUrl: string;
  rateYear: number | null;
  status: PriceStatus;
  /** You tick these two columns in the sheet. Without a "yes" nothing is written. */
  approvedRates: boolean;
  approvedTier: boolean;
}

export interface LodgeRef { id: string; name: string; budgetTier: string; }

export interface PlanRow {
  row: RateRow;
  lodge: LodgeRef | null;
  ppLow: number | null;
  ppHigh: number | null;
  verdict: RangeVerdict | null;
  /** How many levels the proposed level is above (+) or below (-) the lodge's current level. null when not comparable. */
  levelsMoved: number | null;
  problems: string[];
}

/** Minimal CSV reader: quoted fields, doubled quotes, CRLF and a leading BOM. */
export function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((x) => x.trim() !== "")) out.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((x) => x.trim() !== "")) out.push(row);
  return out;
}

const COLUMNS = ["lodge", "price_basis", "rate_low", "rate_high", "board_basis", "fees_note", "source_url", "rate_year", "status", "approved_rates", "approved_tier"] as const;

const yes = (s: string) => /^(y|yes|true|1)$/i.test(s.trim());
const num = (s: string): number | null => {
  const t = s.trim().replace(/[$,]/g, "");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
};

/** Reads data/lodge-rates.csv. Returns the rows and every problem found (a bad row is skipped, not guessed). */
export function parseRateRows(csvText: string): { rows: RateRow[]; problems: string[] } {
  const table = parseCsv(csvText);
  const problems: string[] = [];
  if (!table.length) return { rows: [], problems: ["the rate sheet is empty"] };
  const header = table[0].map((h) => h.trim().toLowerCase());
  const missing = COLUMNS.filter((c) => !header.includes(c));
  if (missing.length) return { rows: [], problems: [`the rate sheet is missing column(s): ${missing.join(", ")}`] };
  const at = (r: string[], c: (typeof COLUMNS)[number]) => (r[header.indexOf(c)] ?? "").trim();

  const rows: RateRow[] = [];
  table.slice(1).forEach((r, i) => {
    const where = `row ${i + 2} (${at(r, "lodge") || "no name"})`;
    const basis = at(r, "price_basis") as PriceBasis;
    const status = at(r, "status") as PriceStatus;
    const low = num(at(r, "rate_low"));
    const high = num(at(r, "rate_high"));
    const year = num(at(r, "rate_year"));
    const bad: string[] = [];
    if (!at(r, "lodge")) bad.push("no lodge name");
    if (!(PRICE_BASES as readonly string[]).includes(basis)) bad.push(`price_basis "${basis}" is not one of ${PRICE_BASES.join(", ")}`);
    if (!(PRICE_STATUSES as readonly string[]).includes(status)) bad.push(`status "${status}" is not one of ${PRICE_STATUSES.join(", ")}`);
    if ((low !== null && Number.isNaN(low)) || (high !== null && Number.isNaN(high))) bad.push("rate_low / rate_high is not a number");
    if (basis !== "exclusive_use" && status !== "unverified" && (low === null || high === null)) bad.push("a per-person or per-room rate needs both rate_low and rate_high");
    if (low !== null && high !== null && low > high) bad.push("rate_low is above rate_high");
    if (year !== null && (Number.isNaN(year) || year < 2000 || year > 2100)) bad.push("rate_year is not a year");
    if (bad.length) { problems.push(`${where}: ${bad.join("; ")}`); return; }
    rows.push({
      lodge: at(r, "lodge"), priceBasis: basis, low, high,
      boardBasis: at(r, "board_basis"), feesNote: at(r, "fees_note"), sourceUrl: at(r, "source_url"),
      rateYear: year, status, approvedRates: yes(at(r, "approved_rates")), approvedTier: yes(at(r, "approved_tier")),
    });
  });
  return { rows, problems };
}

/** Same lodge written two ways (hyphen or dash, case, spacing) still matches. */
export function nameKey(name: string): string {
  return name.toLowerCase().replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s*-\s*/g, " - ").replace(/\s+/g, " ").trim();
}

export function buildPlan(rows: RateRow[], lodges: LodgeRef[]): { plan: PlanRow[]; withoutRate: LodgeRef[] } {
  const byName = new Map<string, LodgeRef>();
  for (const l of lodges) byName.set(nameKey(l.name), l);
  const used = new Set<string>();
  const plan: PlanRow[] = rows.map((row) => {
    const problems: string[] = [];
    const lodge = byName.get(nameKey(row.lodge)) ?? null;
    if (!lodge) problems.push("no lodge with this name in the database");
    else if (used.has(lodge.id)) problems.push("this lodge appears twice in the rate sheet");
    else used.add(lodge.id);

    let ppLow: number | null = null, ppHigh: number | null = null, verdict: RangeVerdict | null = null;
    if (row.low !== null && row.high !== null) {
      ppLow = perPersonRate(row.low, row.priceBasis);
      ppHigh = perPersonRate(row.high, row.priceBasis);
      if (ppLow !== null && ppHigh !== null) { ppLow = Math.round(ppLow); ppHigh = Math.round(ppHigh); verdict = assessRange(ppLow, ppHigh); }
    }
    const levelsMoved = verdict && lodge && BUDGET_TIERS.includes(lodge.budgetTier as never)
      ? BUDGET_TIERS.indexOf(verdict.tier) - BUDGET_TIERS.indexOf(lodge.budgetTier as never)
      : null;
    if (row.approvedTier && !verdict) problems.push("approved_tier is set but there is no per-person range to derive a level from");
    if (row.approvedTier && row.status !== "verified") problems.push("approved_tier is set but the status is not verified");
    if (row.approvedRates && !lodge) problems.push("approved_rates is set but the lodge was not found");
    return { row, lodge, ppLow, ppHigh, verdict, levelsMoved, problems };
  });
  const withoutRate = lodges.filter((l) => !used.has(l.id));
  return { plan, withoutRate };
}

/** Lodges per level now, and per level if every proposed level were applied (lodges without a rate keep theirs). */
export function poolCounts(lodges: LodgeRef[], plan: PlanRow[]): { now: Record<string, number>; proposed: Record<string, number> } {
  const now: Record<string, number> = {}, proposed: Record<string, number> = {};
  for (const t of BUDGET_TIERS) { now[t] = 0; proposed[t] = 0; }
  const newTier = new Map<string, string>();
  // A flag you have not got right yet (approved_* on a provisional row) does not hide the proposed level here.
  for (const p of plan) if (p.lodge && p.verdict && p.problems.every((x) => x.startsWith("approved_"))) newTier.set(p.lodge.id, p.verdict.tier);
  for (const l of lodges) {
    if (l.budgetTier in now) now[l.budgetTier]++;
    const t = newTier.get(l.id) ?? l.budgetTier;
    if (t in proposed) proposed[t]++;
  }
  return { now, proposed };
}

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const qOrNull = (s: string) => (s.trim() === "" ? "NULL" : q(s));

/**
 * SQL for the Supabase SQL Editor, ONLY for rows with approved_rates = yes (and the level only with approved_tier = yes).
 * The script never runs it. Snake_case column names, as in prisma/schema.prisma.
 */
export function buildSql(plan: PlanRow[], checkedOn: string): { sql: string; ratesWritten: number; tiersChanged: number } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkedOn)) throw new Error(`buildSql: checkedOn "${checkedOn}" is not YYYY-MM-DD`);
  const lines: string[] = ["BEGIN;", ""];
  let ratesWritten = 0, tiersChanged = 0;
  for (const p of plan) {
    if (!p.row.approvedRates || !p.lodge || p.problems.some((x) => !x.startsWith("approved_tier"))) continue;
    const sets = [
      `price_basis = ${q(p.row.priceBasis)}`,
      `rate_pp_low_usd = ${p.ppLow ?? "NULL"}`,
      `rate_pp_high_usd = ${p.ppHigh ?? "NULL"}`,
      `board_basis = ${qOrNull(p.row.boardBasis)}`,
      `price_fees_note = ${qOrNull(p.row.feesNote)}`,
      `price_source_url = ${qOrNull(p.row.sourceUrl)}`,
      `price_checked_on = ${q(checkedOn)}`,
      `price_rate_year = ${p.row.rateYear ?? "NULL"}`,
      `price_status = ${q(p.row.status)}`,
    ];
    const tierOk = p.row.approvedTier && p.verdict && p.row.status === "verified" && p.problems.length === 0;
    if (tierOk && p.verdict) {
      sets.push(`budget_tier = ${q(p.verdict.tier)}`);
      if (p.levelsMoved) tiersChanged++;
    }
    lines.push(`-- ${p.lodge.name}${tierOk && p.verdict ? ` (${p.lodge.budgetTier} -> ${p.verdict.tier})` : ""}`);
    lines.push(`UPDATE lodges SET ${sets.join(", ")} WHERE id = ${q(p.lodge.id)};`);
    ratesWritten++;
  }
  lines.push("", `-- Check: ${ratesWritten} row(s) should now have a price_status`, `SELECT count(*) AS rows_with_status FROM lodges WHERE price_status IS NOT NULL;`, "", "COMMIT;", "");
  return { sql: lines.join("\n"), ratesWritten, tiersChanged };
}