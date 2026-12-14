"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { restoreListeningChoice } from "@/english/listening-answer";
import { emptyMidtermSession, type MidtermPart, type MidtermPicture } from "@/english/midterm";
import { ExerciseOwl } from "./exercise-owl";
import { ListeningAnswerBoard } from "./listening-answer-board";
import { MidtermReplayIcon } from "./midterm-replay-icon";
import { MidtermWordBoard } from "./midterm-word-board";
import { useExerciseSound } from "./use-exercise-sound";
import { useGameSession } from "./use-game-session";

function Artwork({ picture }: { picture: MidtermPicture }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="english-scene midterm-artwork" src={picture.src} alt={picture.alt} />
  );
}

type PracticeLink = { href: string; label: string };

type Props = {
  session: `english:${string}`;
  part: Pick<MidtermPart, "audio" | "questions" | "passage" | "colouredPictures" | "listeningBank">;
  next?: PracticeLink;
  back: PracticeLink;
  source: PracticeLink;
};

export function EnglishExamPractice({ session, part, next, back, source }: Props) {
  const [{ index, selected, selectedWord, typedAnswer = "", letterPlacements = {}, reaction, attempts }, update] = useGameSession(
    session, emptyMidtermSession,
    (state) => state.index + Number(state.reaction === "correct"),
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const checkButton = useRef<HTMLButtonElement>(null);
  const recording = useRef<HTMLAudioElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const [hasPlayed, setHasPlayed] = useState(false);
  const playSound = useExerciseSound();
  const total = part.questions.length;
  const question = part.questions[index];
  const audioSource = part.audio?.src ?? question?.recording;
  const spelling = question?.spelling;
  const listeningOptions = audioSource ? part.listeningBank ?? question?.options : undefined;
  const isYesNo = question?.options?.length === 2;
  const builtWord = spelling?.letters.map((_, slot) => spelling.letters.find((_, token) => letterPlacements[token] === String(slot)) ?? "").join("");
  const solved = reaction === "correct";
  const completed = index + Number(solved);
  const filledWords = part.passage
    ? part.questions.slice(0, completed).map(({ options, answer }) => options?.[answer ?? -1]?.label)
    : [];
  const exampleWord = part.passage ? question?.options?.find(({ example }) => example)?.label : undefined;
  const bankWord = selectedWord ?? part.passage?.previousChoices[index]?.[selected ?? -1];
  const correctListeningLabel = question?.options?.[question.answer]?.label;
  const savedListeningLabel = solved ? correctListeningLabel : selectedWord ?? question?.options?.[selected ?? -1]?.label;
  const selectedOption = part.passage
    ? solved ? question?.answer : question?.options?.findIndex(({ label, example }) => label === bankWord && !example && !filledWords.includes(label))
    : listeningOptions ? restoreListeningChoice(listeningOptions, savedListeningLabel, typedAnswer)
      : selected;
  const ready = spelling ? builtWord?.length === spelling.letters.length : selectedOption != null && selectedOption >= 0;
  const picture = part.colouredPictures?.[completed - 1] ?? question?.picture;
  const canSkipExample = index === 0 && reaction === null;

  useEffect(() => {
    if (index > 0) heading.current?.focus({ preventScroll: true });
  }, [index]);

  useEffect(() => {
    if (solved) checkButton.current?.focus({ preventScroll: true });
  }, [solved]);

  function playRecording() {
    void recording.current?.play().catch(() => {
      // The native controls are available if the browser blocks playback.
    });
  }

  function seekToQuestion(questionIndex: number, play: boolean) {
    const audio = recording.current;
    const time = part.audio?.questionStarts[questionIndex];
    if (!audio || time === undefined) return;
    audio.currentTime = time;
    if (play) playRecording();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (solved) {
      update({ index: index + 1, selected: null, selectedWord: undefined, typedAnswer: "", letterPlacements: {}, reaction: null });
      seekToQuestion(index + 1, true);
    } else if (question && ready) {
      recording.current?.pause();
      const correct = listeningOptions ? listeningOptions[selectedOption ?? -1]?.label === correctListeningLabel
        : spelling ? builtWord === spelling.word : selectedOption === question.answer;
      const outcome = correct ? "correct" : "retry";
      update({ reaction: outcome, attempts: attempts + 1 });
      playSound(outcome);
    }
  }

  return (
    <>
      {!question ? (
        <section className="work-card english-results">
          <h2 tabIndex={-1} ref={heading}>Well done!</h2>
          <p>You answered all {total} questions.</p>
          <ExerciseOwl reaction="correct" />
          <div className="actions">
            {next && <Link className="button primary" href={next.href}>{next.label}</Link>}
            <button type="button" className="button secondary" onClick={() => {
              setHasPlayed(false);
              update(emptyMidtermSession);
            }}><MidtermReplayIcon /> Try again</button>
            <a className="button secondary" href={back.href}>{back.label}</a>
          </div>
        </section>
      ) : (
        <section className="work-card english-practice midterm-practice">
          {audioSource && (
            <div className="midterm-audio">
              <strong>Listening recording</strong>
              <div className="midterm-audio-controls">
                {(!part.audio || (!hasPlayed && canSkipExample)) && (
                  <button ref={startButton} type="button" className="button primary" onClick={playRecording}>
                    <span aria-hidden="true">▶</span> {part.audio ? "Start" : "Play recording"}
                  </button>
                )}
                <audio key={audioSource} ref={recording} controls preload="metadata" src={audioSource} aria-label="Listening recording"
                  onPlay={(event) => {
                    if (part.audio && document.activeElement === startButton.current) event.currentTarget.focus();
                    setHasPlayed(true);
                  }}>
                  <a href={audioSource}>Open the recording</a>
                </audio>
                {part.audio && <button className="button secondary" type="button" onClick={() => seekToQuestion(index, !canSkipExample)}>
                  {!canSkipExample && <MidtermReplayIcon />}
                  {canSkipExample ? "Skip example" : "Replay question"}
                </button>}
              </div>
            </div>
          )}
          <div className="activity-header">
            <div className="quiz-progress">
              <strong>Question {index + 1} of {total}</strong>
              <div className="progress-trail" role="progressbar" aria-label="Correct answers" aria-valuenow={completed} aria-valuemax={total}>
                {part.questions.map((_, n) =>
                  <span key={n} data-step={n < completed ? "done" : n === index ? "current" : "pending"} aria-hidden="true">
                    {n < completed ? "✦" : n + 1}
                  </span>)}
              </div>
            </div>
            <h2 ref={heading} tabIndex={-1}>{question.prompt}</h2>
          </div>
          <form data-picture={Boolean(picture && !listeningOptions)} data-passage={Boolean(part.passage)} onSubmit={submit}>
            {picture && !listeningOptions && <Artwork picture={picture} />}
            <div className="english-answers">
              {part.passage && (
                <div className="midterm-passage">
                  <h3>{part.passage.title}</h3>
                  <p>{part.passage.text.split(/\{(\d)\}/).map((text, n) => {
                    if (n % 2 === 0) return text;
                    const gap = Number(text) - 1;
                    const word = gap < 0 ? exampleWord : filledWords[gap];
                    if (word) return <strong className="midterm-filled-word" key={n}>{word}</strong>;
                    return <span key={n} data-current={gap === index}>
                      {`(${text}) ___`}
                    </span>;
                  })}</p>
                </div>
              )}
              {spelling && <MidtermWordBoard key={index} letters={spelling.letters} placements={letterPlacements}
                solvedWord={solved ? spelling.word : undefined} setPlacements={(placements) => update({ letterPlacements: placements, reaction: null })} />}
              {listeningOptions && <ListeningAnswerBoard key={index} options={listeningOptions} picture={picture}
                selected={selectedOption ?? null} solved={solved}
                onSelect={(index) => update({ selected: null, selectedWord: listeningOptions[index].label, typedAnswer: "", reaction: null })} />}
              {!listeningOptions && question.options && <fieldset className={`choices answer-choices english-choice${question.options[0].picture ? " midterm-picture-choices" : ""}${part.passage ? " midterm-word-bank" : ""}`}
                disabled={solved} data-outcome={reaction ?? undefined} key={index}>
                <legend>{part.passage ? "Word bank" : isYesNo ? "Does the sentence match the picture?" : "Choose one answer"}</legend>
                {question.options.map((option, n) => {
                  const used = filledWords.includes(option.label);
                  return (
                    <label className="choice" data-example={option.example} data-used={used || undefined} key={option.label}>
                      <input type="radio" name="answer" value={n} checked={selectedOption === n} disabled={option.example || used}
                        aria-label={isYesNo ? option.label : used ? `${option.label}, already used` : undefined}
                        onChange={() => update({ selected: n, selectedWord: part.passage ? option.label : undefined, reaction: null })} />
                      <span className="choice-face">
                        {option.picture && <Artwork picture={option.picture} />}
                        {isYesNo ? (
                          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d={option.label === "Yes" ? "m5 12 4 4L19 6" : "m6 6 12 12M18 6 6 18"} />
                          </svg>
                        ) : used || option.example ? <del>{option.label}</del> : option.label}
                        {option.example && <small className="midterm-bank-example">Example</small>}
                        <i className="selection-mark" aria-hidden="true">✓</i>
                      </span>
                    </label>
                  );
                })}
              </fieldset>}
            </div>
            <div className="practice-footer english-practice-footer">
              <div className="actions">
                <button type="submit" className="button primary practice-submit" ref={checkButton} disabled={!ready && !solved}>
                  <span aria-hidden={solved}>Check</span>
                  <span aria-hidden={!solved}>{index + 1 === total ? "See results" : "Next question"}</span>
                </button>
              </div>
              <div className="practice-feedback" role="status" aria-atomic="true">
                {reaction && <div className={`feedback ${reaction}`}>
                  <ExerciseOwl key={attempts} reaction={reaction} />
                  <div>
                    <strong>{solved ? "Well done!" : "Try again."}</strong>
                    <p>{solved
                      ? question.explanation ?? (question.spelling ? question.spelling.word : question.options[question.answer].picture?.alt || question.options[question.answer].label)
                      : listeningOptions ? "Listen again and try another choice."
                        : spelling ? "Try a different order for the letters." : "Take another look and choose another answer."}</p>
                  </div>
                </div>}
              </div>
            </div>
          </form>
        </section>
      )}
      <footer className="midterm-source">
        <a href={source.href}>{source.label}</a>
      </footer>
    </>
  );
}
