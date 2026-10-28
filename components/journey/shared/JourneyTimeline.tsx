// components/journey/shared/JourneyTimeline.tsx
// components/journey/shared/JourneyTimeline.tsx
import Image from "next/image";
import { getLodgeImagePath } from "@/lib/utils/images";
import type { JourneyChapter } from "@/types/journey";

export function JourneyTimeline({ chapters }: { chapters: JourneyChapter[] }) {
  return (
    <section id="timeline" className="bg-neutral-950 py-24">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-12 text-center font-display text-3xl text-neutral-50 md:text-4xl">
          Day by Day
        </h2>
        <div className="flex flex-col gap-6">
          {chapters.map((chapter) => (
            <div
              key={`${chapter.lodgeId}-${chapter.dayRange}`}
              className="group relative min-h-[420px] overflow-hidden rounded-[28px] bg-neutral-900"
            >
              <Image
                src={getLodgeImagePath(chapter.lodgeId)}
                alt=""
                fill
                sizes="(min-width: 1024px) 768px, 100vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/10 to-transparent" />
              <div className="relative z-10 flex min-h-[420px] flex-col justify-end p-6 sm:p-8">
                <p className="text-sm font-medium text-gold">{chapter.dayRange}</p>
                <h3 className="mt-1 font-display text-2xl text-neutral-50 md:text-3xl">{chapter.title}</h3>
                <p className="mt-2 max-w-xl text-neutral-300">{chapter.purpose}</p>
                {chapter.highlights.length > 0 && (
                  <p className="mt-3 text-sm text-neutral-400">{chapter.highlights.join(", ")}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}