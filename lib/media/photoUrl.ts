// Public address of a photo in Supabase Storage. Server-side only: reads SUPABASE_URL.
import type { LodgeMediaManifest } from "@/data/media/types";

export function lodgePhotoUrl(manifest: LodgeMediaManifest, file: string): string | null {
  const base = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  return base ? `${base}/storage/v1/object/public/${manifest.bucket}/${manifest.folder}/${file}` : null;
}
