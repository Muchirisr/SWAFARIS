"use client";

import Image from "next/image";
import Link from "next/link";
import { useJourney } from "@/components/providers/JourneyProvider";
import { NoJourney } from "@/components/journey/NoJourney";
import { Container } from "@/components/layout/Container";
import { ExperienceCard } from "@/components/journey/ExperienceCard";
import { CompassRow } from "@/components/journey/CompassRow";
import { Section } from "@/components/layout/Section";
import { getIdentityImagePath } from "@/lib/utils/images";

const TIER_LABEL: Record<string, string> = {
  exceptional: "Exceptional Fit", strong: "Strong Alignment", supporting: "Supporting Experience", excluded: "",
};

export default function BlueprintPage() {
  const { blueprint } = useJourney();
    if (!blueprint) return <NoJourney />;
  const data = blueprint;

  return (
    <main className="wash min-h-screen">
      <Section className="relative overflow-hidden pt-16 pb-10 md:pt-24 md:pb-16 text-center">
        <div className="absolute inset-0">
          <Image
            src={getIdentityImagePath(data.identitySlug)}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-25 blur-[2px]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/60 via-neutral-950/85 to-neutral-950" />
        </div>
        <Container className="relative z-10">
          <p className="text-gold uppercase tracking-[0.3em] text-sm mb-6">Your Travel Identity</p>
          <h1 className="gold-text font-display text-4xl sm:text-5xl md:text-7xl font-medium mb-8">{data.identityTitle}</h1>
        </Container>
      </Section>

      <Section>
        <Container>
          <h2 className="text-lg text-gold uppercase tracking-[0.2em] mb-8 text-center">Your Route</h2>
          <ol className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 md:gap-6 max-w-sm md:max-w-none mx-auto">
            {data.architecture.map((stage, i) => (
              <li key={stage.lodgeId} className="flex items-center gap-4 md:flex-1 md:flex-col md:text-center">
                <span className="w-9 h-9 shrink-0 rounded-full bg-gold text-neutral-950 flex items-center justify-center font-semibold">
                  {i + 1}
                </span>
                <div>
                  <p className="font-medium">{stage.title}</p>
                  <p className="hidden md:block text-sm text-neutral-500 mt-1">{stage.purpose}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section className="bg-neutral-900">
        <Container>
          <h2 className="font-display text-2xl text-gold tracking-wide mb-10 text-center">Recommended Experiences</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {data.experienceCards.map((card) => (
              <ExperienceCard key={card.lodgeId} card={card} />
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container maxWidth="max-w-2xl" className="text-center">
          <h2 className="text-lg text-gold uppercase tracking-[0.2em] mb-6">Journey Philosophy</h2>
          <p className="text-xl md:text-2xl text-neutral-200 leading-relaxed font-light">{data.journeyPhilosophy}</p>
        </Container>
      </Section>

      <Section className="bg-neutral-900">
        <Container maxWidth="max-w-xl">
          <h2 className="text-lg text-gold uppercase tracking-[0.2em] mb-10 text-center">Your Journey Compass</h2>
          <div className="glass rounded-[28px] p-6 md:p-10">
            <CompassRow label="Adventure" left="Quiet Exploration" right="Wild Adventure" value={data.compass.adventure} />
            <CompassRow label="Journey Pace" left="Slow Immersion" right="Fast Expedition" value={data.compass.journeyPace} />
            <CompassRow label="Social Energy" left="Private Escape" right="Social Exploration" value={data.compass.socialEnergy} />
            <CompassRow label="Restoration" left="Deep Renewal" right="Constant Activity" value={data.compass.restoration} />
            <div className="text-center mt-10">
              <span className="inline-block px-4 py-2 rounded-full border border-gold/40 text-gold text-sm">
                {data.compass.comfortPhilosophy}
              </span>
            </div>
          </div>
        </Container>
      </Section>

      <Section>
        <Container maxWidth="max-w-2xl" className="text-center">
          <h2 className="text-lg text-gold uppercase tracking-[0.2em] mb-6">Why This Journey Fits You</h2>
          <p className="text-lg text-neutral-300 leading-relaxed">{data.whyThisFits}</p>
        </Container>
      </Section>

      <Section className="bg-neutral-900 text-center">
        <Container>
          <h2 className="text-lg text-gold uppercase tracking-[0.2em] mb-6">Your Journey At A Glance</h2>
          <p className="text-2xl font-semibold mb-2">{data.summary.journeyStyle}</p>
          <p className="text-neutral-400 mb-1">{data.summary.duration}</p>
          <p className="text-neutral-400 mb-6">{data.summary.regions.join(" · ")}</p>
          <p className="text-neutral-300 italic mb-10">{data.summary.philosophy}</p>
          <Link href="/timeline" className="gold-btn inline-block rounded-full px-8 py-4 font-medium">
            View Your Journey Timeline
          </Link>
                    <p className="mt-5 text-sm text-neutral-400">
            Ready now?{" "}
            <Link href="/inquiry" className="text-gold underline underline-offset-4">
              Enquire about this journey
            </Link>
          </p>
        </Container>
      </Section>
    </main>
  );
}