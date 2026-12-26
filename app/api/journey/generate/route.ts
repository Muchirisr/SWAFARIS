import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/client";
import { buildJourneyBlueprint } from "@/lib/sre/buildBlueprint";
import { loadCardPrices } from "@/lib/pricing/loadCardPrices";
import { onboardingAnswersSchema } from "@/lib/validation/onboardingAnswers";
import type { OnboardingAnswers } from "@/types/stm";
import { checkRateLimit, clientKey } from "@/lib/security/rateLimit";
function toShareSlug(identityTitle: string): string {
  const base = identityTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const suffix = randomBytes(3).toString("hex"); // e.g. "a1b2c3"
  return `${base}-${suffix}`;
}

export async function POST(request: Request) {
  // Guard 0: cap how many journeys one connection can create per hour.
  const limit = await checkRateLimit("generate", clientKey(request), 20, 3600);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many journeys were created from your connection in the last hour. Please try again a little later." },
      { status: 429, headers: { "Retry-After": "3600" } },
    );
  }

  // Guard 1: the body must be parseable JSON.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  // Guard 2: the JSON must match the onboarding answers schema.
  // safeParse returns a result instead of throwing, so bad input becomes
  // a clear 400 with a list of problems, not an unhandled 500.
  const parsed = onboardingAnswersSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid onboarding answers.",
        issues: parsed.error.issues.map((issue) => ({
          field: issue.path.map(String).join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }
  const answers: OnboardingAnswers = parsed.data;

  // Critical path: if this fails, the traveler genuinely gets nothing,
  // so it fails loudly with a real error response.
  let blueprint;
  try {
    blueprint = await buildJourneyBlueprint(answers);
  } catch (error) {
    console.error("Journey generation failed:", error);
    return NextResponse.json(
      { error: "Failed to generate journey blueprint." },
      { status: 500 }
    );
  }
  // Best-effort: add the checked price (verified lodges only) to each card. A failure here never blocks the journey.
  // Prices are not saved with the blueprint: the shared page reads them fresh from the lodge.
  const prices = await loadCardPrices(blueprint.experienceCards.map((card) => card.lodgeId));
  blueprint = {
    ...blueprint,
    experienceCards: blueprint.experienceCards.map((card) => ({ ...card, price: prices.get(card.lodgeId) ?? null })),
  };
  // Best-effort side path: saving is a bonus, not the point. A failure
  // here is logged, but the traveler still gets their blueprint.
  // The blueprint is nested inside the session create, so Prisma runs
  // both as ONE transaction: all saved, or nothing saved.
  let saved: { blueprintId: string; shareSlug: string } | null = null;
  try {
    const session = await prisma.onboardingSession.create({
      data: {
        answers: answers as unknown as Prisma.InputJsonValue,
        completedAt: new Date(),
        blueprint: {
          create: {
            identityTitle: blueprint.identityTitle,
            identitySlug: blueprint.identitySlug,
            journeyTheme: blueprint.journeyTheme,
            journeyPhilosophy: blueprint.journeyPhilosophy,
            compass: blueprint.compass as unknown as Prisma.InputJsonValue,
            whyThisFits: blueprint.whyThisFits,
            summary: blueprint.summary as unknown as Prisma.InputJsonValue,
            shareSlug: toShareSlug(blueprint.identityTitle),
            chapters: {
              create: blueprint.timeline.map((chapter, index) => ({
                lodgeId: chapter.lodgeId,
                dayRange: chapter.dayRange,
                title: chapter.title,
                region: chapter.region,
                purpose: chapter.purpose,
                highlights: chapter.highlights,
                order: index,
              })),
            },
            cards: {
              create: blueprint.experienceCards.map((card, index) => ({
                lodgeId: card.lodgeId,
                tags: card.tags,
                emotionalDescription: card.emotionalDescription,
                whySelected: card.whySelected,
                tier: card.tier,
                order: index,
              })),
            },
          },
        },
      },
      include: { blueprint: { select: { id: true, shareSlug: true } } },
    });

    if (session.blueprint) {
      saved = {
        blueprintId: session.blueprint.id,
        shareSlug: session.blueprint.shareSlug,
      };
    }
  } catch (error) {
    console.error("Failed to persist journey blueprint:", error);
  }

  return NextResponse.json({ blueprint, saved });
}
