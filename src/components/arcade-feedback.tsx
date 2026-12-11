"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ExerciseOwl } from "./exercise-owl";
import { useExerciseSound } from "./use-exercise-sound";

export type GameFeedback = { reaction: "correct" | "retry"; message: string; attempt: number };

export function useArcadeFeedback(feedback: GameFeedback | null, save: (feedback: GameFeedback) => void) {
  const playSound = useExerciseSound();

  function report(correct: boolean, message: string) {
    const reaction = correct ? "correct" : "retry";
    save({ reaction, message, attempt: (feedback?.attempt ?? 0) + 1 });
    playSound(reaction);
  }

  return report;
}

export function ArcadeFeedback({ feedback, scroll = true }: { feedback: GameFeedback | null; scroll?: boolean }) {
  const region = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (feedback && scroll) region.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [feedback, scroll]);

  return (
    <div ref={region} className="practice-feedback arcade-feedback" role="status" aria-atomic="true">
      {feedback && <div className={`feedback ${feedback.reaction}`}>
        <ExerciseOwl key={feedback.attempt} reaction={feedback.reaction} />
        <div><strong>{feedback.reaction === "correct" ? "Браво!" : "Опитай пак."}</strong><p>{feedback.message}</p></div>
      </div>}
    </div>
  );
}

export function ArcadeResults({ replay }: { replay: () => void }) {
  return (
    <div className="arcade-results">
      <div className="actions">
        <button type="button" className="button game-primary" onClick={replay}>Играй отново</button>
        <Link href="/#games-heading" className="button secondary">Към игрите</Link>
      </div>
      <ExerciseOwl reaction="correct" />
    </div>
  );
}
