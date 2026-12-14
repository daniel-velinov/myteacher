"use client";

import { emptyMidtermSession, midtermSessionId, midtermUrl } from "@/english/midterm";
import { EnglishPracticeCardActions } from "./english-practice-card-actions";
import { useGameSession } from "./use-game-session";

export function MidtermPartAction({ test, id, label, total }: { test: number; id: string; label: string; total: number }) {
  const [{ index, reaction, selected, selectedWord, typedAnswer, letterPlacements }, update] = useGameSession(
    midtermSessionId(test, id), emptyMidtermSession, (state) => state.index + Number(state.reaction === "correct"),
  );
  return (
    <EnglishPracticeCardActions href={`${midtermUrl}/${test}/${id}`} label={`Test ${test} · ${label}`}
      completed={index + Number(reaction === "correct")} total={total}
      started={index > 0 || selected !== null || Boolean(selectedWord || typedAnswer?.trim()) || Object.keys(letterPlacements ?? {}).length > 0}
      onReplay={index === total ? () => update(emptyMidtermSession) : undefined} />
  );
}
