// app/opengraph-image.tsx
// The default share image (WhatsApp, iMessage, social) for every page without its own.
import { ImageResponse } from "next/og";

export const alt = "Swafaris: Discover Kenya, your way";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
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
        <div style={{ fontSize: 30, letterSpacing: 10, color: "#efbf04" }}>SWAFARIS</div>
        <div style={{ fontSize: 76, marginTop: 28, lineHeight: 1.1 }}>
          Discover Kenya, your way.
        </div>
        <div style={{ fontSize: 34, marginTop: 28, color: "#a3a3a3" }}>
          A safari shaped around how you like to travel.
        </div>
      </div>
    ),
    size
  );
}
