import Image from "next/image";
import type { JourneyCompass } from "@/types/journey";
import { getIdentityImagePath } from "@/lib/utils/images";

const LABELS: Record<keyof JourneyCompass, string> = {
  adventure: "Adventure",
  journeyPace: "Pace",
  comfortPhilosophy: "Comfort",
  socialEnergy: "Social Energy",
  restoration: "Restoration",
};

export function JourneyCompassPanel({
  compass,
  identityTitle,
  identitySlug,
}: {
  compass: JourneyCompass;
  identityTitle: string;
  identitySlug: string;
}) {
  const entries = Object.entries(compass) as [keyof JourneyCompass, string][];

  return (
    <section id="compass" className="bg-neutral-900 py-20">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-14 flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-neutral-700">
            <Image src={getIdentityImagePath(identitySlug)} alt={identityTitle} fill sizes="96px" className="object-cover" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-amber-300 mb-2">Your Travel Identity</p>
            <h2 className="font-display text-2xl text-neutral-50 md:text-3xl">{identityTitle}</h2>
          </div>
        </div>

        <h3 className="mb-12 text-center font-display text-3xl text-neutral-50 md:text-4xl">
          Your Journey Compass
        </h3>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[28px] bg-neutral-800 md:grid-cols-5">
          {entries.map(([key, value]) => (
            <div key={key} className="bg-neutral-900 px-6 py-8 text-center">
              <p className="text-xs text-neutral-500">{LABELS[key]}</p>
              <p className="mt-2 text-base text-neutral-100">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}