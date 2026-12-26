// lib/pricing/loadCardPrices.ts
// SERVER-ONLY. Reads the checked-rate fields for the given lodges and returns the card price text for the ones that may
// be shown. Best-effort by design: if the read fails, the journey still works and the cards simply have no price line.

import { prisma } from "@/lib/db/client";
import { cardPriceFromRow } from "@/lib/pricing/cardPrice";
import type { CardPrice } from "@/types/journey";

export async function loadCardPrices(lodgeIds: string[]): Promise<Map<string, CardPrice>> {
  const out = new Map<string, CardPrice>();
  const ids = Array.from(new Set(lodgeIds));
  if (ids.length === 0) return out;
  try {
    const rows = await prisma.lodge.findMany({
      where: { id: { in: ids } },
      select: {
        id: true, priceStatus: true, ratePpLowUsd: true, ratePpHighUsd: true,
        boardBasis: true, priceFeesNote: true, priceCheckedOn: true, priceRateYear: true,
      },
    });
    const today = new Date();
    for (const r of rows) {
      const price = cardPriceFromRow(r, today);
      if (price) out.set(r.id, price);
    }
  } catch (error) {
    console.error("Could not load card prices (cards will show no price):", error);
  }
  return out;
}