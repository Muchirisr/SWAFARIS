// Share image for one journey. It shows only the journey title and theme, which
// the page already puts in its own title and description. Nothing about the traveller.
import { ImageResponse } from "next/og";
import { getSharedJourney } from "@/lib/journey/getSharedJourney";

export const alt = "A Swafaris journey";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export default async function Image({ params }: { params: Promise<{ shareSlug: string }> }) {
  const { shareSlug } = await params;

  let title = "A journey shaped for you";
  let theme = "A Kenya safari matched to how you like to travel.";
  try {
    const blueprint = await getSharedJourney(shareSlug);
    if (blueprint) {
      title = clip(blueprint.identityTitle, 60);
      theme = clip(blueprint.journeyTheme, 150);
    }
  } catch (err) {
    // A share image must never fail the link preview. Fall back to the generic text.
    console.error("Share image could not load the journey:", err);
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 90,
          background: "#0a0a0a",
          color: "#fafafa",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 10, color: "#efbf04" }}>
          A SWAFARIS JOURNEY
        </div>
        <div style={{ fontSize: 72, marginTop: 28, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 32, marginTop: 28, color: "#a3a3a3", lineHeight: 1.4 }}>
          {theme}
        </div>
      </div>
    ),
    size
  );
}
