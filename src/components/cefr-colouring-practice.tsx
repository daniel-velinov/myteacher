"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  colouringAudio, colouringCompleted, colouringPalette, colouringScenes, colouringSessionId, colouringTasks,
  emptyColouringSession, type Colour,
} from "@/english/cefr-colouring";
import { CefrColouringPicture } from "./cefr-colouring-picture";
import { ExerciseOwl } from "./exercise-owl";
import { MidtermReplayIcon } from "./midterm-replay-icon";
import { useExerciseSound } from "./use-exercise-sound";
import { useGameSession } from "./use-game-session";

export function CefrColouringPractice({ backHref }: { backHref: string }) {
  const [state, update] = useGameSession(colouringSessionId, emptyColouringSession, colouringCompleted);
  const [audioFailed, setAudioFailed] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const playSound = useExerciseSound();
  const task = colouringTasks[state.index];
  const solved = state.reaction === "correct";

  function playInstruction() {
    const player = audio.current;
    if (!player) return;
    if (player.error) player.load();
    player.currentTime = 0;
    setAudioFailed(false);
    update({ started: true });
    void player.play().then(() => {
      if (audio.current === player) update({ heard: true });
    }).catch(() => {
      if (audio.current === player) setAudioFailed(true);
    });
  }

  function moveTo(index: number, autoplay = false) {
    audio.current?.pause();
    setAudioFailed(false);
    const save = { ...emptyColouringSession, index, started: index > 0 };
    if (autoplay) {
      // Mount the next recording while the click can still authorize playback.
      flushSync(() => update(save));
      playInstruction();
    } else {
      update(save);
    }
    requestAnimationFrame(() => heading.current?.focus());
  }

  if (!task) {
    return (
      <section className="work-card english-results">
        <h2 ref={heading} tabIndex={-1}>Well done!</h2>
        <p>You coloured {colouringTasks.length} objects across {colouringScenes.length} pictures.</p>
        <ExerciseOwl reaction="correct" />
        <div className="actions">
          <button type="button" className="button primary" onClick={() => moveTo(0)}><MidtermReplayIcon /> Play again</button>
          <a className="button secondary" href={backHref}>Back to CEFR Listening</a>
        </div>
      </section>
    );
  }

  const { scene, instructionIndex } = task;
  const previous = scene.instructions.slice(0, instructionIndex);
  const locked = new Set(previous.map(({ object }) => object));
  const paint = state.paint;
  const painted = Object.fromEntries(previous.map(({ object, colour }) => [object, colouringPalette[colour]]));
  if (paint?.colour) painted[paint.object] = colouringPalette[paint.colour];
  const next = colouringTasks[state.index + 1];

  function paintObject(object: string) {
    if (solved) return;
    update((current) => ({ started: true, paint: { object, colour: current.colour }, reaction: null }));
  }

  function chooseColour(colour: Colour) {
    update((current) => ({
      colour,
      started: true,
      paint: current.paint ? { object: current.paint.object, colour } : null,
      reaction: null,
    }));
  }

  function checkAnswer() {
    if (!paint?.colour) return;
    audio.current?.pause();
    const reaction = paint.object === task.object && paint.colour === task.colour ? "correct" : "retry";
    update({ reaction });
    playSound(reaction);
  }

  return (
    <section className="work-card cefr-colouring" aria-labelledby="colouring-heading">
      <header className="colouring-current">
        <p className="eyebrow">Picture {colouringScenes.indexOf(scene) + 1} of {colouringScenes.length}</p>
        <h2 id="colouring-heading" ref={heading} tabIndex={-1}>{scene.title}</h2>
        <p>Instruction {instructionIndex + 1} of {scene.instructions.length}</p>
      </header>
      <div className="colouring-board">
        <div className="colouring-controls">
          <audio key={state.index} ref={audio} preload="auto" src={colouringAudio(scene.id, instructionIndex)} />
          <button type="button" className="button primary" onClick={playInstruction}>
            {state.heard ? <MidtermReplayIcon /> : <span aria-hidden="true">▶</span>}
            {state.heard ? "Replay instruction" : "Play instruction"}
          </button>
          {audioFailed && <p role="status">The recording couldn’t play. Try replaying the instruction.</p>}
          <fieldset className="colouring-palette" disabled={solved}>
            <legend>Choose a colour</legend>
            <div className="colouring-swatches">
              {(Object.keys(colouringPalette) as Colour[]).map((colour) => (
                <button key={colour} type="button" className="colouring-swatch"
                  aria-pressed={state.colour === colour}
                  onClick={() => chooseColour(colour)}>
                  <span aria-hidden="true" style={{ backgroundColor: colouringPalette[colour] }} />
                  {colour}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <CefrColouringPicture scene={scene.id} title={scene.title} selected={paint?.object ?? null}
          painted={painted} locked={solved ? new Set(scene.instructions.map(({ object }) => object)) : locked}
          onPaint={paintObject} />
      </div>
      <div className="practice-footer colouring-footer">
        <div className="actions">
          {solved ? (
            <button type="button" className="button primary" onClick={() => moveTo(state.index + 1, Boolean(next))}>
              {!next ? "See results" : next.scene === scene ? "Next instruction" : "Next picture"}
            </button>
          ) : (
            <button type="button" className="button primary" disabled={!paint?.colour || state.reaction === "retry"} onClick={checkAnswer}>
              Check
            </button>
          )}
        </div>
        <div className="practice-feedback" role="status" aria-atomic="true">
          {state.reaction && <div className={`feedback ${state.reaction}`}>
            <ExerciseOwl reaction={state.reaction} />
            <div>
              <strong>{solved ? "Well done!" : "Try again."}</strong>
              <p>{solved ? `${task.colour} ${task.object}` : "Listen again and try painting the object a different colour, or choose another object."}</p>
            </div>
          </div>}
        </div>
      </div>
    </section>
  );
}
