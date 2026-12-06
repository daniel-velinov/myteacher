"use client";

import { DragPreview } from "./card-board";
import { useBoardDrag } from "./use-board-drag";

const columns = [
  { label: "Десетици", unit: "tens", token: "Десетица" },
  { label: "Единици", unit: "ones", token: "Единица" },
] as const;

export function PlaceBoard({ place, setPlace, disabled, correct }: { place: [number, number]; setPlace: (place: [number, number]) => void; disabled: boolean; correct: boolean }) {
  function change(index: number, step: number) {
    const next: [number, number] = [...place];
    next[index] = Math.min(9, Math.max(0, next[index] + step));
    setPlace(next);
  }
  const pointer = useBoardDrag(disabled, (token, zone) => {
    const index = columns.findIndex((column) => column.unit === zone && column.token === token);
    if (index >= 0) change(index, 1);
  });

  return (
    <div className="activity-board place-board" ref={pointer.board} onPointerMove={pointer.pointerMove} onPointerUp={pointer.pointerEnd} onPointerCancel={pointer.pointerEnd}>
      <p className="activity-instructions">Плъзни блокче в неговата кутия или натисни блокчето.</p>
      <div className="block-supply">
        {columns.map(({ token, unit }, index) => (
          <button type="button" className="task-chip block-chip" key={unit} disabled={disabled || place[index] === 9}
            onPointerDown={(event) => pointer.pointerDown(event, token, () => change(index, 1))} onClick={(event) => pointer.clicked(event, () => change(index, 1))}>
            <span className={`place-blocks single-block ${unit}`} aria-hidden="true"><i /></span>{token}
          </button>
        ))}
      </div>
      <div className={`place-value${correct ? " place-correct" : ""}`}>
        {columns.map(({ label, unit }, index) => (
          <div className={`place-column${pointer.drag?.zone === unit ? " active-drop" : ""}`} key={unit} data-drop-zone={unit}>
            <strong>{label}</strong>
            <span className={`place-blocks ${unit}`} aria-hidden="true">{Array.from({ length: place[index] }, (_, block) => <i key={block} />)}</span>
            <div className="stepper">
              <button type="button" aria-label={`Махни един блок · ${label}`} onClick={() => change(index, -1)} disabled={disabled || place[index] === 0}>−</button>
              <output aria-label={label}>{place[index]}</output>
              <button type="button" aria-label={`Добави един блок · ${label}`} onClick={() => change(index, 1)} disabled={disabled || place[index] === 9}>+</button>
            </div>
          </div>
        ))}
      </div>
      <DragPreview drag={pointer.drag} />
    </div>
  );
}
