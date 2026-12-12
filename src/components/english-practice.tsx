"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type FormEvent } from "react";
import { cefrPracticeUrl, englishUrl, type EnglishPicture, type EnglishSet } from "@/english/starters";
import { emptyEnglishSession, englishSessionId } from "./english-session";
import { ExerciseOwl } from "./exercise-owl";
import { useExerciseSound } from "./use-exercise-sound";
import { useGameSession } from "./use-game-session";

export function EnglishIllustration({ picture }: { picture: EnglishPicture }) {
  if (picture.tile === undefined) {
    return <Image className="english-scene" src={picture.src} width={1050} height={700} alt={picture.alt} unoptimized />;
  }
  return <div className="english-picture" role="img" aria-label={picture.alt} style={{
    aspectRatio: picture.aspect,
    backgroundImage: `url(${picture.src})`,
    backgroundPosition: `${(picture.tile % 4) * 100 / 3}% ${Math.floor(picture.tile / 4) * 50}%`,
  }} />;
}

export function EnglishPractice({ set, nextId }: { set: EnglishSet; nextId?: string }) {
  const [{ index, answers, unlocked, reaction, attempts }, update] = useGameSession(
    englishSessionId(set.id), emptyEnglishSession, ({ unlocked }) => unlocked.length,
  );
  const checked = reaction !== null;
  const heading = useRef<HTMLHeadingElement>(null);
  const advance = useRef<HTMLButtonElement>(null);
  const playSound = useExerciseSound();
  const total = set.questions.length;
  const complete = index === total;
  const visible = set.scene ? set.questions.map((_, n) => n) : [index];
  const ready = visible.every((n) => answers[n]);
  const success = visible.every((n) => unlocked.includes(n));
  const artwork = set.scene ?? set.questions[index]?.picture;

  useEffect(() => {
    if (index > 0) heading.current?.focus();
  }, [index]);

  useEffect(() => {
    if (success) advance.current?.focus({ preventScroll: true });
  }, [success]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (success) {
      update({ index: set.scene ? total : index + 1, reaction: null });
      return;
    }
    if (!ready) return;
    const correct = visible.filter((n) => answers[n] === set.questions[n].answer);
    const outcome = correct.length === visible.length ? "correct" : "retry";
    update((current) => ({ unlocked: [...new Set([...current.unlocked, ...correct])], reaction: outcome, attempts: current.attempts + 1 }));
    playSound(outcome);
  }

  if (complete) return (
    <section className="work-card english-results">
      <h2 tabIndex={-1} ref={heading}>Well done!</h2>
      <p>You answered all {total} questions.</p>
      <ExerciseOwl reaction="correct" />
      <div className="actions">
        {nextId && <Link className="button primary" href={`${englishUrl}/${nextId}`}>Next set</Link>}
        <button type="button" className="button secondary" onClick={() => update(emptyEnglishSession)}>Try again</button>
        <a className="button secondary" href={cefrPracticeUrl}>All practice sets</a>
      </div>
    </section>
  );

  return (
    <section className="work-card english-practice">
      <div className="activity-header">
        <div className="quiz-progress">
          <strong>{set.scene ? `${unlocked.length} of ${total} correct` : `Question ${index + 1} of ${total}`}</strong>
          <div className="progress-trail" role="progressbar" aria-label="Correct answers" aria-valuenow={unlocked.length} aria-valuemax={total}>
            {set.questions.map((_, n) =>
              <span key={n} data-step={unlocked.includes(n) ? "done" : !set.scene && n === index ? "current" : "pending"} aria-hidden="true">
                {unlocked.includes(n) ? "✦" : n + 1}
              </span>)}
          </div>
        </div>
        <h2 ref={heading} tabIndex={-1}>{set.scene ? "Look at the photo." : set.questions[index].statement}</h2>
      </div>
      <form className={set.scene ? "english-photo-task" : "english-picture-task"} onSubmit={submit}>
        {artwork && <EnglishIllustration picture={artwork} />}
        <div className="english-answers">
          {visible.map((n) => {
            const question = set.questions[n];
            const correct = unlocked.includes(n);
            return (
              <fieldset key={n} className="choices answer-choices english-choice" disabled={correct}
                data-outcome={correct ? "correct" : checked ? "retry" : undefined}>
                <legend>{set.scene ? question.statement : "Does the sentence match the picture?"}</legend>
                {(["Yes", "No"] as const).map((answer) => (
                  <label className="choice" key={answer}>
                    <input type="radio" name={`answer-${n}`} value={answer} checked={answers[n] === answer}
                      onChange={() => update((current) => ({ answers: { ...current.answers, [n]: answer }, reaction: null }))} />
                    <span className="choice-face">{answer}<i className="selection-mark" aria-hidden="true">✓</i></span>
                  </label>
                ))}
                {set.scene && (correct || checked) && (
                  <p className="english-answer-status">{correct ? `✓ ${question.explanation}` : "Try this one again."}</p>
                )}
              </fieldset>
            );
          })}
        </div>
        <div className="practice-footer english-practice-footer">
          <div className="actions">
            <button type="submit" className="button primary practice-submit" ref={advance} disabled={!ready}>
              <span aria-hidden={success}>Check</span>
              <span aria-hidden={!success}>{set.scene || index + 1 === total ? "See results" : "Next question"}</span>
            </button>
          </div>
          <div className="practice-feedback" role="status" aria-atomic="true">
            {reaction && <div className={`feedback ${reaction}`}>
              <ExerciseOwl key={attempts} reaction={reaction} />
              <div><strong>{reaction === "correct" ? "Well done!" : "Try again."}</strong>
                <p>{reaction === "retry" ? "Look at the picture again." : set.scene ? "All five answers are correct." : set.questions[index].explanation}</p></div>
            </div>}
          </div>
        </div>
      </form>
    </section>
  );
}
