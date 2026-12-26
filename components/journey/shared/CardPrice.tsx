// components/journey/shared/CardPrice.tsx
// The price block on a lodge card. Renders nothing when the lodge has no verified price.
import type { CardPrice as CardPriceType } from "@/types/journey";

export function CardPrice({ price, className = "" }: { price?: CardPriceType | null; className?: string }) {
  if (!price) return null;
  return (
    <div className={className}>
      <p className="text-sm font-medium text-neutral-100">{price.rangeText}</p>
      {price.detailText && <p className="mt-0.5 text-xs text-neutral-400">{price.detailText}</p>}
      <p className="mt-0.5 text-xs text-neutral-500">{price.noteText}</p>
    </div>
  );
}