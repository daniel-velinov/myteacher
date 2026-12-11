"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { beachCards, beachPairCount } from "@/games/rounds";
import { ExerciseOwl } from "./exercise-owl";
import { useExerciseSound } from "./use-exercise-sound";
import { useGameSession } from "./use-game-session";

type BeachSession = { round: number; open: string[]; matched: number[]; status: string };
const initial: BeachSession = { round: 0, open: [], matched: [], status: "" };

export function BeachMemory() {
  const playSound = useExerciseSound();
  const [{ round, open, matched, status }, save] = useGameSession("beach", initial, ({ matched }) => matched.length);
  const heading = useRef<HTMLHeadingElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const replayButton = useRef<HTMLButtonElement>(null);
  const cards = beachCards(round);
  const complete = matched.length === beachPairCount;

  useEffect(() => {
    if (open.length !== 2) return;
    const timeout = window.setTimeout(() => save(({ open: current }) => current.length === 2 ? { open: [] } : {}), 1250);
    return () => window.clearTimeout(timeout);
  }, [open]);

  useEffect(() => {
    if (complete) {
      replayButton.current?.focus({ preventScroll: true });
      results.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    } else if (round > 0) {
      heading.current?.focus();
    }
  }, [complete, round]);

  function flip(card: (typeof cards)[number]) {
    if (open.includes(card.id) || open.length === 2 || matched.includes(card.pair)) return;
    const first = cards.find(({ id }) => id === open[0]);
    if (!first) {
      save({ open: [card.id], status: "" });
    } else if (first.pair === card.pair) {
      const nextMatched = [...matched, card.pair];
      save({ matched: nextMatched, open: [], status: `A match! ${card.word}.` });
      if (nextMatched.length === beachPairCount) playSound("correct");
    } else {
      save({ open: [...open, card.id], status: "The shells will close. Try another pair." });
    }
  }

  return (
    <section className="game-board beach-memory" lang="en" aria-labelledby="memory-title">
      <header className="memory-header">
        <h2 id="memory-title" ref={heading} tabIndex={-1}>{complete ? "You found every pair!" : "Flip two shells"}</h2>
        <p>Match a picture with its English word.</p>
        <strong>Pairs · {matched.length}/{beachPairCount}</strong>
      </header>
      <div className="memory-grid">
        {cards.map((card, index) => {
          const found = matched.includes(card.pair);
          const visible = found || open.includes(card.id);
          return (
            <button type="button" className="memory-shell" key={card.id} data-face={found ? "matched" : visible ? "open" : "closed"}
              aria-label={visible ? `${card.label}${found ? ", matched" : ""}` : `Shell ${index + 1}`}
              aria-disabled={visible || open.length === 2} onClick={() => flip(card)}>
              {visible ? <span className={card.picture ? "shell-picture" : "shell-word"}>{card.picture ?? card.word}</span> : <span aria-hidden="true">🐚</span>}
            </button>
          );
        })}
      </div>
      <footer className="memory-footer">
        <p className="game-feedback" role="status">{status}</p>
        {complete && (
          <div className="memory-results" ref={results}>
            <div className="actions">
              <button type="button" className="button game-primary" ref={replayButton} aria-describedby="memory-title" onClick={() => save({ ...initial, round: round + 1 })}>Play again</button>
              <Link href="/#games-heading" className="button secondary" lang="bg">Към игрите</Link>
            </div>
            <ExerciseOwl reaction="correct" />
          </div>
        )}
      </footer>
    </section>
  );
}
