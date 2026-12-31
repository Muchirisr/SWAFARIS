"use client";

import { useState, type KeyboardEvent, type TouchEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MEDIA_GROUP_LABELS, MEDIA_GROUP_ORDER, type LodgePhoto } from "@/data/media/types";

export type TourPhoto = LodgePhoto & { src: string };

export function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="mb-6 text-sm text-neutral-400 hover:text-white"
    >
      Back
    </button>
  );
}

export function PhotoTour({ photos, credit }: { photos: TourPhoto[]; credit: string }) {
  const [index, setIndex] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);
  const photo = photos[index];
  const step = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX === null) return;
    const moved = e.changedTouches[0].clientX - touchX;
    if (Math.abs(moved) > 40) step(moved < 0 ? 1 : -1);
    setTouchX(null);
  };

  return (
    <section aria-label="Photo tour" onKeyDown={onKey}>
      <nav className="mb-4 flex flex-wrap gap-2">
        {MEDIA_GROUP_ORDER.map((group) => {
          const first = photos.findIndex((p) => p.group === group);
          if (first < 0) return null;
          const active = photo.group === group;
          return (
            <button
              key={group}
              type="button"
              aria-current={active}
              onClick={() => setIndex(first)}
              className={`rounded-full px-4 py-2 text-sm ${active ? "bg-neutral-800 text-white" : "text-neutral-400"}`}
            >
              {MEDIA_GROUP_LABELS[group]}
            </button>
          );
        })}
      </nav>

      <div
        tabIndex={0}
        onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
        className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl bg-neutral-950"
      >
        <Image
          key={photo.file}
          src={photo.src}
          alt={photo.alt}
          fill
          priority={index === 0}
          sizes="(min-width: 1024px) 976px, 100vw"
          className="object-contain"
        />
      </div>

      <p className="mt-4 text-neutral-300" aria-live="polite">{photo.caption}</p>

      <div className="mt-4 flex items-center justify-between">
        <button type="button" onClick={() => step(-1)} className="rounded-full border border-neutral-700 px-5 py-3 text-sm">
          Previous
        </button>
        <span className="text-sm text-neutral-500">
          {index + 1} of {photos.length}
        </span>
        <button type="button" onClick={() => step(1)} className="rounded-full border border-neutral-700 px-5 py-3 text-sm">
          Next
        </button>
      </div>

      <p className="mt-4 text-xs text-neutral-500">Photos: {credit}</p>
    </section>
  );
}
