"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getIdentityImagePath, getIdentityVariantPaths } from "@/lib/utils/images";
import { nextVariant, shouldAutoShift, usableVariants, type Missing } from "@/lib/utils/portraitCycle";

const SHIFT_MS = 6000;
const SYMBOLS = ["\u2640", "\u2642"] as const; // female sign, male sign
const LABELS = ["Show the first portrait", "Show the second portrait"] as const;

export type IdentityPortraitState = {
  slug: string;
  variants: [string, string];
  missing: Missing;
  shown: number;
  usable: number[];
  markMissing: (i: number) => void;
  select: (i: number) => void;
};

/** One shared state for every place an identity portrait is drawn: which variant shows, the timer, and missing files. */
export function useIdentityPortrait(slug: string): IdentityPortraitState {
  const variants = getIdentityVariantPaths(slug);
  const [active, setActive] = useState(0);
  const [manual, setManual] = useState(false);
  const [missing, setMissing] = useState<Missing>([false, false]);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (!shouldAutoShift(missing, manual, reduced)) return;
    const t = setInterval(() => setActive((a) => nextVariant(a, missing)), SHIFT_MS);
    return () => clearInterval(t);
  }, [missing, manual, reduced]);

  const usable = usableVariants(missing);
  const shown = usable.includes(active) ? active : usable[0];
  const markMissing = (i: number) => setMissing((m) => (i === 0 ? [true, m[1]] : [m[0], true]));
  const select = (i: number) => { setManual(true); setActive(i); };

  return { slug, variants, missing, shown, usable, markMissing, select };
}

/** Fills its parent. The default {slug}.jpg sits underneath, so a missing variant never leaves a gap. */
export function PortraitLayer({
  portrait,
  title,
  sizes,
  fitClass,
}: {
  portrait: IdentityPortraitState;
  title: string;
  sizes: string;
  fitClass: string;
}) {
  const { slug, variants, missing, shown, markMissing } = portrait;
  return (
    <>
      <Image src={getIdentityImagePath(slug)} alt={title} fill sizes={sizes} className={`object-cover ${fitClass}`} />
      {variants.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes={sizes}
          onError={() => markMissing(i)}
          className={`object-cover ${fitClass} transition-opacity duration-[1600ms] ease-in-out ${shown === i && !missing[i] ? "opacity-100" : "opacity-0"}`}
        />
      ))}
    </>
  );
}

/** The one female/male button pair. Shows only when both portraits exist. */
export function PortraitToggle({ portrait }: { portrait: IdentityPortraitState }) {
  const { usable, shown, select } = portrait;
  if (usable.length !== 2) return null;
  return (
    <div className="flex justify-center gap-3">
      {SYMBOLS.map((s, i) => (
        <button
          key={s}
          type="button"
          aria-label={LABELS[i]}
          aria-pressed={shown === i}
          onClick={() => select(i)}
          className={`h-9 w-9 rounded-full border text-lg backdrop-blur-md transition ${shown === i ? "border-gold bg-neutral-950/60 text-gold" : "border-neutral-600 bg-neutral-950/40 text-neutral-300 hover:border-gold/60"}`}
        >
          {s}
        </button>
      ))}
    </div>
  );
}