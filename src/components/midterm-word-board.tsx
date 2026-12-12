"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { DragPreview, type Placements } from "./card-board";
import { useBoardDrag } from "./use-board-drag";

type Props = {
  letters: readonly string[];
  placements: Placements;
  setPlacements: (placements: Placements) => void;
  solvedWord?: string;
};

export function MidtermWordBoard({ letters, placements, setPlacements, solvedWord }: Props) {
  const tokens = letters.map((_, index) => String(index));
  const slots = tokens.map((slot) => tokens.find((token) => placements[token] === slot));
  const focusNext = useRef(false);

  function move(token: string, slot: string) {
    if (solvedWord || placements[token] === slot) return;
    const next = { ...placements };
    if (slot === "pool") {
      delete next[token];
    } else {
      const previous = slots[Number(slot)];
      if (previous !== undefined) {
        const originalSlot = next[token];
        if (originalSlot === undefined) delete next[previous];
        else next[previous] = originalSlot;
      }
      next[token] = slot;
    }
    setPlacements(next);
  }

  const pointer = useBoardDrag(Boolean(solvedWord), move);
  const { board, drag } = pointer;

  useLayoutEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    const next = board.current?.querySelector<HTMLButtonElement>(".midterm-letter-pool button");
    (next ?? board.current?.closest("form")?.querySelector<HTMLButtonElement>('button[type="submit"]'))?.focus();
  }, [placements, board]);

  function tile(token: string, slot?: number) {
    const letter = letters[Number(token)];
    const tap = () => {
      if (slot !== undefined) {
        move(token, "pool");
      } else {
        const empty = slots.indexOf(undefined);
        if (empty !== -1) move(token, String(empty));
      }
    };
    return (
      <button key={token} type="button" className={`task-chip${drag?.token === token ? " chip-dragging" : ""}`}
        aria-label={slot === undefined ? `Add ${letter}` : `Remove ${letter} from position ${slot + 1}`}
        onPointerDown={(event) => pointer.pointerDown(event, token, tap)}
        onClick={(event) => pointer.clicked(event, () => {
          focusNext.current = event.detail === 0;
          tap();
        })}>{letter}</button>
    );
  }

  return (
    <div className="activity-board midterm-word-board" ref={board} onPointerMove={pointer.pointerMove}
      onPointerUp={pointer.pointerEnd} onPointerCancel={pointer.pointerEnd}>
      <p className="activity-instructions">Drag the letters into the boxes or tap them in order. Tap a placed letter to remove it.</p>
      <div className="midterm-word-slots" role="group" aria-label="Your word"
        style={{ "--word-length": letters.length } as CSSProperties}>
        {slots.map((token, index) => (
          <div className={`midterm-word-slot${drag?.zone === String(index) ? " active-drop" : ""}`}
            key={index} data-drop-zone={index}>
            {solvedWord ? <span>{solvedWord[index]}</span> : token === undefined
              ? <span className="screen-reader-only">Position {index + 1} is empty</span>
              : tile(token, index)}
          </div>
        ))}
      </div>
      {!solvedWord && (
        <div className={`midterm-letter-pool${drag?.zone === "pool" ? " active-drop" : ""}`}
          role="group" aria-label="Available letters" data-drop-zone="pool">
          {tokens.filter((token) => placements[token] === undefined).map((token) => tile(token))}
        </div>
      )}
      <DragPreview drag={drag}>{drag && letters[Number(drag.token)]}</DragPreview>
    </div>
  );
}
