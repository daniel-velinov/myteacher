"use client";

import { colouringCompleted, colouringSessionId, colouringTasks, emptyColouringSession } from "@/english/cefr-colouring";
import { cefrColouring, cefrListeningSessionId, cefrListeningUrl } from "@/english/cefr-listening";
import { emptyMidtermSession } from "@/english/midterm";
import { EnglishPracticeCardActions } from "./english-practice-card-actions";
import { useGameSession } from "./use-game-session";

export function CefrListeningActions({ id, number, total }: { id: string; number: string; total: number }) {
  const [{ index, reaction, selected, selectedWord, typedAnswer }, update] = useGameSession(
    cefrListeningSessionId(id), emptyMidtermSession, (state) => state.index + Number(state.reaction === "correct"),
  );
  return (
    <EnglishPracticeCardActions href={`${cefrListeningUrl}/${id}`} label={`Listening Part 3 · Set ${number}`}
      completed={index + Number(reaction === "correct")} total={total} started={index > 0 || selected !== null || Boolean(selectedWord || typedAnswer?.trim())}
      onReplay={index === total ? () => update(emptyMidtermSession) : undefined} />
  );
}

export function CefrColouringActions() {
  const [state, update] = useGameSession(colouringSessionId, emptyColouringSession, colouringCompleted);
  return (
    <EnglishPracticeCardActions href={`${cefrListeningUrl}/${cefrColouring.id}`} label={cefrColouring.title}
      completed={colouringCompleted(state)} total={colouringTasks.length} started={state.started}
      onReplay={state.index === colouringTasks.length ? () => update(emptyColouringSession) : undefined} />
  );
}
