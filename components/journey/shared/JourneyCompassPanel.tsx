// components/journey/shared/JourneyCompassPanel.tsx
import type { JourneyCompass } from "@/types/journey";

const LABELS: Record<keyof JourneyCompass, string> = {
  adventure: "Adventure",
  journeyPace: "Pace",
  comfortPhilosophy: "Comfort",
  socialEnergy: "Social Energy",
  restoration: "Restoration",
};

export function JourneyCompassPanel({ compass }: { compass: JourneyCompass }) {
  const entries = Object.entries(compass) as [keyof JourneyCompass, string][];

  return (
    <section id="compass" className="bg-neutral-900 py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-12 text-center font-display text-3xl text-neutral-50 md:text-4xl">
          Your Journey Compass
        </h2>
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