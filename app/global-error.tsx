"use client";
// app/global-error.tsx
// Last line of defence: used only if the root layout itself fails. It replaces the
// whole page, so it brings its own <html> and <body> and uses plain inline styles.
import { useEffect } from "react";

export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0a0a",
          color: "#fafafa",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: 28, marginBottom: 12 }}>Something went wrong.</h1>
          <p style={{ color: "#a3a3a3", lineHeight: 1.6, marginBottom: 24 }}>
            This is on our side, not yours. Please try again.
          </p>
          <button
            type="button"
            onClick={() => unstable_retry()}
            style={{
              background: "#efbf04",
              color: "#1a1002",
              border: 0,
              borderRadius: 999,
              padding: "14px 32px",
              fontSize: 16,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
