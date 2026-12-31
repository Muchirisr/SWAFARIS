// Lodges whose photo tour is live. Add a manifest here to switch its page on.
import { hemingwaysOlSekiMaraMedia } from "./hemingways-ol-seki-mara";
import type { LodgeMediaManifest } from "./types";

const LIVE: Record<string, LodgeMediaManifest> = {
  [hemingwaysOlSekiMaraMedia.lodgeId]: hemingwaysOlSekiMaraMedia,
};

export function getLodgeTour(lodgeId: string): LodgeMediaManifest | undefined {
  return Object.hasOwn(LIVE, lodgeId) ? LIVE[lodgeId] : undefined;
}
