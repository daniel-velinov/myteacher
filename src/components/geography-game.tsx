"use client";

import Image from "next/image";
import { useEffect, useRef, type FormEvent } from "react";
import credits from "@/games/geography-credits.json";
import { geographyChallenges, geographyPlaces, rotateGeographyOptions, type GeographyChallenge, type GeographyPlace } from "@/games/geography";
import { ArcadeFeedback, ArcadeResults, useArcadeFeedback, type GameFeedback } from "./arcade-feedback";
import { CardBoard, DragPreview, type Placements } from "./card-board";
import { useBoardDrag } from "./use-board-drag";
import { useRoundGame, type SaveTask } from "./use-game-session";

const titles = {
  choice: "Познай мястото",
  match: "Свържи снимките с местата",
  puzzle: "Постави липсващото парче",
};
const photoCards = ["Снимка 1", "Снимка 2", "Снимка 3"];

function photoPath(place: GeographyPlace) {
  return `/geography/${place}.webp`;
}

function PlacePhoto({ place }: { place: GeographyPlace }) {
  return <Image className="geography-photo" src={photoPath(place)} alt={geographyPlaces[place].description}
    width={900} height={600} unoptimized draggable={false} />;
}

function PhotoTile({ place, tile }: { place: GeographyPlace; tile: number }) {
  return <span className="geography-tile" aria-hidden="true" style={{
    backgroundImage: `url(${photoPath(place)})`,
    backgroundPosition: `${(tile % 3) * 50}% ${Math.floor(tile / 3) * 100}%`,
  }} />;
}

function PicturePuzzle({ task, options, correct, rejected, choose }: {
  task: Extract<GeographyChallenge, { kind: "puzzle" }>;
  options: readonly GeographyPlace[];
  correct: boolean;
  rejected: readonly GeographyPlace[];
  choose: (place: GeographyPlace) => void;
}) {
  const pointer = useBoardDrag(correct, (token, zone) => {
    const place = options.find((option) => option === token);
    if (zone === "missing-piece" && place) choose(place);
  });
  const drag = pointer.drag;
  const heldPiece = options.find((option) => option === drag?.token);

  return (
    <div className="geography-puzzle" ref={pointer.board} onPointerMove={pointer.pointerMove}
      onPointerUp={pointer.pointerEnd} onPointerCancel={pointer.pointerEnd}>
      <p className="geography-instructions">Плъзни парче в празното поле или го избери.</p>
      <div className="geography-picture-grid"
        role="img" aria-label={`${geographyPlaces[task.place].description} ${correct ? "Снимката е сглобена." : "Едно парче липсва."}`}>
        {Array.from({ length: 6 }, (_, index) => index === task.tile && !correct
          ? <span className="geography-gap" key={index} data-drop-zone="missing-piece"
              data-over={drag?.zone === "missing-piece"} aria-hidden="true">?</span>
          : <PhotoTile key={index} place={task.place} tile={index} />)}
      </div>
      <div className="geography-pieces" role="group" aria-label="Парчетата за пъзела">
        {options.map((place, index) => (
          <button type="button" className="task-chip geography-piece" key={place}
            aria-label={`Парче ${index + 1}`} data-rejected={rejected.includes(place)}
            disabled={correct || rejected.includes(place)}
            onPointerDown={(event) => pointer.pointerDown(event, place, () => choose(place))}
            onClick={(event) => pointer.clicked(event, () => choose(place))}>
            <PhotoTile place={place} tile={task.tile} />
            <span>{index + 1}</span>
          </button>
        ))}
      </div>
      {heldPiece && <DragPreview drag={drag}><span className="geography-held-piece"><PhotoTile place={heldPiece} tile={task.tile} /></span></DragPreview>}
    </div>
  );
}

type GeographyDraft = { placements: Placements; rejected: GeographyPlace[]; feedback: GameFeedback | null };
const emptyTask: GeographyDraft = { placements: {}, rejected: [], feedback: null };

