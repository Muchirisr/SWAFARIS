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
    <div className="relative h-[92vh] min-h-[560px] w-full overflow-hidden bg-neutral-950">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={getLodgeImagePath(heroLodgeId)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-neutral-950/40" />
      <div className="relative z-10 flex h-full flex-col items-center justify-end px-6 pb-20 text-center">
        <p className="mb-4 text-sm font-medium tracking-wide text-amber-300">A Swafaris Journey</p>
        <h1 className="max-w-4xl font-display text-5xl leading-[1.05] text-neutral-50 md:text-7xl">
          {identityTitle}
        </h1>
        <p className="mt-6 max-w-xl text-lg text-neutral-300">{journeyTheme}</p>
      </div>
    </div>
  );
}