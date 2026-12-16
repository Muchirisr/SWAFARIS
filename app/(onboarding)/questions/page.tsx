"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import type { OnboardingAnswers } from "@/types/stm";
import { ONBOARDING_SCREENS, type ScreenOption } from "@/data/onboardingScreens";
import { useJourney } from "@/components/providers/JourneyProvider";
import { QuestionCard } from "@/components/onboarding/QuestionCard";
import { Container } from "@/components/layout/Container";

export default function QuestionsPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { answers, setAnswer } = useJourney();
  const [index, setIndex] = useState(0);
  const [note, setNote] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [chosen, setChosen] = useState<ScreenOption | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lockedAt = useRef(0);

  const total = ONBOARDING_SCREENS.length;
  const screen = ONBOARDING_SCREENS[index];
  const isLast = index === total - 1;
  const autoAdvance = screen.groups.length === 1;
  const locked = chosen !== null;

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const isSelected = (option: ScreenOption) =>
    Object.entries(option.sets).every(([field, value]) => answers[field as keyof OnboardingAnswers] === value);
  const answered = screen.groups.every((group) => group.options.some(isSelected));

  function clearTimer() {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
  }

  function goNext() {
    clearTimer();
    setChosen(null);
    if (isLast) {
      setAnswer("hiddenIntent", note.trim());
      router.push("/processing");
    } else {
      setIndex((i) => i + 1);
    }
  }

  function choose(option: ScreenOption) {
    if (locked) return;
    for (const [field, value] of Object.entries(option.sets)) {
      if (value !== undefined) setAnswer(field as keyof OnboardingAnswers, value);
    }
    if (!autoAdvance) return;
    setChosen(option);
    lockedAt.current = Date.now();
    const wait = option.echo ? (reduce ? 600 : 900) : 350;
    timer.current = setTimeout(goNext, wait);
  }

  // Tapping anywhere while the line is showing moves on at once (ignoring the tap that chose the card).
  function skipWait() {
    if (locked && Date.now() - lockedAt.current > 250) goNext();
  }

  function goBack() {
    clearTimer();
    setChosen(null);
    setIndex((i) => Math.max(0, i - 1));
  }

  const rise = reduce ? 0 : 12;
  const stagger = reduce ? 0 : 0.06;
  let cardCount = 0;

  return (
        <main onClick={skipWait} className="theme-light min-h-screen min-h-[100dvh] wash flex flex-col">
      <div className="w-full h-1 bg-neutral-900">
        <div className="h-1 bg-gold transition-all duration-500" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      <div className="flex-1 flex items-center py-10">
        <Container maxWidth="max-w-3xl">
          <motion.div key={screen.id} initial={{ opacity: 0, y: rise }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: "easeOut" }}>
            <div className="flex items-center justify-between mb-5">
              <p className="text-gold uppercase tracking-[0.3em] text-xs">{screen.chapter}</p>
              {index > 0 && (
                <button type="button" onClick={goBack} className="text-sm text-neutral-500 hover:text-neutral-300">
                  &larr; Back
                </button>
              )}
            </div>

            {(index === 0 ? screen.intro : screen.lead) && (
              <p className="text-neutral-400 mb-3">{index === 0 ? screen.intro : screen.lead}</p>
            )}
            <h2 className="text-2xl md:text-3xl font-semibold mb-10 leading-snug">{screen.prompt}</h2>

            <div className="space-y-8">
              {screen.groups.map((group, gi) => (
                <div key={gi}>
                  {group.title && <p className="text-sm text-neutral-400 mb-3">{group.title}</p>}
                  <div className={group.options.length > 5 ? "grid gap-3 md:grid-cols-2" : "space-y-3"}>
                    {group.options.map((option) => {
                      const delay = Math.min(cardCount++, 8) * stagger;
                      return (
                        <motion.div
                          key={option.label}
                          initial={{ opacity: 0, y: rise }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35, delay, ease: "easeOut" }}
                        >
                          <QuestionCard
                            label={option.label}
                            hint={option.hint}
                            selected={isSelected(option)}
                            dimmed={locked && chosen !== option}
                            onSelect={() => choose(option)}
                          />
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <p aria-live="polite" className="mt-6 min-h-[1.75rem] text-gold">
              {chosen?.echo && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
                  {chosen.echo}
                </motion.span>
              )}
            </p>

            {screen.allowNote && (
              <div className="mt-4">
                {noteOpen ? (
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Share anything that matters to your journey."
                    className="w-full min-h-[110px] rounded-2xl border border-neutral-800 bg-neutral-900 p-4 text-neutral-100 placeholder:text-neutral-600 focus:border-gold focus:outline-none"
                  />
                ) : (
                  <button type="button" onClick={() => setNoteOpen(true)} className="text-sm text-gold underline underline-offset-4">
                    {screen.noteLabel ?? "Add a note"} (optional)
                  </button>
                )}
              </div>
            )}

            {!autoAdvance && (
              <>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={!answered}
                  className="gold-btn mt-10 rounded-full px-8 py-4 font-medium disabled:opacity-50"
                >
                  {isLast ? "Create my journey" : "Continue"}
                </button>
                {screen.closing && <p className="mt-4 text-sm text-neutral-500">{screen.closing}</p>}
              </>
            )}
          </motion.div>
        </Container>
      </div>
    </main>
  );
}