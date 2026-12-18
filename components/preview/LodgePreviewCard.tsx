// components/preview/LodgePreviewCard.tsx
"use client";

import { SafeImage } from "@/components/journey/shared/SafeImage";

export function LodgePreviewCard({
  name,
  region,
  imageSrc,
  credit,
}: {
  name: string;
  region: string;
  imageSrc: string;
  credit?: string;
}) {
  return (
    <div className="rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-950">
      <div className="relative h-72 md:h-[26rem] w-full bg-gradient-to-br from-neutral-800 to-neutral-900">
        <SafeImage
          src={imageSrc}
          alt={name}
          fill
          sizes="(min-width: 768px) 768px, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent" />
        <div className="absolute bottom-4 left-6 right-6">
          <h2 className="font-display text-3xl text-white font-medium">{name}</h2>
        </div>
      </div>
      <div className="p-6">
        <p className="text-sm text-neutral-500">{region}</p>
        <p className="mt-3 text-xs text-neutral-500">
          {credit ?? "Photo credit to be confirmed with the lodge."}
        </p>
      </div>
    </div>
  );
}