"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { historyPairs, historyReviewOptions, historyRound, type HistoryImage, type HistoryPair } from "@/games/history";
import { ExerciseOwl } from "./exercise-owl";
import { useExerciseSound } from "./use-exercise-sound";
import { useGameSession } from "./use-game-session";

type CardSide = "person" | "object";
type Selection = { side: CardSide; id: string };
type Feedback = { reaction: "correct" | "retry"; message: string; attempt: number };
type DragGesture = { pointerId: number; startX: number; startY: number; moved: boolean };
type Point = { x: number; y: number };
type DragConnection = { personId: string; pointer: Point; target?: string };
type RetryConnection = { personId: string; objectId: string; attempt: number };
type Anchors = Record<CardSide, Record<string, Point>>;

function HistoryCard({ pair, side, showNote = false }: { pair: HistoryPair; side: CardSide; showNote?: boolean }) {
  const image = side === "person" ? pair.portrait : pair.artifact;
  return (
    <span className="history-card">
      <Image src={`/history/${image.asset}.webp`} alt="" width={220} height={180} unoptimized draggable={false} />
      <strong>{pair[side]}</strong>
      {showNote && image.note && <small>{image.note}</small>}
    </span>
  );
}

function HistoryFeedback({ feedback, scroll = false }: { feedback: Feedback | null; scroll?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scroll && feedback) panel.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [feedback, scroll]);

  return (
    <div className="practice-feedback history-feedback" ref={panel} role="status" aria-atomic="true">
      {feedback && (
        <div className={`feedback ${feedback.reaction}`}>
          <ExerciseOwl key={feedback.attempt} reaction={feedback.reaction} />
          <div>
            <strong>{feedback.reaction === "correct" ? "Браво!" : "Опитай пак."}</strong>
            <p>{feedback.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}

type HistoryDraft = { matched: string[]; selected: Selection | null; feedback: Feedback | null };
const emptyDraft: HistoryDraft = { matched: [], selected: null, feedback: null };

function ConnectionArrow({ from, to, kind }: { from: Point; to: Point; kind: "correct" | "retry" | "pending" }) {
  const direction = to.y < from.y ? -1 : 1;
  const bend = (to.y - from.y) / 2;
  const tip = to.y - direction * 8;
  const path = `M ${from.x} ${from.y} C ${from.x} ${from.y + bend}, ${to.x} ${to.y - bend}, ${to.x} ${to.y}`;
  const head = `M ${to.x - 6} ${tip} L ${to.x} ${to.y} L ${to.x + 6} ${tip}`;

  return (
    <g className="history-connection" data-connection={kind}>
      <path className="history-connection-outline" d={`${path} ${head}`} />
      <path d={`${path} ${head}`} />
    </g>
  );
}

function HistoryConnections({ grid, matched, selected, drag, retry }: {
  grid: RefObject<HTMLDivElement | null>;
  matched: string[];
  selected: Selection | null;
  drag: DragConnection | null;
  retry: RetryConnection | null;
}) {
  const [anchors, setAnchors] = useState<Anchors>({ person: {}, object: {} });

  useEffect(() => {
    const board = grid.current;
    if (!board) return;
    const rows = board.querySelectorAll(".history-match-row");
    const cards = board.querySelectorAll<HTMLButtonElement>("[data-history-person], [data-history-object]");

    function measure() {
      if (!board) return;
      const bounds = board.getBoundingClientRect();
      const next: Anchors = { person: {}, object: {} };
      for (const card of cards) {
        const side = card.dataset.historyPerson ? "person" : "object";
        const id = card.dataset.historyPerson ?? card.dataset.historyObject!;
        const rect = card.getBoundingClientRect();
        next[side][id] = {
          x: rect.left + rect.width / 2 - bounds.left,
          y: (side === "person" ? rect.bottom : rect.top) - bounds.top,
        };
      }
      setAnchors(next);
    }

    measure();
    const observer = new ResizeObserver(measure);
    for (const row of rows) observer.observe(row);
    observer.observe(board);
    return () => observer.disconnect();
  }, [grid]);

  const start = drag && anchors.person[drag.personId];
  const end = drag && ((drag.target && anchors.object[drag.target]) || drag.pointer);
  const hint = !drag && !retry && selected && anchors[selected.side][selected.id];
  const retryStart = retry && anchors.person[retry.personId];
  const retryEnd = retry && anchors.object[retry.objectId];

  return (
    <svg className="history-connections" aria-hidden="true">
      {matched.map((id) => anchors.person[id] && anchors.object[id] &&
        <ConnectionArrow key={id} from={anchors.person[id]} to={anchors.object[id]} kind="correct" />)}
      {start && end && <ConnectionArrow from={start} to={end} kind="pending" />}
      {hint && selected.side === "person" &&
        <ConnectionArrow from={hint} to={{ x: hint.x, y: hint.y + 24 }} kind="pending" />}
      {hint && selected.side === "object" &&
        <ConnectionArrow from={{ x: hint.x, y: hint.y - 24 }} to={hint} kind="pending" />}
      {retry && retryStart && retryEnd &&
        <ConnectionArrow key={retry.attempt} from={retryStart} to={retryEnd} kind="retry" />}
    </svg>
  );
}

function HistoryMatch({ board, boardIndex, boardCount, next, draft: { selected, matched, feedback }, saveDraft }: {
  board: ReturnType<typeof historyRound>["boards"][number];
  boardIndex: number;
  boardCount: number;
  next: () => void;
  draft: HistoryDraft;
  saveDraft: (change: Partial<HistoryDraft>) => void;
}) {
  const playSound = useExerciseSound();
  const [drag, setDrag] = useState<DragConnection | null>(null);
  const [retry, setRetry] = useState<RetryConnection | null>(null);
  const gesture = useRef<DragGesture | null>(null);
  const suppressClick = useRef(false);
  const grid = useRef<HTMLDivElement>(null);
  const { people, objects } = board;
  const complete = matched.length === people.length;

  useEffect(() => {
    if (!retry) return;
    const timer = window.setTimeout(() => setRetry(null), 800);
    return () => window.clearTimeout(timer);
  }, [retry]);

  function choose(side: CardSide, pair: HistoryPair) {
    if (matched.includes(pair.id)) return;
    if (!selected || side === selected.side) {
      setRetry(null);
      saveDraft({ selected: selected?.id === pair.id ? null : { side, id: pair.id }, feedback: null });
      return;
    }
    checkMatch(
      side === "person" ? pair.id : selected.id,
      side === "object" ? pair.id : selected.id,
    );
  }

  function checkMatch(personId: string, objectId: string) {
    if (matched.includes(personId) || matched.includes(objectId)) return;
    const object = objects.find(({ id }) => id === objectId);
    if (!object) return;
    const correct = personId === objectId;
    const reaction = correct ? "correct" : "retry";
    const attempt = (feedback?.attempt ?? 0) + 1;
    setRetry(correct ? null : { personId, objectId, attempt });
    saveDraft({
      ...(correct ? { matched: [...matched, objectId], selected: null } : { selected: { side: "person", id: personId } }),
      feedback: {
        reaction, attempt,
        message: correct ? object.fact : "Тези две карти не са двойка. Опитай с друг предмет.",
      },
    });
    playSound(reaction);
  }

  function dropTarget({ clientX, clientY }: PointerEvent<HTMLButtonElement>) {
    const target = document.elementFromPoint(clientX, clientY)?.closest<HTMLButtonElement>("[data-history-object]");
    if (target && grid.current?.contains(target) && target.dataset.matched === "false") {
      return target.dataset.historyObject;
    }
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    gesture.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>, pair: HistoryPair) {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) return;
    if (!active.moved && Math.hypot(event.clientX - active.startX, event.clientY - active.startY) < 6) return;
    if (!active.moved) {
      setRetry(null);
      saveDraft({ selected: null, feedback: null });
    }
    active.moved = true;
    suppressClick.current = true;
    const bounds = grid.current?.getBoundingClientRect();
    if (bounds) setDrag({
      personId: pair.id,
      pointer: { x: event.clientX - bounds.left, y: event.clientY - bounds.top },
      target: dropTarget(event),
    });
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>, pair: HistoryPair) {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) return;
    gesture.current = null;
    if (!active.moved) return;
    setDrag(null);
    const target = dropTarget(event);
    if (target) checkMatch(pair.id, target);
  }

  return (
    <div className="history-body">
      <p className="history-progress">Кръг {boardIndex + 1} от {boardCount} · Открити двойки {matched.length}/{people.length}</p>
      <div className="history-match-grid" ref={grid}>
        {([{ side: "person", title: "Хора", cards: people }, { side: "object", title: "Предмети", cards: objects }] as const).map(({ side, title, cards }) => (
          <section className={`history-match-row history-match-${side}`} aria-label={title} key={side}>
            <h3>{title}</h3>
            {cards.map((pair) => {
              const found = matched.includes(pair.id);
              const canDrag = side === "person" && !found;
              return (
                <button type="button" className="history-choice" key={pair.id} data-matched={found} aria-disabled={found}
                  data-history-person={side === "person" ? pair.id : undefined}
                  data-history-object={side === "object" ? pair.id : undefined}
                  data-draggable={canDrag}
                  data-dragging={side === "person" && drag?.personId === pair.id}
                  data-drop-target={side === "object" && drag?.target === pair.id}
                  data-retry={(side === "object" ? retry?.objectId : retry?.personId) === pair.id}
                  aria-label={found ? `${pair[side]}, открита двойка` : pair[side]}
                  aria-pressed={selected?.side === side && selected.id === pair.id}
                  onPointerDown={canDrag ? startDrag : undefined}
                  onPointerMove={canDrag ? (event) => moveDrag(event, pair) : undefined}
                  onPointerUp={canDrag ? (event) => endDrag(event, pair) : undefined}
                  onPointerCancel={canDrag ? () => { gesture.current = null; setDrag(null); } : undefined}
                  onLostPointerCapture={canDrag ? (event) => {
                    if (gesture.current?.pointerId !== event.pointerId) return;
                    gesture.current = null;
                    setDrag(null);
                  } : undefined}
                  onClick={(event) => {
                    if (side === "person" && event.detail > 0 && suppressClick.current) return;
                    choose(side, pair);
                  }}>
                  <HistoryCard pair={pair} side={side} />
                  {found && <span className="history-match-mark" aria-hidden="true">✓</span>}
                </button>
              );
            })}
          </section>
        ))}
        <HistoryConnections grid={grid} matched={matched} selected={selected} drag={drag} retry={retry} />
      </div>
      <div className="practice-footer history-actions">
        <div className="actions">
          <button type="button" className="button game-primary" disabled={!complete} onClick={next}>
            {boardIndex + 1 < boardCount ? "Следващи двойки" : "Към въпросите"}
          </button>
        </div>
        <HistoryFeedback feedback={feedback} />
      </div>
    </div>
  );
}

function HistoryReview({ pair, round, index, next, feedback, saveFeedback }: {
  pair: HistoryPair; round: number; index: number; next: () => void;
  feedback: Feedback | null; saveFeedback: (feedback: Feedback) => void;
}) {
  const playSound = useExerciseSound();
  const options = historyReviewOptions(pair, round + index);
  const correct = feedback?.reaction === "correct";
  const last = index === historyPairs.length - 1;

  function answer(option: HistoryPair) {
    if (correct) return;
    const reaction = option.id === pair.id ? "correct" : "retry";
    saveFeedback({ reaction, attempt: (feedback?.attempt ?? 0) + 1,
      message: reaction === "correct" ? pair.fact : "Погледни предмета и избери друго име." });
    playSound(reaction);
  }

  return (
    <div className="history-body">
      <p className="history-progress">Въпрос {index + 1} от {historyPairs.length}</p>
      <div className="history-review-object"><HistoryCard pair={pair} side="object" showNote /></div>
      <div className="history-review-answers" role="group" aria-label="Възможни отговори">
        {options.map((option) => (
          <button type="button" key={option.id} className="history-choice button" data-matched={correct && pair.id === option.id}
            aria-disabled={correct} onClick={() => answer(option)}>{option.person}</button>
        ))}
      </div>
      <div className="practice-footer history-actions">
        <div className="actions"><button type="button" className="button game-primary" disabled={!correct} onClick={next}>{last ? "Виж резултата" : "Следващ предмет"}</button></div>
        <HistoryFeedback feedback={feedback} scroll />
      </div>
    </div>
  );
}

function ImageCredit({ image }: { image: HistoryImage }) {
  const url = image.sourceUrl ?? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(image.file.replaceAll(" ", "_"))}`;
  return <li><a href={url}>{image.credit}</a>{image.license && <> · <a href={image.license.url}>{image.license.label}</a></>}</li>;
}

type HistorySession = { phase: "match" | "review" | "done"; round: number; boardIndex: number; index: number; matchedCount: number; draft: HistoryDraft };
const initial: HistorySession = { phase: "match", round: 0, boardIndex: 0, index: 0, matchedCount: 0, draft: emptyDraft };

export function HistoryGame() {
  const [{ phase, round, boardIndex, index, matchedCount, draft }, save] = useGameSession("history", initial, (state) => {
    if (state.phase === "match") return state.matchedCount + state.draft.matched.length;
    return historyPairs.length + (state.phase === "done" ? historyPairs.length : state.index + Number(state.draft.feedback?.reaction === "correct"));
  });
  const { boards, review } = historyRound(round);
  const heading = useRef<HTMLHeadingElement>(null);
  const labels = { match: "Намери двойките", review: "С кого свързваме този предмет?", done: "Браво, откри всички връзки!" };

  useEffect(() => {
    if (phase !== "match" || round > 0 || boardIndex > 0) heading.current?.focus();
  }, [phase, round, boardIndex, index]);

  return (
    <section className="game-board history-game" aria-labelledby="history-game-title">
      <header className="history-header">
        <h2 id="history-game-title" tabIndex={-1} ref={heading}>{labels[phase]}</h2>
        {phase === "match" && <p>Плъзни от човек до неговия предмет или избери двете карти една след друга.</p>}
      </header>
      {phase === "match" && (
        <HistoryMatch key={`${round}-${boardIndex}`} board={boards[boardIndex]} boardIndex={boardIndex} boardCount={boards.length}
          draft={draft} saveDraft={(change) => save(({ draft }) => ({ draft: { ...draft, ...change } }))}
          next={() => {
            if (boardIndex + 1 < boards.length) save({ boardIndex: boardIndex + 1, matchedCount: matchedCount + draft.matched.length, draft: emptyDraft });
            else save({ phase: "review", draft: emptyDraft });
          }} />
      )}
      {phase === "review" && <HistoryReview key={index} pair={review[index]} round={round} index={index} feedback={draft.feedback}
        saveFeedback={(feedback) => save({ draft: { ...emptyDraft, feedback } })} next={() => {
          if (index + 1 === review.length) save({ phase: "done", draft: emptyDraft });
          else save({ index: index + 1, draft: emptyDraft });
        }} />}
      {phase === "done" && (
        <div className="history-body memory-results">
          <div className="actions">
            <button type="button" className="button game-primary" onClick={() => save({ ...initial, round: round + 1 })}>Играй отново</button>
            <Link href="/#games-heading" className="button secondary">Към игрите</Link>
          </div>
          <ExerciseOwl reaction="correct" />
        </div>
      )}
      <details className="history-sources">
        <summary>Източници и изображения</summary>
        <p>Изображенията са преоразмерени за картите и са във формат WebP.</p>
        <ul className="history-source-list">
          {historyPairs.map((pair) => (
            <li key={pair.id}>
              <strong>{pair.person}</strong>
              <ul><li><a href={pair.source.url}>{pair.source.label}</a></li><ImageCredit image={pair.portrait} /><ImageCredit image={pair.artifact} /></ul>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
