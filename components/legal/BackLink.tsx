"use client";

import { useRouter } from "next/navigation";

export function BackLink() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) {
          router.back();
          return;
        }
        window.close();
        router.push("/");
      }}
      className="text-sm text-neutral-400 hover:text-gold"
    >
      ← Back
    </button>
  );
}