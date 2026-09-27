// lib/travelerIdentity/identityLookup.ts
// Deterministic Identity Title lookup — never AI-generated.

import type { TravelerArchetype } from "@/types/common";

type Identity = { slug: string; title: string };

const IDENTITIES: Record<TravelerArchetype, Identity> = {
  Families: { slug: "anchor", title: "The Anchor" },
  Honeymooners: { slug: "devoted-dreamer", title: "The Devoted Dreamer" },
  "First-Time Safari Travelers": { slug: "first-spark", title: "The First Spark" },
  "Bleisure Explorers": { slug: "threshold-walker", title: "The Threshold Walker" },
  "Social Explorers": { slug: "gatherer", title: "The Gatherer" },
  "Slow Travelers": { slug: "deep-noticer", title: "The Deep Noticer" },
  "Solo Explorers": { slug: "lone-signal", title: "The Lone Signal" },
  "Nature Photographers": { slug: "quiet-witness", title: "The Quiet Witness" },
  "Luxury Adventurers": { slug: "untamed-elite", title: "The Untamed Elite" },
  "Burned-Out Executives": { slug: "reclaimer", title: "The Reclaimer" },
  Students: { slug: "hungry-mind", title: "The Hungry Mind" },
};

// Combination overrides refine the identity when a specific primary+secondary
// pairing has a stronger, more specific identity than the primary alone.
const COMBO_OVERRIDES: Partial<Record<string, Identity>> = {
  "Burned-Out Executives|Slow Travelers": IDENTITIES["Burned-Out Executives"],
  "Slow Travelers|Burned-Out Executives": IDENTITIES["Burned-Out Executives"],
  "Honeymooners|Luxury Adventurers": { slug: "private-world", title: "The Private World" },
  "Luxury Adventurers|Nature Photographers": { slug: "sovereign-eye", title: "The Sovereign Eye" },
};

export function resolveIdentity(
  primary: TravelerArchetype,
  secondary: TravelerArchetype
): Identity {
  const comboKey = `${primary}|${secondary}`;
  return COMBO_OVERRIDES[comboKey] ?? IDENTITIES[primary];
}

export function resolveIdentityTitle(
  primary: TravelerArchetype,
  secondary: TravelerArchetype
): string {
  return resolveIdentity(primary, secondary).title;
}