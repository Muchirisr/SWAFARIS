// components/layout/Hero.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { getHeroImagePath } from "@/lib/utils/images";

export function Hero() {
  return (
    <section className="relative min-h-screen min-h-[100dvh] w-full overflow-hidden flex items-center justify-center">
      <motion.div
                initial={{ scale: 1.03 }}
        animate={{ scale: 1 }}
        transition={{ duration: 12, ease: "easeOut" }}
        className="absolute inset-0"
      >
        <Image
          src={getHeroImagePath()}
          alt="Kenyan savannah landscape"
          fill
          priority
          sizes="100vw"
                    className="object-cover object-[95%_center] md:object-center"
        />
      </motion.div>

      {/* Black overlay for white text, fading into the ivory page below */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.65)_0%,rgba(0,0,0,0.5)_65%,#fbf7ef_100%)]" />

      <div className="relative z-10 text-center px-6 max-w-3xl">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="font-display uppercase tracking-[0.4em] text-lg md:text-xl mb-8 font-medium text-[#faecb4]"
        >
          Swafaris
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.6 }}
          className="font-display text-4xl sm:text-5xl md:text-7xl font-medium leading-[1.05] mb-6 text-white"
        >
          A Kenya safari that starts with you.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="text-white/90 text-lg md:text-xl mb-10 max-w-xl mx-auto font-light leading-relaxed"
        >
          Answer a few honest questions about how you like to travel. We shape a personal safari
          journey across Kenya&rsquo;s lodges, set in an order that suits you.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link href="/begin" className="gold-btn rounded-full px-8 py-4 font-medium">
            Begin your journey
          </Link>
          <a
            href="#how-it-works"
            className="px-8 py-4 rounded-full border border-white/40 text-white font-medium hover:border-white/70 transition-colors backdrop-blur-sm"
          >
            How it works
          </a>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 2 }}
                    className="text-white/90 text-sm mt-6"
        >
          About two minutes. No payment, no commitment.
        </motion.p>
      </div>
    </section>
  );
}