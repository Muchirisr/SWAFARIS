// components/journey/shared/ExperienceCardsGrid.tsx
import Image from "next/image";
import Link from "next/link";
import { getLodgeTour } from "@/data/media";
import { getLodgeImagePath } from "@/lib/utils/images";
import { CardPrice } from "@/components/journey/shared/CardPrice";
import type { ExperienceCard } from "@/types/journey";

export function ExperienceCardsGrid({ cards }: { cards: ExperienceCard[] }) {
  return (
    <section id="stays" className="bg-neutral-900 py-24">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-12 text-center font-display text-3xl text-neutral-50 md:text-4xl">
          Where You&apos;ll Stay
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {cards.map((card) => (
            <div key={card.lodgeId} className="relative group overflow-hidden rounded-[28px] bg-neutral-950">
              {getLodgeTour(card.lodgeId) && (
                <Link href={`/lodges/${card.lodgeId}`} aria-label={`See photos of ${card.name}`} className="absolute inset-0 z-10" />
              )}
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={getLodgeImagePath(card.lodgeId)}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 400px, 100vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                />
              </div>
              <div className="p-6">
                <p className="text-xs text-neutral-500">{card.region}</p>
                <h3 className="mt-1 font-display text-xl text-neutral-50">{card.name}</h3><CardPrice price={card.price} className="mt-3" />
                <p className="mt-3 text-sm text-neutral-300">{card.emotionalDescription}</p>
                {card.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-neutral-700 px-3 py-1 text-xs text-neutral-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {card.whySelected.length > 0 && (
                  <ul className="mt-4 space-y-1">
                    {card.whySelected.map((reason) => (
                      <li key={reason} className="text-sm text-neutral-400">
                        {reason}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}