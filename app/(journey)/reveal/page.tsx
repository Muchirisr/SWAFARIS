"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useJourney } from "@/components/providers/JourneyProvider";
import { sampleBlueprint } from "@/config/demo";
import { Container } from "@/components/layout/Container";
import { getHeroImagePath, getIdentityImagePath } from "@/lib/utils/images";

export default function RevealPage() {
  const { blueprint } = useJourney();
  const data = blueprint ?? sampleBlueprint;
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 2200);
    const t2 = setTimeout(() => setStage(2), 4600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <main className="relative min-h-screen min-h-[100dvh] bg-neutral-950 flex items-center justify-center overflow-hidden py-16">
      {/* Generic blurred backdrop — unchanged, present through every stage */}
      <div className="absolute inset-0">
        <Image src={getHeroImagePath()} alt="" fill sizes="100vw" className="object-cover opacity-20 blur-sm scale-105" />
        <div className="absolute inset-0 bg-neutral-950/85" />
      </div>

      <Container className="relative z-10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 64 }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
          className="h-[1px] bg-amber-400 mx-auto mb-10"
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
                  <p className="text-amber-400 uppercase tracking-[0.4em] text-xs md:text-sm mb-6">Your Travel Identity</p>
                  <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium text-white mb-10">{data.identityTitle}</h1>
                  <Link href="/blueprint" className="inline-block px-8 py-4 rounded-full bg-amber-400 text-neutral-950 font-medium hover:bg-amber-300 transition-colors">
                    Reveal Your Journey
                  </Link>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 1.1, filter: "blur(12px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                transition={{ duration: 2.6, ease: "easeOut", delay: 0.3 }}
                className="relative order-1 mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[28px] md:order-2"
              >
                <Image
                  src={getIdentityImagePath(data.identitySlug)}
                  alt={data.identityTitle}
                  fill
                  sizes="(min-width: 768px) 400px, 90vw"
                  className="object-cover"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </main>
  );
}