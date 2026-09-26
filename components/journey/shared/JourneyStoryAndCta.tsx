// components/journey/shared/JourneyStoryAndCta.tsx
import Link from "next/link";
import type { JourneyBlueprint } from "@/types/journey";

export function JourneyStory({
  journeyPhilosophy,
  whyThisFits,
}: {
  journeyPhilosophy: string;
  whyThisFits: string;
}) {
  return (
    <section id="story" className="bg-neutral-950 py-24">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <p className="font-display text-2xl leading-relaxed text-neutral-100 md:text-3xl">
          {journeyPhilosophy}
        </p>
        <p className="mt-8 text-neutral-400">{whyThisFits}</p>
      </div>
    </section>
  );
}

export function JourneySummaryCta({ summary }: { summary: JourneyBlueprint["summary"] }) {
  return (
    <section className="bg-neutral-900 py-24">
      <div className="mx-auto max-w-xl px-6 text-center">
        <p className="text-sm text-neutral-500">{summary.duration}</p>
        <h2 className="mt-2 font-display text-3xl text-neutral-50">{summary.journeyStyle}</h2>
        <p className="mt-2 text-neutral-400">{summary.regions.join(", ")}</p>
        <p className="mt-6 text-neutral-300">{summary.philosophy}</p>
        <Link
          href="/inquiry"
          className="mt-10 inline-block rounded-full bg-amber-400 px-8 py-4 font-medium text-neutral-950 transition-colors hover:bg-amber-300"
        >
          Inquire About This Journey
        </Link>
      </div>
    </section>
  );
}