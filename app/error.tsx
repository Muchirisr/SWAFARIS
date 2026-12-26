"use client";
// app/error.tsx
// Shown when something breaks while a page is running. The traveller sees a
// calm message and a way forward. The error itself is only logged.
import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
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
    <main className="wash min-h-screen min-h-[100dvh] flex items-center">
      <div className="mx-auto w-full max-w-xl px-6 py-16 text-center">
        <p className="text-gold uppercase tracking-[0.3em] text-xs mb-4">Something went wrong</p>
        <h1 className="font-display text-3xl md:text-4xl font-semibold mb-4">
          That did not work as it should.
        </h1>
        <p className="text-neutral-400 mb-10 leading-relaxed">
          This is on our side, not yours. Please try again. If it keeps happening, start again from
          the beginning.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="gold-btn rounded-full px-8 py-4 font-medium"
          >
            Try again
          </button>
          <Link href="/" className="text-gold underline underline-offset-4">
            Back to the home page
          </Link>
        </div>
      </div>
    </main>
  );
}
