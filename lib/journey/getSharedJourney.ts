// lib/journey/getSharedJourney.ts
// Shared logic for loading a JourneyBlueprint by its public shareSlug.
// Used by BOTH app/api/journey/[shareSlug]/route.ts (external API
// consumers) and app/(journey)/journey/[shareSlug]/page.tsx (the public
// share page itself, server-rendered — no self-HTTP round trip). One
// query, one mapping, two callers.

import { prisma } from "@/lib/db/client";
import { ACT_TITLES } from "@/lib/sre/buildBlueprint";
import { cardPriceFromRow, type CardPriceRow } from "@/lib/pricing/cardPrice";
import type {
  JourneyBlueprint,
  JourneyArchitectureStage,
  ExperienceCard,
  JourneyChapter,
} from "@/types/journey";
import type { JourneyAct } from "@/types/jse";

const TITLE_TO_ACT = Object.fromEntries(
  Object.entries(ACT_TITLES).map(([act, title]) => [title, act as JourneyAct])
);

export async function getSharedJourney(shareSlug: string): Promise<JourneyBlueprint | null> {
  const row = await prisma.journeyBlueprint.findUnique({
    where: { shareSlug },
    include: {
      chapters: { orderBy: { order: "asc" }, include: { lodge: true } },
      cards: {
        orderBy: { order: "asc" },
        include: { lodge: { include: { experienceDna: true } } },
      },
    },
  });

  if (!row) return null;

  const identitySlug = (row as any).identitySlug as JourneyBlueprint["identitySlug"];

  const timeline: JourneyChapter[] = row.chapters.map((chapter) => ({
    dayRange: chapter.dayRange,
    title: chapter.title,
    region: chapter.region,
    purpose: chapter.purpose,
    lodgeId: chapter.lodgeId,
    highlights: chapter.highlights,
  }));

  const architecture: JourneyArchitectureStage[] = row.chapters.map((chapter) => ({
    act: TITLE_TO_ACT[chapter.title],
    title: chapter.title,
    purpose: chapter.purpose,
    lodgeId: chapter.lodgeId,
  }));
const today = new Date();
  const experienceCards: ExperienceCard[] = row.cards.map((card) => ({
    lodgeId: card.lodgeId,
    name: card.lodge.name,
    region: card.lodge.region,
    journeyRole: card.lodge.experienceDna!.journeyRole as ExperienceCard["journeyRole"],
    tags: card.tags,
    emotionalDescription: card.emotionalDescription,
    whySelected: card.whySelected,
    tier: card.tier as ExperienceCard["tier"],
        // The lodge row is already loaded, so the checked price costs no extra query. Verified, fresh rates only.
    price: cardPriceFromRow(card.lodge as unknown as CardPriceRow, today),
  }));

  return {
    identityTitle: row.identityTitle,
    identitySlug,
    journeyTheme: row.journeyTheme,
    journeyPhilosophy: row.journeyPhilosophy,
    compass: row.compass as unknown as JourneyBlueprint["compass"],
    whyThisFits: row.whyThisFits,
    architecture,
    experienceCards,
    timeline,
    summary: row.summary as unknown as JourneyBlueprint["summary"],
  };
}