"use client";

import { motion } from "framer-motion";

export function QuestionCard({
  label, hint, selected, dimmed = false, onSelect,
}: { label: string; hint?: string; selected: boolean; dimmed?: boolean; onSelect: () => void }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={`w-full text-left px-6 py-4 rounded-2xl border transition-all duration-300 ${
        selected
          ? "border-gold bg-gold/10 text-gold shadow-[0_0_24px_rgba(239,191,4,0.18)]"
          : "border-neutral-800 bg-neutral-900 hover:border-neutral-600"
      } ${dimmed ? "opacity-40" : ""}`}
    >
      <span className="block">{label}</span>
      {hint && <span className={`mt-1 block text-sm ${selected ? "text-gold/70" : "text-neutral-500"}`}>{hint}</span>}
    </motion.button>
  );
}