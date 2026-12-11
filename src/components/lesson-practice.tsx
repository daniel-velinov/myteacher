"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type MouseEvent } from "react";
import type { LessonArt as Art, Question, Visual } from "@/learning/questions";
import { CardBoard, type Placements } from "./card-board";
import { ClockFace } from "./clock-face";
import { ExerciseOwl } from "./exercise-owl";
import { Expression } from "./expression";
import { LessonArt } from "./lesson-art";
import { PlaceBoard } from "./place-board";
import { progressStores, type Subject } from "./progress";
import { useExerciseSound } from "./use-exercise-sound";

function Diagram({ visual }: { visual: Visual }) {
  if (visual.kind === "shape") {
    return <div className="diagram" aria-hidden="true"><div className={`math-shape ${visual.shape}`} /></div>;
  }
  if (visual.kind === "groups") {
    return (
      <div className="diagram dot-groups" role="img" aria-label={`${visual.groups} групи с по ${visual.size} точки`}>
        {Array.from({ length: visual.groups }, (_, group) => (
          <span key={group} className="dot-group" aria-hidden="true">{Array.from({ length: visual.size }, (_, dot) => <i key={dot} />)}</span>
        ))}
      </div>
    );
  }
  if (visual.kind === "clock") return <div className="diagram"><ClockFace time={visual} /></div>;
  return (
    <div className="diagram" role="img" aria-label={`Правоъгълник върху мрежа с ${visual.width} квадратчета по ширина и ${visual.height} по височина`}>
      <div className="math-grid" style={{ width: `${visual.width * 1.65}rem`, height: `${visual.height * 1.65}rem` }} />
    </div>
  );
}

function CountableGroups({ groups, size, disabled }: { groups: number; size: number; disabled: boolean }) {
  const [marked, setMarked] = useState<number[]>([]);
  return (
    <div className="activity-board countable-board">
      <p className="activity-instructions">Натисни всяка група, за да отбележиш, че си я преброил.</p>
      <div className="diagram dot-groups">
        {Array.from({ length: groups }, (_, group) => (
          <button type="button" className="dot-group" key={group} aria-label={`Група ${group + 1} с ${size} точки`}
            aria-pressed={marked.includes(group)} disabled={disabled}
            onClick={() => setMarked((previous) => previous.includes(group) ? previous.filter((item) => item !== group) : [...previous, group])}>
            {Array.from({ length: size }, (_, dot) => <i key={dot} aria-hidden="true" />)}
          </button>
        ))}
      </div>
      <output>{marked.length} от {groups} отбелязани групи</output>
    </div>
  );
}

type Feedback = "waiting" | "invalid" | "retry" | "correct";
const cheers = ["Точно така!", "Страхотно!", "Браво!", "Уцели!", "Чудесно!", "Верен отговор!"];

export function WorkedExample({ example }: { example: Question }) {
  return (
    <div className="worked-example">
      <h3>Решен пример</h3>
      <p><Expression text={example.prompt} /></p>
      {example.display && <p className="example-expression"><Expression text={example.display} /></p>}
      {example.visual && <Diagram visual={example.visual} />}
      <p><strong><Expression text={example.explanation} /></strong></p>
    </div>
  );
}

export function RememberLesson({ id, subject = "math" }: { id: string; subject?: Subject }) {
  useEffect(() => progressStores[subject].open(id), [id, subject]);
  return null;
}

const subscribeToHydration = () => () => {};
const browserReady = () => true;
const serverReady = () => false;

function meetsAnswer(question: Question, input: string, place: [number, number], placements: Placements) {
  if (question.kind === "place") return place[0] === question.answer[0] && place[1] === question.answer[1];
  if (question.kind === "sort" || question.kind === "sequence") return question.answer.every((value, index) => placements[String(value)] === String(index));
  if (question.kind === "classify") return question.options.every((word) => placements[word] === question.answer[word]);
  return input === String(question.answer);
}

