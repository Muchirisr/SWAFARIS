"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useJourney, type GenerateResult } from "@/components/providers/JourneyProvider";
import { Container } from "@/components/layout/Container";
import { PROCESSING_STAGE_MS } from "@/lib/journey/pacing";

const STAGES = [
  "Understanding your travel style...",
  "Matching experiences across Kenya...",
  "Designing your journey...",
  "Creating your Journey Blueprint...",
];

const ERROR_TEXT: Record<"rate_limited" | "failed", string> = {
  rate_limited:
    "Too many journeys were created from your connection in the last hour. Please try again a little later.",
  failed: "Something went wrong while creating your journey. Please try again.",
};

export default function ProcessingPage() {
  const router = useRouter();
  const { generateBlueprint } = useJourney();
  const [stage, setStage] = useState(0);
  const [result, setResult] = useState<GenerateResult | null>(null);
  const hasGenerated = useRef(false);

  const run = useCallback(() => {
    setResult(null);
    setStage(0);
    generateBlueprint().then(setResult);
  }, [generateBlueprint]);

  useEffect(() => {
    if (!hasGenerated.current) {
      hasGenerated.current = true;
      run();
    }
  }, [run]);

  const blueprintReady = result === "ok";
  const errored = result === "rate_limited" || result === "failed";

  useEffect(() => {
    if (errored) return;
    if (stage >= STAGES.length - 1) {
      if (!blueprintReady) return;
      const t = setTimeout(() => router.push("/reveal"), PROCESSING_STAGE_MS);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStage((s) => s + 1), PROCESSING_STAGE_MS);
    return () => clearTimeout(t);
  }, [stage, blueprintReady, errored, router]);
    // A tap moves on at once: straight to the reveal when the journey is ready, otherwise to the last line to wait there.
  function skip() {
    if (errored) return;
    if (blueprintReady) router.push("/reveal");
    else setStage(STAGES.length - 1);
  }

  // Starts ivory like the questions, then fades to the dark of the reveal.
  const dark = stage >= 1 && !errored;

  return (
    <main onClick={skip} className="relative min-h-screen min-h-[100dvh] flex items-center justify-center overflow-hidden bg-[#fbf7ef]">
      <div
        aria-hidden
        className={`absolute inset-0 wash transition-opacity duration-[1800ms] ease-in-out motion-reduce:transition-none ${
          dark ? "opacity-100" : "opacity-0"
        }`}
      />
      <Container className="relative text-center" maxWidth="max-w-xl">
        {errored ? (
          <div className="theme-light">
            <p className="text-xl text-neutral-100 mb-8">{ERROR_TEXT[result as "rate_limited" | "failed"]}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {result === "failed" && (
                <button type="button" onClick={run} className="gold-btn rounded-full px-8 py-4 font-medium">
                  Try again
                </button>
              )}
              <Link href="/begin" className="px-8 py-4 rounded-full border border-neutral-700 text-neutral-200">
                Back to the start
              </Link>
            </div>
          </div>
        ) : (
          <p
            key={stage}
            className={`text-xl md:text-2xl font-light animate-pulse transition-colors duration-[1800ms] motion-reduce:transition-none motion-reduce:animate-none ${
              dark ? "text-neutral-200" : "text-[#1f4d3a]"
            }`}
          >
            {STAGES[stage]}
          </p>
        )}
                {blueprintReady && !errored && (
          <button
            type="button"
            className={`mt-8 text-sm underline underline-offset-4 transition-colors duration-[1800ms] motion-reduce:transition-none ${
              dark ? "text-neutral-400" : "text-[#1f4d3a]/70"
            }`}
          >
            Continue
          </button>
        )}
      </Container>
    </main>
  );
}