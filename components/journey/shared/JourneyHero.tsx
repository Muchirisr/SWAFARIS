// components/journey/shared/JourneyHero.tsx
import { getLodgeImagePath } from "@/lib/utils/images";

export function JourneyHero({
  identityTitle,
  journeyTheme,
  heroLodgeId,
}: {
  identityTitle: string;
  journeyTheme: string;
  heroLodgeId: string;
}) {
  return (
    <div className="relative min-h-[560px] w-full overflow-hidden bg-neutral-950 md:min-h-[92vh]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={getLodgeImagePath(heroLodgeId)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-neutral-950/40" />
      <div className="relative z-10 flex min-h-[560px] flex-col items-center justify-end px-6 py-14 text-center md:min-h-[92vh] md:pb-20">
        <p className="mb-4 text-sm font-medium tracking-wide text-amber-300">A Swafaris Journey</p>
        <h1 className="max-w-4xl font-display text-4xl leading-[1.05] text-neutral-50 sm:text-5xl md:text-7xl">
          {identityTitle}
        </h1>
        <p className="mt-6 max-w-xl text-base text-neutral-300 sm:text-lg">{journeyTheme}</p>
      </div>
    </div>
  );
}