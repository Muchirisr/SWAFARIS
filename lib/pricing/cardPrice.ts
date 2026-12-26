// lib/pricing/cardPrice.ts
// PURE (no database). Turns a lodge's checked-rate fields into the price text a traveler sees on a lodge card.
// A price is shown ONLY when it is "verified" (rule 6 in config/budgetTiers.ts), has both a low and a high, and is not
// stale (rule 7). Anything else returns null, and the card simply has no price line.
// The text is words and dollar amounts only, never a score. Rules: config/budgetTiers.ts. Check: scripts/card-price-check.ts.

import { priceIsShowable, rateIsStale } from "@/config/budgetTiers";
import type { CardPrice } from "@/types/journey";

/** The lodge fields this needs (the same names as prisma/schema.prisma). */
export interface CardPriceRow {
  priceStatus: string | null;
  ratePpLowUsd: number | null;
  ratePpHighUsd: number | null;
  boardBasis: string | null;
  priceFeesNote: string | null;
  priceCheckedOn: Date | null;
  priceRateYear: number | null;
}

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** "Full board plus (incl. activities)" becomes "Full board". Brackets and a trailing "plus" are dropped so a card stays short. */
export function shortBoard(board: string | null | undefined): string | null {
  if (!board) return null;
  const t = board.replace(/\s*\([^)]*\)/g, "").replace(/\s+plus$/i, "").replace(/\s+/g, " ").trim();
  return t ? t : null;
}

export function cardPriceFromRow(row: CardPriceRow, today: Date = new Date()): CardPrice | null {
  if (!priceIsShowable(row.priceStatus)) return null;
  const low = row.ratePpLowUsd, high = row.ratePpHighUsd;
  if (low === null || high === null || !Number.isFinite(low) || !Number.isFinite(high) || low < 0 || low > high) return null;
  // No check date, or an old one: do not show a rate we cannot vouch for.
  if (!row.priceCheckedOn || rateIsStale(row.priceCheckedOn, row.priceRateYear, today)) return null;

  const varies = low !== high;
  const rangeText = varies ? `${usd(low)} \u2013 ${usd(high)} per person, per night` : `${usd(low)} per person, per night`;
  const detailParts = [shortBoard(row.boardBasis), varies ? "varies by season" : null].filter((x): x is string => Boolean(x));
  const hasFees = Boolean(row.priceFeesNote && row.priceFeesNote.trim());
  return {
    rangeText,
    detailText: detailParts.length ? detailParts.join(" \u00b7 ") : null,
    noteText: hasFees ? "Indicative. Some fees and extras may not be included. Confirmed when you enquire." : "Indicative. Confirmed when you enquire.",
  };
}