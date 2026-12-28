// data/media/types.ts
// Shape of a lodge photo manifest. The photo files themselves are NOT in the repository:
// they live in the public Supabase Storage bucket "lodge-media", under <folder>/<file>.
// Only this small list (file name, group, caption, alt text, credit) is kept in git.

export type MediaGroup = "setting" | "rooms" | "dining" | "experiences" | "views";

export const MEDIA_GROUP_LABELS: Record<MediaGroup, string> = {
  setting: "Setting",
  rooms: "Rooms",
  dining: "Dining and common areas",
  experiences: "Experiences and wildlife",
  views: "Views",
};

export const MEDIA_GROUP_ORDER: MediaGroup[] = ["setting", "rooms", "dining", "experiences", "views"];

export type LodgePhoto = {
  /** File name inside the lodge's folder in the bucket. */
  file: string;
  group: MediaGroup;
  caption: string;
  alt: string;
  width: number;
  height: number;
  /** Name the file had when the lodge supplied it (traceability only, never shown). */
  sourceFile: string;
  /** True for the photo suggested as the lodge page's main image. Muchiri can move it. */
  hero?: boolean;
};

export type LodgeMediaManifest = {
  lodgeId: string;
  bucket: "lodge-media";
  /** Folder inside the bucket. */
  folder: string;
  /** Credit line shown with every photo in this manifest. */
  credit: string;
  /** Matching row in docs/image-credits.md. */
  creditsRegisterRow: string;
  photos: LodgePhoto[];
};
