"use client";

import { createContext, useCallback, useContext, useState } from "react";
import type { OnboardingAnswers } from "@/types/stm";
import type {
  JourneyBlueprint,
  SavedJourneyRef,
  GenerateJourneyResponse,
} from "@/types/journey";

type PartialAnswers = Partial<OnboardingAnswers>;
export type GenerateResult = "ok" | "rate_limited" | "failed";

interface JourneyContextValue {
  answers: PartialAnswers;
  setAnswer: (id: keyof OnboardingAnswers, value: string) => void;
  blueprint: JourneyBlueprint | null;
  saved: SavedJourneyRef | null;
  generateBlueprint: () => Promise<GenerateResult>;
}

const JourneyContext = createContext<JourneyContextValue | null>(null);

export function JourneyProvider({ children }: { children: React.ReactNode }) {
  const [answers, setAnswers] = useState<PartialAnswers>({});
  const [blueprint, setBlueprint] = useState<JourneyBlueprint | null>(null);
  const [saved, setSaved] = useState<SavedJourneyRef | null>(null);

  const setAnswer = useCallback((id: keyof OnboardingAnswers, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }, []);

  const generateBlueprint = useCallback(async (): Promise<GenerateResult> => {
    try {
      const response = await fetch("/api/journey/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });

      if (response.status === 429) return "rate_limited";
      if (!response.ok) {
        console.error(`Journey generation failed: ${response.status}`);
        return "failed";
      }

      const result: GenerateJourneyResponse = await response.json();
      setBlueprint(result.blueprint);
      setSaved(result.saved);
      return "ok";
    } catch (err) {
      console.error("Journey generation failed:", err);
      return "failed";
    }
  }, [answers]);

  return (
    <JourneyContext.Provider
      value={{ answers, setAnswer, blueprint, saved, generateBlueprint }}
    >
      {children}
    </JourneyContext.Provider>
  );
}

export function useJourney() {
  const ctx = useContext(JourneyContext);
  if (!ctx) throw new Error("useJourney must be used within JourneyProvider");
  return ctx;
}