// lib/utils/images.ts
// Presentation-layer only — maps lodge IDs and identity slugs to their photo paths.

export function getLodgeImagePath(lodgeId: string): string {
  return `/images/lodges/${lodgeId}.jpg`;
}

export function getHeroImagePath(): string {
  return "/images/hero/Hero-safari.jpg";
}

/** The default identity portrait (also the fallback while a variant is missing). */
export function getIdentityImagePath(slug: string): string {
  return `/images/identities/${slug}.jpg`;
}

/** [female, male] portraits for an identity. Either file may be missing: the component skips a missing one. */
export function getIdentityVariantPaths(slug: string): [string, string] {
  return [`/images/identities/${slug}-female.jpg`, `/images/identities/${slug}-male.jpg`];
}