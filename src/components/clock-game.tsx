"use client";

import Link from "next/link";
import { useEffect, useRef, type FormEvent } from "react";
import { clockAnswerMatches, clockHandValue, clockQuestion, clockRoundLength, clockTimeLabel, type ClockHand, type ClockTime } from "@/games/clock";
import { ClockFace, describeHand } from "./clock-face";
import { ExerciseOwl } from "./exercise-owl";
import { useExerciseSound } from "./use-exercise-sound";
import { useRoundGame, type SaveTask } from "./use-game-session";

const handNames = { hour: "Къса стрелка", minute: "Дълга стрелка" };

type ClockDraft = { selected: ClockTime | null; time: ClockTime | null; hand: ClockHand; feedback: "correct" | "retry" | null; attempts: number };
const emptyTask: ClockDraft = { selected: null, time: null, hand: "minute", feedback: null, attempts: 0 };

function ClockTask({ question, final, next, task, saveTask }: {
  question: ReturnType<typeof clockQuestion>;
  final: boolean;
  next: () => void;
  task: ClockDraft;
  saveTask: SaveTask<ClockDraft>;
}) {
  const playSound = useExerciseSound();
  const { selected, hand, feedback, attempts } = task;
  const time = task.time ?? (question.kind === "set" ? question.initial : question.answer);
  const footer = useRef<HTMLDivElement>(null);
  const correct = feedback === "correct";
  const exactTime = clockAnswerMatches(time, question.answer);

  useEffect(() => {
    if (attempts > 0) footer.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [attempts]);

  function moveHand(name: ClockHand, value: number) {
    if (!correct) saveTask({ time: { ...time, [name]: value } });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (correct) {
      next();
      return;
    }
    const response = question.kind === "set" ? time : selected;
    if (!response) return;
    const outcome = clockAnswerMatches(response, question.answer, question.kind === "set" ? 1 : 0) ? "correct" : "retry";
    saveTask({ feedback: outcome, attempts: attempts + 1 }, outcome === "correct");
    playSound(outcome);
  }

  const controls = question.kind === "set" ? { active: hand, disabled: correct, select: (hand: ClockHand) => saveTask({ hand }), move: moveHand } : undefined;

  return (
    <form className="clock-task" onSubmit={submit}>
      <div className="clock-stage"><ClockFace time={time} controls={controls} /></div>
      {question.kind === "read" ? (
        <fieldset className="choices answer-choices" disabled={correct}>
          <legend>Избери отговор</legend>
          {question.options.map((option) => (
            <label className="choice" key={clockTimeLabel(option)}>
              <input type="radio" name="clock-answer" checked={selected !== null && selected.hour === option.hour && selected.minute === option.minute}
                value={clockTimeLabel(option)} onChange={() => saveTask({ selected: option })} />
              <span className="choice-face">{clockTimeLabel(option)}<i className="selection-mark" aria-hidden="true">✓</i></span>
            </label>
          ))}
        </fieldset>
      ) : (
        <div className="clock-hand-controls" role="group" aria-label="Стрелки на часовника" aria-describedby="clock-keyboard-help">
          <p className="screen-reader-only" id="clock-keyboard-help">Използвай клавишите със стрелки, за да преместиш избраната стрелка.</p>
          {(["hour", "minute"] as const).map((name) => (
            <button type="button" className={`button clock-control-${name}`} key={name} disabled={correct}
              aria-pressed={hand === name} aria-label={`${handNames[name]}, ${describeHand(time, name)}`} onClick={() => saveTask({ hand: name })}
              onKeyDown={(event) => {
                const steps = name === "hour" ? 12 : 60;
                const forward = event.key === "ArrowRight" || event.key === "ArrowUp";
                if (!forward && event.key !== "ArrowLeft" && event.key !== "ArrowDown") return;
                event.preventDefault();
                const value = clockHandValue(name, (time[name] + (forward ? 1 : -1)) / steps);
                saveTask({ hand: name, time: { ...time, [name]: value } });
              }}>{handNames[name]}</button>
          ))}
        </div>
      )}
      <div className="practice-footer clock-task-footer" ref={footer}>
        <div className="actions">
          <button type="submit" className="button game-primary practice-submit" disabled={question.kind === "read" && !selected}>
            <span aria-hidden={correct}>Провери</span>
            <span aria-hidden={!correct}>{final ? "Виж резултата" : "Следваща задача"}</span>
          </button>
        </div>
        <div className="practice-feedback" role="status" aria-atomic="true">
          {feedback && (
            <div className={`feedback ${feedback}`}>
              <ExerciseOwl key={attempts} reaction={feedback} />
              <div><strong>{correct ? "Браво!" : "Опитай пак."}</strong>
                <p>{correct ? `${exactTime ? "Часовникът показва" : "Точният час е"} ${clockTimeLabel(question.answer)}.` : "Погледни късата стрелка за часа и дългата за минутите."}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}

export function ClockGame() {
  const { round, index, task, saveTask, next, replay } = useRoundGame("clock", emptyTask);
  const heading = useRef<HTMLHeadingElement>(null);
  const complete = index === clockRoundLength;
  const question = complete ? null : clockQuestion(round, index);

  useEffect(() => {
    if (index > 0 || round > 0) heading.current?.focus();
  }, [index, round]);

  return (
    <section className="game-board clock-game" aria-label="Игрално поле">
      <div className="clock-header">
        <p className="clock-progress">{complete ? `Решени задачи · ${clockRoundLength}/${clockRoundLength}` : `Задача ${index + 1} от ${clockRoundLength}`}</p>
        <h2 tabIndex={-1} ref={heading}>{question?.kind === "read" ? "Колко е часът?"
          : question ? <>Настрой часовника на <span className="clock-target">{clockTimeLabel(question.answer)}</span></>
            : "Браво, познаваш часовника!"}</h2>
        {question?.kind === "set" && <p>Плъзни стрелките или избери стрелка и натисни място върху циферблата.</p>}
      </div>
      {question ? <ClockTask key={`${round}-${index}`} question={question} final={index + 1 === clockRoundLength} next={next} task={task} saveTask={saveTask} /> : (
        <div className="clock-finish">
          <div className="actions">
            <button type="button" className="button game-primary" onClick={replay}>Играй отново</button>
            <Link href="/#games-heading" className="button secondary">Към игрите</Link>
          </div>
          <ExerciseOwl reaction="correct" />
        </div>
      )}
    </section>
  );
}
