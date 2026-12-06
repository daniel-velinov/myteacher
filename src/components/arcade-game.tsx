"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { GameTheme } from "@/games/catalog";
import { puzzleFor, roundLength, type MissionTheme, type Puzzle } from "@/games/rounds";
import { BeachMemory } from "./beach-memory";
import { DragPreview } from "./card-board";
import { ClockGame } from "./clock-game";
import { Expression } from "./expression";
import { GameArt } from "./game-art";
import { useBoardDrag } from "./use-board-drag";

type SceneProps = {
  puzzle: Puzzle;
  selection: string | null;
  wrong: string[];
  won: boolean;
  select: (option: string) => void;
};

function RocketScene({ puzzle, selection, wrong, won, select }: SceneProps) {
  const lane = selection === null ? 1 : puzzle.options.indexOf(selection);
  return (
    <div className={`rocket-field${won ? " launched" : ""}`} style={{ "--lane": lane } as CSSProperties}>
      <GameArt theme="orbit" />
      <div className="rocket-lanes">
        {puzzle.options.map((option) => (
          <button type="button" className="rocket-planet" key={option} aria-label={`Планета ${option}`}
            aria-pressed={option === selection} aria-disabled={won || wrong.includes(option)} onClick={() => select(option)}>
            {option}
          </button>
        ))}
      </div>
      <span className="steered-rocket" aria-hidden="true"><span>🚀</span></span>
    </div>
  );
}

const flowers = ["🌷", "🌻", "🌼", "🌸", "🪻", "🌺"];

function GardenScene({ puzzle, selection, wrong, won, select, index }: SceneProps & { index: number }) {
  const pointer = useBoardDrag(won, (letter, zone) => {
    if (zone === "soil") select(letter);
  });
  const letters = puzzle.clue.split("");
  return (
    <div className="garden-field" ref={pointer.board} onPointerMove={pointer.pointerMove} onPointerUp={pointer.pointerEnd} onPointerCancel={pointer.pointerEnd}>
      <div className="garden-bed">
        <GameArt theme="garden" />
        <div className="garden-blooms" aria-hidden="true">
          {flowers.slice(0, index + Number(won)).map((flower, position) => <span key={position}>{flower}</span>)}
        </div>
        <div className={`garden-word${pointer.drag?.zone === "soil" ? " soil-active" : ""}`} data-drop-zone="soil" aria-label="Леха за думата">
          {letters.map((letter, position) => (
            <span className={letter === "_" ? "seed-hole" : undefined} key={position}>{letter === "_" ? selection ?? "?" : letter}</span>
          ))}
        </div>
        {won && <span className="garden-water" aria-hidden="true">💧</span>}
      </div>
      <div className="seed-tray" aria-label="Семена с букви">
        {puzzle.options.map((letter) => (
          <button type="button" className="seed-packet" key={letter} aria-pressed={letter === selection} aria-disabled={won || wrong.includes(letter)}
            onPointerDown={(event) => {
              if (!wrong.includes(letter)) pointer.pointerDown(event, letter, () => select(letter));
            }}
            onClick={(event) => pointer.clicked(event, () => select(letter))}>
            <span aria-hidden="true">🌱</span>{letter}
          </button>
        ))}
      </div>
      <DragPreview drag={pointer.drag} />
    </div>
  );
}

const themes = {
  orbit: { tokens: ["✦", "✧", "✦", "✧", "✦", "✧"], progress: "Планети", retry: "Ракетата се върна. Насочи я към друга планета.", correct: "Успешно кацане!", finish: "Мисията е изпълнена!", action: "Излети", instructions: "Избери планета с верния отговор, после излети." },
  garden: { tokens: flowers, progress: "Цветя", retry: "Това семе не поникна. Опитай с друга буква.", correct: "Поникна цвете!", finish: "Градината ти разцъфна!", action: "Полей", instructions: "Плъзни или натисни семе с буква, после полей думата." },
};

export function ArcadeGame({ theme }: { theme: GameTheme }) {
  if (theme === "beach") return <BeachMemory />;
  if (theme === "clock") return <ClockGame />;
  return <MissionGame theme={theme} />;
}

function MissionGame({ theme }: { theme: MissionTheme }) {
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [selection, setSelection] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [won, setWon] = useState(false);
  const prompt = useRef<HTMLHeadingElement>(null);
  const advance = useRef<HTMLButtonElement>(null);
  const style = themes[theme];
  const complete = index === roundLength;
  const earned = index + Number(won);
  const puzzle = puzzleFor(theme, round, index);

  useEffect(() => {
    if (index > 0 || round > 0) prompt.current?.focus();
  }, [index, round]);

  useEffect(() => {
    if (won) advance.current?.focus({ preventScroll: true });
  }, [won]);

  function select(option: string) {
    if (!won && !wrong.includes(option)) setSelection(option);
  }

  function play() {
    if (selection === null || won) return;
    if (selection === puzzle.answer) setWon(true);
    else {
      setWrong([...wrong, selection]);
      setSelection(null);
      prompt.current?.focus({ preventScroll: true });
    }
  }

  function playOnTouch(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    // Mobile browsers can suppress the click immediately after a seed drag.
    if (event.currentTarget.contains(document.elementFromPoint(event.clientX, event.clientY))) play();
  }

  function next() {
    setWrong([]);
    setSelection(null);
    setWon(false);
    setIndex((value) => value + 1);
  }

  const sceneProps = { puzzle, selection, wrong, won, select };

  return (
    <section className="game-board mission-board" aria-label="Игрално поле">
      <div className="mission-top">
        <h2 tabIndex={-1} ref={prompt}>{complete ? style.finish : puzzle.prompt}</h2>
        <div className="game-tokens">
          <strong>{style.progress} · {earned}/{roundLength}</strong>
          <span className="game-token-list" aria-hidden="true">
            {style.tokens.map((token, i) => <span className={i < earned ? "earned" : undefined} key={i}>{i < earned ? token : "·"}</span>)}
          </span>
        </div>
      </div>
      {complete ? (
        <div className="mission-complete">
          <GameArt theme={theme} />
          <div className="actions">
            <button type="button" className="button game-primary" onClick={() => { setRound(round + 1); setIndex(0); }}>Играй отново</button>
            <Link href="/#games-heading" className="button secondary">Към игрите</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mission-clue">
            {theme === "orbit" && <p className="game-clue"><Expression text={puzzle.clue} /></p>}
            <p>{style.instructions}</p>
          </div>
          {theme === "orbit" ? <RocketScene {...sceneProps} /> : <GardenScene {...sceneProps} index={index} />}
          <div className="mission-controls">
            <p className="game-feedback" role="status">{won ? <Expression text={`${style.correct} ${puzzle.solution}`} /> : wrong.length ? style.retry : ""}</p>
            {won
              ? <button key="advance" type="button" className="button game-primary" ref={advance} onClick={next}>{index === roundLength - 1 ? "Виж резултата" : "Напред"}</button>
              : <button key="play" type="button" className="button game-primary" disabled={selection === null} onClick={play} onPointerUp={playOnTouch}>{style.action}</button>}
          </div>
        </>
      )}
    </section>
  );
}
