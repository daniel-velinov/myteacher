"use client";

import { englishUrl } from "@/english/starters";
import { EnglishPracticeCardActions } from "./english-practice-card-actions";
import { emptyEnglishSession, englishSessionId } from "./english-session";
import { useGameSession } from "./use-game-session";

export function EnglishSetActions({ id, part, number, total }: { id: string; part: number; number: string; total: number }) {
  const [state, update] = useGameSession(englishSessionId(id), emptyEnglishSession, ({ unlocked }) => unlocked.length);
  return (
    <EnglishPracticeCardActions href={`${englishUrl}/${id}`} label={`Part ${part} Set ${number}`}
      completed={state.unlocked.length} total={total} started={Object.keys(state.answers).length > 0}
      onReplay={state.index === total ? () => update(emptyEnglishSession) : undefined} />
  );
}
