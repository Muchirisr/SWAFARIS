"use client";

import { useEffect, useState } from "react";

const POSITION_MAP: Record<string, number> = {
  "Quiet Exploration": 10, "Balanced Exploration": 50, "Wild Adventure": 90,
  "Slow Immersion": 10, "Fast Expedition": 90,
  "Private Escape": 10, "Balanced Connection": 50, "Social Exploration": 90,
  "Constant Activity": 90, "Balanced Renewal": 50, "Deep Renewal": 10,
};

/** One compass axis: a glass gauge that fills from the centre toward the traveler's lean. */
export function CompassRow({ label, left, right, value }: { label: string; left: string; right: string; value: string }) {
  const target = POSITION_MAP[value] ?? 50;
  const [pos, setPos] = useState(50);

  useEffect(() => {
    const id = setTimeout(() => setPos(target), 250);
    return () => clearTimeout(id);
  }, [target]);

  const fillLeft = Math.min(pos, 50);
  const fillWidth = Math.abs(pos - 50);
  const ease = "ease-[cubic-bezier(0.16,1,0.3,1)] duration-[1400ms] motion-reduce:transition-none";

  return (
    <div className="mb-10 last:mb-0" role="img" aria-label={`${label}: ${value}`}>
      <p className="mb-4 text-sm tracking-wide text-neutral-300">{label}</p>

      <div className="relative h-2 rounded-full border border-white/10 bg-white/[0.06] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)] backdrop-blur-md">
        <div className="absolute left-1/2 top-1/2 h-3 w-px -translate-y-1/2 bg-white/20" />
        <div
          className={`absolute top-0 h-full rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light shadow-[0_0_12px_rgba(239,191,4,0.35)] transition-[left,width] ${ease}`}
          style={{ left: `${fillLeft}%`, width: `${fillWidth}%` }}
        />
        <div
          className={`absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/15 shadow-[0_4px_14px_rgba(0,0,0,0.45),0_0_18px_rgba(239,191,4,0.35),inset_0_1px_1px_rgba(255,255,255,0.7)] backdrop-blur-md transition-[left] ${ease}`}
          style={{ left: `${pos}%` }}
        >
          <span className="h-3 w-3 rounded-full bg-[radial-gradient(circle_at_30%_30%,#faecb4,#efbf04_60%,#6c5602)] shadow-[0_0_8px_rgba(239,191,4,0.8)]" />
        </div>
      </div>

      <div className="mt-4 flex justify-between text-xs">
        <span className={target < 50 ? "text-gold-light" : "text-neutral-500"}>{left}</span>
        <span className={target > 50 ? "text-gold-light" : "text-neutral-500"}>{right}</span>
      </div>
    </div>
  );
}