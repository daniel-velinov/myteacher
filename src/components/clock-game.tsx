"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { clockHandTurns, clockHandValue, clockQuestion, clockTimeLabel, type ClockHand, type ClockTime } from "@/games/clock";
import { roundLength } from "@/games/rounds";
import { ExerciseOwl } from "./exercise-owl";
import { useExerciseSound } from "./use-exercise-sound";

const handNames = { hour: "Къса стрелка", minute: "Дълга стрелка" };
const clockMarks = Array.from({ length: 60 }, (_, index) => index);
const clockNumbers = Array.from({ length: 12 }, (_, index) => index);

function describeHand({ hour, minute }: ClockTime, hand: ClockHand) {
  if (hand === "hour") {
    return minute ? `между ${hour || 12} и ${(hour + 1) % 12 || 12}` : `сочи ${hour || 12}`;
  }
  return minute % 5 ? `на деление ${minute}` : `сочи ${minute / 5 || 12}`;
}

type ClockControls = {
  active: ClockHand;
  disabled: boolean;
  select: (hand: ClockHand) => void;
  move: (hand: ClockHand, value: number) => void;
};

function ClockFace({ time, controls }: { time: ClockTime; controls?: ClockControls }) {
  const pointer = useRef<{ id: number; hand: ClockHand; x: number; y: number; startedOnHand: boolean; dragging: boolean } | null>(null);

  function moveToPointer(event: PointerEvent<HTMLDivElement>, hand: ClockHand, dragging: boolean) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - left - width / 2;
    const y = event.clientY - top - height / 2;
    if (Math.hypot(x, y) < width * .08) return;
    const turns = Math.atan2(x, -y) / (Math.PI * 2);
    controls?.move(hand, clockHandValue(hand, turns, dragging ? time.minute : 0));
  }

  return (
    <div className={`clock-face${controls && !controls.disabled ? " clock-face-editable" : ""}`}
      role={controls ? undefined : "img"} aria-hidden={controls ? true : undefined}
      aria-label={controls ? undefined : `Часовник. Късата стрелка ${describeHand(time, "hour")}, дългата стрелка ${describeHand(time, "minute")}.`}
      onPointerDown={(event) => {
        if (!controls || controls.disabled || !event.isPrimary || event.button !== 0) return;
        const pointedHand = (event.target as HTMLElement).closest<HTMLElement>("[data-clock-hand]")?.dataset.clockHand;
        const hand = pointedHand === "hour" || pointedHand === "minute" ? pointedHand : controls.active;
        controls.select(hand);
        pointer.current = { id: event.pointerId, hand, x: event.clientX, y: event.clientY, startedOnHand: pointedHand === hand, dragging: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const current = pointer.current;
        if (!current || current.id !== event.pointerId) return;
        if (!current.dragging && Math.hypot(event.clientX - current.x, event.clientY - current.y) < 4) return;
        current.dragging = true;
        moveToPointer(event, current.hand, true);
      }}
      onPointerUp={(event) => {
        const current = pointer.current;
        if (!current || current.id !== event.pointerId) return;
        if (current.dragging || !current.startedOnHand) moveToPointer(event, current.hand, current.dragging);
        pointer.current = null;
      }}
      onLostPointerCapture={() => { pointer.current = null; }}>
      {clockMarks.map((mark) => <span className={`clock-tick${mark % 5 === 0 ? " clock-tick-major" : ""}`} key={mark} style={{ rotate: `${mark / 60}turn` }} />)}
      {clockNumbers.map((number) => (
        <span className="clock-number" key={number} style={{
          left: `${50 + 37 * Math.sin(number * Math.PI / 6)}%`,
          top: `${50 - 37 * Math.cos(number * Math.PI / 6)}%`,
        }}>{number || 12}</span>
      ))}
      {(["minute", "hour"] as const).map((hand) => (
        <span className={`clock-hand clock-hand-${hand}`} key={hand} data-clock-hand={hand}
          data-active={controls && !controls.disabled && controls.active === hand}
          style={{ transform: `translateX(-50%) rotate(${clockHandTurns(time, hand)}turn)` }} />
      ))}
      <span className="clock-pin" />
    </div>
  );
}

