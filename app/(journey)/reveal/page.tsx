"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useJourney } from "@/components/providers/JourneyProvider";
import { NoJourney } from "@/components/journey/NoJourney";
import type { JourneyBlueprint } from "@/types/journey";
import { Container } from "@/components/layout/Container";
import { PortraitLayer, PortraitToggle, useIdentityPortrait } from "@/components/journey/IdentityPortrait";
import { atLeast, REVEAL_CONTENT_MS, REVEAL_LINE_ONE_MS } from "@/lib/journey/pacing";

export default function RevealPage() {
  const { blueprint } = useJourney();
  if (!blueprint) return <NoJourney />;
  return <Reveal data={blueprint} />;
}

function Reveal({ data }: { data: JourneyBlueprint }) {
  const [stage, setStage] = useState(0);
  const portrait = useIdentityPortrait(data.identitySlug);

  useEffect(() => {
        // atLeast: a timer may only move forward, so it never pulls back a screen the traveler already skipped.
    const t1 = setTimeout(() => setStage((s) => atLeast(s, 1)), REVEAL_LINE_ONE_MS);
    const t2 = setTimeout(() => setStage((s) => atLeast(s, 2)), REVEAL_CONTENT_MS);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <main onClick={() => setStage((s) => atLeast(s, 2))} className="relative min-h-screen min-h-[100dvh] bg-neutral-950 flex items-center justify-center overflow-hidden py-16">
      <div className="absolute inset-0">
        <PortraitLayer portrait={portrait} title="" sizes="100vw" fitClass="object-[50%_25%]" />
        <div className="absolute inset-0 bg-neutral-950/85" />
      </div>

      <Container className="relative z-10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 64 }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
          className="h-[1px] bg-gold mx-auto mb-10"
        />

        <AnimatePresence mode="wait">
          {stage === 0 && (
            <motion.p
              key="s0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              className="text-neutral-300 text-lg md:text-xl font-light text-center"
            >
              We&rsquo;ve taken the time to understand how you travel.
            </motion.p>
          )}
          {stage === 1 && (
            <motion.p
              key="s1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              className="text-neutral-300 text-lg md:text-xl font-light text-center"
            >
              Your Kenyan journey begins with understanding.
            </motion.p>
          )}
          {stage === 2 && (
            <motion.div
              key="s2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
              className="grid gap-10 md:grid-cols-2 md:items-center md:gap-16"
            >
              <div className="order-2 text-center md:order-1 md:text-left">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                >
                  <p className="text-gold uppercase tracking-[0.4em] text-xs md:text-sm mb-6">Your Travel Identity</p>
                  <h1 className="gold-text font-display text-4xl sm:text-5xl md:text-6xl font-medium mb-10">{data.identityTitle}</h1>
                  <Link href="/blueprint" className="gold-btn inline-block rounded-full px-8 py-4 font-medium">
                    Reveal Your Journey
                  </Link>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 1.1, filter: "blur(12px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                transition={{ duration: 2.6, ease: "easeOut", delay: 0.3 }}
                className="order-1 mx-auto w-full max-w-lg md:order-2"
              >
                <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[28px]">
                  <PortraitLayer
                    portrait={portrait}
                    title={data.identityTitle}
                    sizes="(min-width: 768px) 512px, 90vw"
                    fitClass="object-top"
                  />
                </div>
                <div className="mt-5">
                  <PortraitToggle portrait={portrait} />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
            {stage < 2 && (
        <p className="absolute inset-x-0 bottom-8 z-10 text-center text-xs text-neutral-500">Tap to continue</p>
      )}
    </main>
  );
}