type PracticeProps = {
  lessonId: string;
  nextUrl: string | null;
  catalogUrl: string;
  subject: Subject;
  art?: Art;
  getMaterial: (attempt: number) => { guide: string[]; example: Question; questions: Question[] };
};

export function LessonPractice({ lessonId, nextUrl, catalogUrl, subject, art, getMaterial }: PracticeProps) {
  const playSound = useExerciseSound();
  const [attempt, setAttempt] = useState(0);
  const [complete, setComplete] = useState(false);
  const ready = useSyncExternalStore(subscribeToHydration, browserReady, serverReady);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [place, setPlace] = useState<[number, number]>([0, 0]);
  const [placements, setPlacements] = useState<Placements>({});
  const [feedback, setFeedback] = useState<Feedback>("waiting");
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [explanationOpen, setExplanationOpen] = useState(false);
  const explanationId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const { questions, guide, example } = getMaterial(attempt);
  const question = questions[index];
  const resolved = feedback === "correct";
  const ordered = question.kind === "sort" || question.kind === "sequence";
  const singleAnswer = question.kind === "number" || question.kind === "cards";
  const hasCards = ordered || question.kind === "classify";
  const sceneArt = art ?? (question.kind === "place" ? "numbers" : undefined);
  const completedTasks = index + Number(resolved);
  const exampleMatchesQuestion = example.prompt === question.prompt &&
    example.display === question.display && example.explanation === question.explanation;

  useEffect(() => {
    if (ready) heading.current?.focus();
  }, [ready, complete, index, attempt]);

  useEffect(() => {
    if (resolved) nextButton.current?.focus();
  }, [resolved]);

  function clearQuestion() {
    setInput("");
    setPlace([0, 0]);
    setPlacements({});
    setFeedback("waiting");
    setExplanationOpen(false);
  }

  function replay() {
    setAttempt((value) => value + 1);
    setIndex(0);
    clearQuestion();
    setComplete(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (resolved) return;
    if (((singleAnswer || question.kind === "choice") && !input) ||
        (hasCards && Object.keys(placements).length !== question.options.length)) {
      setFeedback("invalid");
      return;
    }
    if (meetsAnswer(question, input, place, placements)) {
      setFeedback("correct");
      playSound("correct");
    } else {
      setFeedback("retry");
      setWrongAttempts((count) => count + 1);
      playSound("retry");
    }
  }

  function advance(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    if (index + 1 === questions.length) {
      progressStores[subject].finish(lessonId);
      setExplanationOpen(false);
      setComplete(true);
      return;
    }
    clearQuestion();
    setIndex(index + 1);
  }

  const explanationButton = (
    <button type="button" className="button secondary explanation-toggle" aria-expanded={explanationOpen} aria-controls={explanationId} onClick={() => setExplanationOpen((open) => !open)}>
      <span className="explanation-icon" aria-hidden="true">?</span>
      {explanationOpen ? "Скрий помощта" : "Помогни ми!"}
    </button>
  );
  const explanation = (
    <section className="practice-explanation" id={explanationId} aria-label="Обяснение на урока" hidden={!explanationOpen}>
      {guide.map((item) => <p key={item}><Expression text={item} /></p>)}
      {(complete || !exampleMatchesQuestion) && <WorkedExample example={example} />}
    </section>
  );

  if (!ready) {
    return (
      <section className="work-card">
        <h2>Подготвяме задачите…</h2>
        <p role="status">Упражнението се зарежда.</p>
        <noscript><p>Включи JavaScript в браузъра, за да решаваш задачите.</p></noscript>
        <div className="actions">{explanationButton}</div>
        {explanation}
      </section>
    );
  }

  if (complete) {
    return (
      <section className="work-card completion">
        <ExerciseOwl reaction="correct" />
        <h2 tabIndex={-1} ref={heading}>Браво, завърши урока!</h2>
        <p>Реши всички {questions.length} задачи.</p>
        <div className="actions">
          {nextUrl && <Link className="button primary" href={nextUrl}>Следващ урок</Link>}
          <button type="button" className="button secondary" onClick={replay}>Опитай нови задачи</button>
          <Link className="button secondary" href={catalogUrl}>Към уроците</Link>
          {explanationButton}
        </div>
        {explanation}
      </section>
    );
  }

  return (
    <section className="work-card">
      <div className={`activity-header${sceneArt ? " illustrated-activity" : ""}${feedback === "correct" ? " activity-won" : ""}`}>
        {sceneArt && <LessonArt art={sceneArt} />}
        <div className="quiz-progress">
          <strong>Задача {index + 1} от {questions.length}</strong>
          <div className="progress-trail" role="progressbar" aria-label="Решени задачи" aria-valuenow={completedTasks} aria-valuemax={questions.length}>
            {questions.map((_, step) => <span key={step} data-step={step < completedTasks ? "done" : step === index ? "current" : "pending"} aria-hidden="true">{step < completedTasks ? "✦" : step + 1}</span>)}
          </div>
        </div>
        <div className="question-heading">
          <h2 tabIndex={-1} ref={heading}><Expression text={question.prompt} /></h2>
        </div>
        {question.display && <p className="question-expression"><Expression text={question.display} /></p>}
      </div>
      {question.visual?.kind === "groups"
        ? <CountableGroups key={`${attempt}-${index}`} groups={question.visual.groups} size={question.visual.size} disabled={resolved} />
        : question.visual && <Diagram visual={question.visual} />}
      <form onSubmit={submit} noValidate>
        {(singleAnswer || question.kind === "choice") && (
          <fieldset className={singleAnswer ? "choices answer-choices" : "choices"} disabled={resolved}>
            <legend>Избери отговор</legend>
            {question.options.map((value, optionIndex) => {
              const option = String(value);
              return (
                <label className="choice" key={option}>
                  <input type="radio" name="answer" value={option} checked={input === option} onChange={() => setInput(option)} required />
                  <span className="choice-face">
                    {!singleAnswer && <i aria-hidden="true">{"АБВГД"[optionIndex]}</i>}
                    {option}
                    {singleAnswer && <i className="selection-mark" aria-hidden="true">✓</i>}
                  </span>
                </label>
              );
            })}
          </fieldset>
        )}
        {question.kind === "place" && (
          <PlaceBoard place={place} setPlace={setPlace} disabled={resolved} correct={resolved} />
        )}
        {hasCards && (
          <CardBoard key={`${attempt}-${index}`} cards={question.options.map(String)}
            destinations={question.kind === "classify" ? question.categories : question.options.map((_, step) => ({ id: String(step), label: `Място ${step + 1}` }))}
            placements={placements}
            setPlacements={setPlacements} ordered={ordered} disabled={resolved} />
        )}
        <div className="practice-footer">
          <div className="actions">
            <button className="button primary practice-submit" ref={nextButton} type={resolved ? "button" : "submit"} onClick={resolved ? advance : undefined}>
              <span aria-hidden={resolved}>Провери</span>
              <span aria-hidden={!resolved}>{index + 1 === questions.length ? "Виж резултата" : "Следваща задача"}</span>
            </button>
            {explanationButton}
          </div>
          <div className="practice-feedback" aria-live="polite" aria-atomic="true">
            {feedback === "retry" && (
              <div className="feedback retry">
                <ExerciseOwl key={wrongAttempts} reaction="retry" />
                <p>Опитай пак.</p>
              </div>
            )}
            {feedback === "invalid" && <p className="feedback retry">{question.kind === "sort" ? "Подреди всички числа." : question.kind === "sequence" ? "Подреди всички части." : question.kind === "classify" ? "Постави всички карти в кутии." : "Избери отговор."}</p>}
            {resolved && (
              <div className="feedback correct">
                <ExerciseOwl reaction="correct" />
                <div><strong>{cheers[index]}</strong><p><Expression text={question.explanation} /></p></div>
              </div>
            )}
          </div>
        </div>
        {explanation}
      </form>
    </section>
  );
}