function ClockTask({ question, final, next }: { question: ReturnType<typeof clockQuestion>; final: boolean; next: () => void }) {
  const playSound = useExerciseSound();
  const [selected, setSelected] = useState<ClockTime | null>(null);
  const [time, setTime] = useState(question.kind === "set" ? question.initial : question.answer);
  const [hand, setHand] = useState<ClockHand>("minute");
  const [feedback, setFeedback] = useState<"correct" | "retry" | null>(null);
  const [attempts, setAttempts] = useState(0);
  const footer = useRef<HTMLDivElement>(null);
  const correct = feedback === "correct";

  useEffect(() => {
    if (attempts > 0) footer.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [attempts]);

  function moveHand(name: ClockHand, value: number) {
    if (!correct) setTime((current) => ({ ...current, [name]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (correct) {
      next();
      return;
    }
    const response = question.kind === "set" ? time : selected;
    if (!response) return;
    const outcome = response.hour === question.answer.hour && response.minute === question.answer.minute ? "correct" : "retry";
    setFeedback(outcome);
    setAttempts((value) => value + 1);
    playSound(outcome);
  }

  const controls = question.kind === "set" ? { active: hand, disabled: correct, select: setHand, move: moveHand } : undefined;

  return (
    <form className="clock-task" onSubmit={submit}>
      <div className="clock-stage"><ClockFace time={time} controls={controls} /></div>
      {question.kind === "read" ? (
        <fieldset className="choices answer-choices" disabled={correct}>
          <legend>Избери отговор</legend>
          {question.options.map((option) => (
            <label className="choice" key={clockTimeLabel(option)}>
              <input type="radio" name="clock-answer" checked={selected !== null && selected.hour === option.hour && selected.minute === option.minute}
                value={clockTimeLabel(option)} onChange={() => setSelected(option)} />
              <span className="choice-face">{clockTimeLabel(option)}<i className="selection-mark" aria-hidden="true">✓</i></span>
            </label>
          ))}
        </fieldset>
      ) : (
        <div className="clock-hand-controls" role="group" aria-label="Стрелки на часовника" aria-describedby="clock-keyboard-help">
          <p className="screen-reader-only" id="clock-keyboard-help">Използвай клавишите със стрелки, за да преместиш избраната стрелка.</p>
          {(["hour", "minute"] as const).map((name) => (
            <button type="button" className={`button clock-control-${name}`} key={name} disabled={correct}
              aria-pressed={hand === name} aria-label={`${handNames[name]}, ${describeHand(time, name)}`} onClick={() => setHand(name)}
              onKeyDown={(event) => {
                const steps = name === "hour" ? 12 : 60;
                const forward = event.key === "ArrowRight" || event.key === "ArrowUp";
                if (!forward && event.key !== "ArrowLeft" && event.key !== "ArrowDown") return;
                event.preventDefault();
                setHand(name);
                moveHand(name, clockHandValue(name, (time[name] + (forward ? 1 : -1)) / steps));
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
                <p>{correct ? `Часовникът показва ${clockTimeLabel(question.answer)}.` : "Погледни късата стрелка за часа и дългата за минутите."}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}

export function ClockGame() {
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const complete = index === roundLength;
  const question = complete ? null : clockQuestion(round, index);

  useEffect(() => {
    if (index > 0 || round > 0) heading.current?.focus();
  }, [index, round]);

  return (
    <section className="game-board clock-game" aria-label="Игрално поле">
      <div className="clock-header">
        <p className="clock-progress">{complete ? `Решени задачи · ${roundLength}/${roundLength}` : `Задача ${index + 1} от ${roundLength}`}</p>
        <h2 tabIndex={-1} ref={heading}>{question?.kind === "read" ? "Колко е часът?"
          : question ? <>Настрой часовника на <span className="clock-target">{clockTimeLabel(question.answer)}</span></>
            : "Браво, познаваш часовника!"}</h2>
        {question?.kind === "set" && <p>Плъзни стрелките или избери стрелка и натисни място върху циферблата.</p>}
      </div>
      {question ? <ClockTask key={`${round}-${index}`} question={question} final={index + 1 === roundLength} next={() => setIndex(index + 1)} /> : (
        <div className="clock-finish">
          <div className="actions">
            <button type="button" className="button game-primary" onClick={() => { setRound(round + 1); setIndex(0); }}>Играй отново</button>
            <Link href="/#games-heading" className="button secondary">Към игрите</Link>
          </div>
          <ExerciseOwl reaction="correct" />
        </div>
      )}
    </section>
  );
}
