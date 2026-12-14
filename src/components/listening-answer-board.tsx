"use client";

import type { MidtermOption, MidtermPicture } from "@/english/midterm";
import { DragPreview } from "./card-board";
import { useBoardDrag } from "./use-board-drag";

type Props = {
  options: MidtermOption[];
  picture?: MidtermPicture;
  selected: number | null;
  solved: boolean;
  onSelect: (index: number) => void;
};

function Picture({ picture }: { picture: MidtermPicture }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="english-scene" src={picture.src} alt={picture.alt} draggable={false} />;
}

export function ListeningAnswerBoard({ options, picture, selected, solved, onSelect }: Props) {
  const pointer = useBoardDrag(solved, (token, zone) => {
    if (zone === "answer") onSelect(Number(token));
  });
  const { board, drag } = pointer;
  const placed = selected === null ? undefined : options[selected];
  const dragging = drag ? options[Number(drag.token)] : undefined;

  return (
    <div className="activity-board listening-answer-board" data-scene={Boolean(picture)} ref={board}
      onPointerMove={pointer.pointerMove} onPointerUp={pointer.pointerEnd} onPointerCancel={pointer.pointerEnd}>
      <div className="listening-answer-choices">
        <p className="activity-instructions">
          {picture ? "Drag your answer onto the picture or tap a choice." : "Drag the matching picture into the answer box or tap a choice."}
        </p>
        <ul className="listening-answer-options">
          {options.map(({ label, picture }, index) => {
            const token = String(index);
            const place = () => onSelect(index);
            return (
              <li key={label}>
                <button type="button" className={`task-chip${drag?.token === token ? " chip-dragging" : ""}`}
                  aria-pressed={selected === index} disabled={solved}
                  onPointerDown={(event) => pointer.pointerDown(event, token, place)}
                  onClick={(event) => pointer.clicked(event, place)}>
                  {picture && <Picture picture={picture} />}
                  <span>{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={`listening-answer-target${drag?.zone === "answer" ? " active-drop" : ""}`}
        data-drop-zone="answer" role="group" aria-label="Answer drop target">
        {picture && <Picture picture={picture} />}
        <div className="listening-placed-answer" aria-live="polite">
          {placed?.picture && <Picture picture={placed.picture} />}
          <strong>{placed ? placed.label : picture ? "Drop answer here" : "Drop picture here"}</strong>
        </div>
      </div>
      <DragPreview drag={drag}>
        {dragging?.picture ? <span className="listening-picture-preview"><Picture picture={dragging.picture} /></span> : dragging?.label}
      </DragPreview>
    </div>
  );
}