function GeographyTask({ task, variant, last, next, draft: { placements, rejected, feedback }, saveTask }: {
  task: GeographyChallenge;
  variant: number;
  last: boolean;
  next: () => void;
  draft: GeographyDraft;
  saveTask: SaveTask<GeographyDraft>;
}) {
  const report = useArcadeFeedback(feedback, (result) => saveTask({ feedback: result }, result.reaction === "correct"));
  const advance = useRef<HTMLButtonElement>(null);
  const correct = feedback?.reaction === "correct";

  useEffect(() => {
    if (correct) advance.current?.focus({ preventScroll: true });
  }, [correct]);

  function choose(place: GeographyPlace) {
    if (task.kind === "match" || correct || rejected.includes(place)) return;
    if (place === task.place) report(true, geographyPlaces[place].fact);
    else {
      saveTask({ rejected: [...rejected, place] });
      report(false, task.kind === "puzzle" ? "Виж линиите и цветовете по краищата на празното поле." : "Разгледай снимката още веднъж и избери друг отговор.");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (correct) next();
    else if (task.kind === "match" && Object.keys(placements).length === task.places.length) {
      const inPlace = task.places.every((place, index) => placements[photoCards[index]] === place);
      const connections = task.places.map((place) => `${geographyPlaces[place].name} — ${geographyPlaces[place].location}`);
      report(inPlace, inPlace ? connections.join(" · ") : "Поне една снимка е на друго място. Размести снимките и провери пак.");
    }
  }

  return (
    <form className="arcade-task geography-task" onSubmit={submit}>
      {task.kind === "choice" && (
        <div className="geography-question">
          <p className="geography-instructions">{task.askFor === "location" ? "В кой град е заснета тази снимка?" : "Коя забележителност виждаш?"}</p>
          <PlacePhoto place={task.place} />
          <div className="geography-answers" role="group" aria-label="Възможни отговори">
            {rotateGeographyOptions(task.options, variant).map((place) => (
              <button type="button" className="geography-answer" key={place}
                disabled={correct || rejected.includes(place)} data-rejected={rejected.includes(place)}
                data-correct={correct && place === task.place} onClick={() => choose(place)}>
                {geographyPlaces[place][task.askFor]}
              </button>
            ))}
          </div>
        </div>
      )}
      {task.kind === "match" && (
        <div className="geography-match">
          <CardBoard cards={photoCards}
            destinations={rotateGeographyOptions(task.places, 1 + variant % 2).map((place) => ({ id: place, label: geographyPlaces[place].location }))}
            placements={placements} setPlacements={(placements) => saveTask({ placements })} disabled={correct}
            renderCard={(card) => <PlacePhoto place={task.places[photoCards.indexOf(card)]} />} />
        </div>
      )}
      {task.kind === "puzzle" && (
        <PicturePuzzle task={task} options={rotateGeographyOptions(task.options, variant)} correct={correct} rejected={rejected} choose={choose} />
      )}
      <div className="practice-footer">
        {(task.kind === "match" || correct) && <div className="actions">
          <button type="submit" className="button game-primary" ref={advance}
            disabled={!correct && Object.keys(placements).length < 3}>
            {correct ? (last ? "Виж резултата" : "Напред") : "Провери"}
          </button>
        </div>}
        <ArcadeFeedback feedback={feedback} scroll={correct} />
      </div>
    </form>
  );
}

export function GeographyGame() {
  const { round, index, task, saveTask, next, replay, solved } = useRoundGame("geography", emptyTask);
  const heading = useRef<HTMLHeadingElement>(null);
  const total = geographyChallenges.length;
  const step = geographyChallenges[index];

  useEffect(() => {
    if (index > 0 || round > 0) heading.current?.focus();
  }, [index, round]);

  return (
    <section className="game-board geography-game" aria-labelledby="geography-game-title">
      <header className="arcade-task-header geography-header">
        <p>{step ? `${step.route} · Задача ${index + 1} от ${total}` : `Решени задачи · ${total}/${total}`}</p>
        <h2 id="geography-game-title" tabIndex={-1} ref={heading}>{step ? titles[step.challenge.kind] : "Браво, обиколи България!"}</h2>
        <progress value={index + Number(solved)} max={total} aria-label="Решени задачи" />
      </header>
      {step ? <GeographyTask key={index} task={step.challenge} variant={index + step.routeIndex + round} last={index + 1 === total}
        next={next} draft={task} saveTask={saveTask} />
        : <ArcadeResults replay={replay} />}
      <details className="geography-credits">
        <summary>Снимки и лицензи</summary>
        <p>Снимките са изрязани, преоразмерени и преобразувани във WebP.</p>
        <ul>
          {(Object.keys(geographyPlaces) as GeographyPlace[]).map((place) => {
            const credit = credits[place];
            const url = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(credit.file.replaceAll(" ", "_"))}`;
            return <li key={place}>
              <a href={url}>{geographyPlaces[place].name}</a> · {credit.author} · <a href={credit.licenseUrl}>{credit.license}</a>
            </li>;
          })}
        </ul>
      </details>
    </section>
  );
}
