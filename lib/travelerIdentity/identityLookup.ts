// lib/travelerIdentity/identityLookup.ts
// Deterministic Identity Title lookup — never AI-generated.

import type { TravelerArchetype } from "@/types/common";

type Identity = { slug: string; title: string };

const IDENTITIES: Record<TravelerArchetype, Identity> = {
  Families: { slug: "connected-wanderer", title: "The Connected Wanderer" },
  Honeymooners: { slug: "romantic-voyager", title: "The Romantic Voyager" },
  "First-Time Safari Travelers": { slug: "awakening-explorer", title: "The Awakening Explorer" },
  "Bleisure Explorers": { slug: "balanced-nomad", title: "The Balanced Nomad" },
  "Social Explorers": { slug: "kindred-traveler", title: "The Kindred Traveler" },
  "Slow Travelers": { slug: "conscious-explorer", title: "The Conscious Explorer" },
  "Solo Explorers": { slug: "solitary-wanderer", title: "The Solitary Wanderer" },
  "Nature Photographers": { slug: "patient-observer", title: "The Patient Observer" },
  "Luxury Adventurers": { slug: "bold-adventurer", title: "The Bold Adventurer" },
  "Burned-Out Executives": { slug: "restored-explorer", title: "The Restored Explorer" },
  Students: { slug: "curious-wayfarer", title: "The Curious Wayfarer" },
};

// Combination overrides refine the identity when a specific primary+secondary
// pairing has a stronger, more specific identity than the primary alone.
const COMBO_OVERRIDES: Partial<Record<string, Identity>> = {
  "Burned-Out Executives|Slow Travelers": IDENTITIES["Burned-Out Executives"],
  "Slow Travelers|Burned-Out Executives": IDENTITIES["Burned-Out Executives"],
  "Honeymooners|Luxury Adventurers": { slug: "intimate-adventurer", title: "The Intimate Adventurer" },
  "Luxury Adventurers|Nature Photographers": { slug: "bold-observer", title: "The Bold Observer" },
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