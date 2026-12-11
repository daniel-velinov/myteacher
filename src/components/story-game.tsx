"use client";

import { useEffect, useRef, type FormEvent } from "react";
import { storyQuestion, storyRoundLength, type Story } from "@/games/story";
import { ArcadeFeedback, ArcadeResults, useArcadeFeedback, type GameFeedback } from "./arcade-feedback";
import { CardBoard, type Placements } from "./card-board";
import { useRoundGame, type SaveTask } from "./use-game-session";

const places = ["Начало", "После", "Край"].map((label, index) => ({ id: String(index), label }));

function StoryScene({ scene }: { scene: Story["scenes"][number] }) {
  const x = (scene.tile % 3) * 50;
  const y = Math.floor(scene.tile / 3) * 50;
  return <span className="story-scene">
    <span className="story-picture" style={{ backgroundPosition: `${x}% ${y}%` }} aria-hidden="true" />
    <span>{scene.caption}</span>
  </span>;
}

type StoryDraft = { stage: "order" | "retell"; placements: Placements; selection: string | null; feedback: GameFeedback | null };
const emptyTask: StoryDraft = { stage: "order", placements: {}, selection: null, feedback: null };

function StoryTask({ story, final, next, task: { stage, placements, selection, feedback }, saveTask }: {
  story: ReturnType<typeof storyQuestion>;
  final: boolean;
  next: () => void;
  task: StoryDraft;
  saveTask: SaveTask<StoryDraft>;
}) {
  const prompt = useRef<HTMLHeadingElement>(null);
  const correct = feedback?.reaction === "correct";
  const ordering = stage === "order";
  const report = useArcadeFeedback(feedback, (result) => saveTask({ feedback: result }, !ordering && result.reaction === "correct"));
  const ready = ordering ? Object.keys(placements).length === story.scenes.length : selection !== null;

  useEffect(() => {
    if (stage === "retell") prompt.current?.focus();
  }, [stage]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready) return;
    if (correct) {
      if (ordering) {
        saveTask({ feedback: null, stage: "retell" });
      } else next();
      return;
    }
    if (ordering) {
      const inOrder = story.scenes.every(({ caption }, position) => placements[caption] === String(position));
      report(inOrder, inOrder ? "Картинките са в правилния ред." : "Коя картинка показва началото? Премести картите и провери пак.");
    } else {
      const faithful = selection === story.retelling;
      report(faithful, faithful ? "Запази реда и важните подробности от случката." : "Сравни изречението с картинките. Всички подробности трябва да съвпадат.");
    }
  }

  return (
    <form className="arcade-task story-task" onSubmit={submit}>
      <h3 ref={prompt} tabIndex={-1}>{ordering ? "Подреди картинките" : "Кое изречение разказва вярно случката?"}</h3>
      {ordering ? (
        <div className="story-order">
          <CardBoard ordered disabled={correct} cards={story.cards} destinations={places} placements={placements} setPlacements={(placements) => saveTask({ placements })}
            renderCard={(caption) => <StoryScene scene={story.scenes.find((scene) => scene.caption === caption)!} />} />
        </div>
      ) : (
        <>
          <ol className="story-recap" aria-label="Подредени картинки">
            {story.scenes.map((scene) => <li key={scene.tile}><StoryScene scene={scene} /></li>)}
          </ol>
          <fieldset className="choices story-retell-choices" disabled={correct}>
            <legend>Избери отговор</legend>
            {story.options.map((option) => (
              <label className="choice" key={option}>
                <input type="radio" name="story-retelling" checked={option === selection} onChange={() => saveTask({ selection: option })} />
                <span className="choice-face">{option}</span>
              </label>
            ))}
          </fieldset>
        </>
      )}
      <div className="practice-footer">
        <div className="actions"><button type="submit" className="button game-primary practice-submit" disabled={!ready}>
          <span aria-hidden={correct || undefined}>Провери</span>
          <span aria-hidden={!correct}>{ordering ? "Към преразказа" : final ? "Виж резултата" : "Следваща история"}</span>
        </button></div>
        <ArcadeFeedback feedback={feedback} />
      </div>
    </form>
  );
}

export function StoryGame() {
  const { round, index, task, saveTask, next, replay } = useRoundGame("story", emptyTask);
  const heading = useRef<HTMLHeadingElement>(null);
  const story = index === storyRoundLength ? null : storyQuestion(round, index);

  useEffect(() => {
    if (index > 0 || round > 0) heading.current?.focus();
  }, [index, round]);

  return (
    <section className="game-board" aria-labelledby="story-game-title">
      <header className="arcade-task-header">
        <p>{story ? `История ${index + 1} от ${storyRoundLength}` : `Истории · ${storyRoundLength}/${storyRoundLength}`}</p>
        <h2 id="story-game-title" tabIndex={-1} ref={heading}>{story?.title ?? "Браво, подреди всички истории!"}</h2>
      </header>
      {story ? <StoryTask key={`${round}-${index}`} story={story} final={index + 1 === storyRoundLength} next={next} task={task} saveTask={saveTask} />
        : <ArcadeResults replay={replay} />}
    </section>
  );
}
