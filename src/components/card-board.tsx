"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Category } from "@/learning/questions";
import { LessonArt } from "./lesson-art";
import { useBoardDrag } from "./use-board-drag";

export type Placements = Record<string, string>;

type Props = {
  cards: string[];
  destinations: Category[];
  placements: Placements;
  setPlacements: (placements: Placements) => void;
  ordered?: boolean;
  disabled: boolean;
  renderCard?: (card: string) => ReactNode;
};

export function DragPreview({ drag, children }: { drag: ReturnType<typeof useBoardDrag>["drag"]; children?: ReactNode }) {
  if (!drag) return null;
  return createPortal(
    <span className="drag-preview" aria-hidden="true" style={{ left: drag.x, top: drag.y }}>{children ?? drag.token}</span>,
    document.body,
  );
}

export function CardBoard({ cards, destinations, placements, setPlacements, ordered = false, disabled, renderCard }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const focusNext = useRef(false);
  const pool = cards.filter((card) => placements[card] === undefined);

  function move(card: string, zone: string) {
    if (disabled) return;
    if (zone === "pool") {
      const remaining = { ...placements };
      delete remaining[card];
      setPlacements(remaining);
      setMessage(`${card} е върната в купчината.`);
    } else {
      const destination = destinations.find((item) => item.id === zone);
      if (!destination) return;
      const next = { ...placements, [card]: zone };
      if (ordered) {
        const previous = cards.find((item) => item !== card && placements[item] === zone);
        if (previous !== undefined) {
          if (placements[card] === undefined) delete next[previous];
          else next[previous] = placements[card];
        }
      }
      setPlacements(next);
      setMessage(`${card} → ${destination.label}`);
    }
    setSelected(null);
  }

  const pointer = useBoardDrag(disabled, move);
  const board = pointer.board;

  useLayoutEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    const next = board.current?.querySelector<HTMLButtonElement>(".card-pool .task-chip");
    (next ?? board.current?.closest("form")?.querySelector<HTMLButtonElement>('button[type="submit"]'))?.focus();
  }, [placements, board]);

  function pick(card: string, keyboard: boolean) {
    if (selected === card) {
      setSelected(null);
      return;
    }
    if (ordered && placements[card] === undefined && selected === null) {
      const firstEmpty = destinations.find(({ id }) => !Object.values(placements).includes(id));
      if (firstEmpty) {
        focusNext.current = keyboard;
        move(card, firstEmpty.id);
        return;
      }
    }
    setSelected(card);
    setMessage(`Избрана карта: ${card}.`);
  }

  function cardButton(card: string) {
    return (
      <button
        type="button" className={`task-chip${pointer.drag?.token === card ? " chip-dragging" : ""}`}
        key={card} disabled={disabled} aria-pressed={selected === card && !disabled}
        onPointerDown={(event) => pointer.pointerDown(event, card, () => pick(card, false))}
        onClick={(event) => pointer.clicked(event, () => pick(card, event.detail === 0))}
      >{renderCard ? renderCard(card) : card}</button>
    );
  }

  return (
    <div className={`activity-board ${ordered ? "ordered-board" : "classified-board"}`} ref={pointer.board} onPointerMove={pointer.pointerMove} onPointerUp={pointer.pointerEnd} onPointerCancel={pointer.pointerEnd}>
      <p className="activity-instructions">{ordered ? "Плъзни картите в редица или ги избирай една по една." : "Плъзни картите или избери карта, а после кутия."}</p>
      <div className={`card-pool${pointer.drag?.zone === "pool" ? " active-drop" : ""}`} data-drop-zone="pool">
        {pool.length > 0 ? pool.map(cardButton) : <span className="pool-empty">Всички карти са поставени.</span>}
        {selected !== null && placements[selected] !== undefined && !disabled && <button className="return-card" type="button" onClick={() => move(selected, "pool")}>Върни избраната карта</button>}
      </div>
      <div className="destination-grid">
        {destinations.map((destination, index) => {
          const assigned = cards.filter((card) => placements[card] === destination.id);
          return (
            <div className={`card-destination destination-${index % 3}${pointer.drag?.zone === destination.id ? " active-drop" : ""}`} key={destination.id} data-drop-zone={destination.id}>
              <button type="button" className="destination-button" disabled={disabled} onClick={() => { if (selected !== null) move(selected, destination.id); }}>
                {destination.art && <LessonArt art={destination.art} />}
                {destination.label}
              </button>
              <div className="placed-cards">{assigned.map(cardButton)}</div>
            </div>
          );
        })}
      </div>
      {!disabled && <button className="button secondary clear-board" type="button" disabled={Object.keys(placements).length === 0} onClick={() => { setSelected(null); setPlacements({}); setMessage("Картите са върнати в купчината."); }}>{ordered ? "Изчисти реда" : "Прибери картите"}</button>}
      <span className="screen-reader-only" role="status">{message}</span>
      <DragPreview drag={pointer.drag} />
    </div>
  );
}
