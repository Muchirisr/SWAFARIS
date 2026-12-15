"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { OnboardingAnswers } from "@/types/stm";
import { ONBOARDING_SCREENS, type ScreenOption } from "@/data/onboardingScreens";
import { useJourney } from "@/components/providers/JourneyProvider";
import { QuestionCard } from "@/components/onboarding/QuestionCard";
import { Container } from "@/components/layout/Container";

export default function QuestionsPage() {
  const router = useRouter();
  const { answers, setAnswer } = useJourney();
  const [index, setIndex] = useState(0);
  const [note, setNote] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);

  const total = ONBOARDING_SCREENS.length;
  const screen = ONBOARDING_SCREENS[index];
  const isLast = index === total - 1;
  const autoAdvance = screen.groups.length === 1;

  const isSelected = (option: ScreenOption) =>
    Object.entries(option.sets).every(([field, value]) => answers[field as keyof OnboardingAnswers] === value);
  const answered = screen.groups.every((group) => group.options.some(isSelected));

  function goNext() {
    if (isLast) {
      setAnswer("hiddenIntent", note.trim());
      router.push("/processing");
    } else {
      setIndex((i) => i + 1);
    }
  }

  function choose(option: ScreenOption) {
    for (const [field, value] of Object.entries(option.sets)) {
      if (value !== undefined) setAnswer(field as keyof OnboardingAnswers, value);
    }
    if (autoAdvance) goNext();
  }

  return (
    <main className="min-h-screen min-h-[100dvh] wash flex flex-col">
      <div className="w-full h-1 bg-neutral-900">
        <div className="h-1 bg-gold transition-all duration-500" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      <div className="flex-1 flex items-center py-10">
        <Container maxWidth="max-w-3xl">
          <div className="flex items-center justify-between mb-4">
            <p className="text-neutral-500 text-sm">Step {index + 1} of {total}</p>
            {index > 0 && (
              <button type="button" onClick={() => setIndex((i) => i - 1)} className="text-sm text-neutral-500 hover:text-neutral-300">
                &larr; Back
              </button>
            )}
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold mb-10 leading-snug">{screen.prompt}</h2>

          <div className="space-y-8">
            {screen.groups.map((group, gi) => (
              <div key={gi}>
                {group.title && <p className="text-sm text-neutral-400 mb-3">{group.title}</p>}
                <div className={group.options.length > 5 ? "grid gap-3 md:grid-cols-2" : "space-y-3"}>
                  {group.options.map((option) => (
                    <QuestionCard
                      key={option.label}
                      label={option.label}
                      selected={isSelected(option)}
                      onSelect={() => choose(option)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {screen.allowNote && (
            <div className="mt-8">
              {noteOpen ? (
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional: anything else that matters to your journey."
                  className="w-full min-h-[110px] rounded-2xl border border-neutral-800 bg-neutral-900 p-4 text-neutral-100 placeholder:text-neutral-600 focus:border-gold focus:outline-none"
                />
              ) : (
                <button type="button" onClick={() => setNoteOpen(true)} className="text-sm text-gold underline underline-offset-4">
                  Add a note (optional)
                </button>
              )}
            </div>
          )}

          {!autoAdvance && (
            <button
              type="button"
              onClick={goNext}
              disabled={!answered}
              className="gold-btn mt-10 rounded-full px-8 py-4 font-medium disabled:opacity-50"
            >
              {isLast ? "Create my journey" : "Continue"}
            </button>
          )}
        </Container>
      </div>
    </main>
  );
}