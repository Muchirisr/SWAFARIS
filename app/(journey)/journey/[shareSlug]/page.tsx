import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSharedJourney } from "@/lib/journey/getSharedJourney";
import { JourneyHero } from "@/components/journey/shared/JourneyHero";
import { JourneySectionNav } from "@/components/journey/shared/JourneySectionNav";
import { JourneyCompassPanel } from "@/components/journey/shared/JourneyCompassPanel";
import { JourneyStory, JourneySummaryCta } from "@/components/journey/shared/JourneyStoryAndCta";
import { JourneyTimeline } from "@/components/journey/shared/JourneyTimeline";
import { ExperienceCardsGrid } from "@/components/journey/shared/ExperienceCardsGrid";

interface PageProps {
  params: Promise<{ shareSlug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { shareSlug } = await params;
  const blueprint = await getSharedJourney(shareSlug);
  if (!blueprint) return { title: "Journey Not Found — Swafaris" };

  const title = `${blueprint.identityTitle} — A Swafaris Journey`;
  return {
    title,
    description: blueprint.journeyTheme,
    openGraph: { title, description: blueprint.journeyTheme },
  };
}

export default async function SharedJourneyPage({ params }: PageProps) {
  const { shareSlug } = await params;
  const blueprint = await getSharedJourney(shareSlug);

  if (!blueprint) notFound();

  const heroLodgeId = blueprint.timeline[0]?.lodgeId ?? blueprint.experienceCards[0]?.lodgeId;

  return (
    <main className="wash">
      <JourneyHero
        identityTitle={blueprint.identityTitle}
        journeyTheme={blueprint.journeyTheme}
        heroLodgeId={heroLodgeId}
      />
      <JourneySectionNav />
      <JourneyCompassPanel compass={blueprint.compass} identityTitle={blueprint.identityTitle} identitySlug={blueprint.identitySlug} />
      <JourneyStory journeyPhilosophy={blueprint.journeyPhilosophy} whyThisFits={blueprint.whyThisFits} />
      <JourneyTimeline chapters={blueprint.timeline} />
      <ExperienceCardsGrid cards={blueprint.experienceCards} />
      <JourneySummaryCta summary={blueprint.summary} />
    </main>
  );
}