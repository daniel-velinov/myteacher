"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { matchesWorkbookAnswer, type ExtraExercise } from "@/math/extra-exercise";
import { ExerciseOwl } from "./exercise-owl";
import { useExerciseSound } from "./use-exercise-sound";

export function WorkbookNotes({ id }: { id: string }) {
  const key = `ai-teacher:math-workbook:v1:${id}`;
  const [notes, setNotes] = useState("");

  useEffect(() => {
    try {
      setNotes(localStorage.getItem(key) ?? "");
    } catch {
      setNotes("");
    }
  }, [key]);

  return (
    <details className="workbook-notes">
      <summary>Чернова</summary>
      <label>
        Запиши пресмятанията или обясни решението си.
        <textarea value={notes} rows={4} onChange={(event) => {
          const value = event.target.value;
          setNotes(value);
          try {
            localStorage.setItem(key, value);
          } catch {
            // The textarea still works when browser storage is unavailable.
          }
        }} />
      </label>
    </details>
  );
}

export function WorkbookExercise({ exercise, noteId }: { exercise: ExtraExercise; noteId: string }) {
  const playSound = useExerciseSound();
  const heading = useId();
  const [values, setValues] = useState<Record<number, string>>({});
  const [check, setCheck] = useState<{ correct: number; answered: number; attempt: number } | null>(null);
  const fields = exercise.fields;
  const solved = check?.correct === fields.length;

  function updateAnswer(index: number, value: string) {
    setValues((current) => ({ ...current, [index]: value }));
    setCheck(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answered = fields.filter((_, index) => values[index]?.trim()).length;
    if (answered === 0) return;
    const correct = fields.filter(({ answer }, index) => matchesWorkbookAnswer(values[index] ?? "", answer)).length;
    setCheck({ correct, answered, attempt: (check?.attempt ?? 0) + 1 });
    if (correct === fields.length) playSound("correct");
    else if (correct < answered) playSound("retry");
  }

  return (
    <article className="work-card workbook-exercise" aria-labelledby={heading}>
      <h3 id={heading}>{exercise.task}</h3>
      <p>{exercise.prompt}</p>
      <WorkbookNotes id={noteId} />
      {fields.length > 0 && (
        <form className="workbook-form" onSubmit={submit}>
          <div className="workbook-fields">
            {fields.map(({ label, answer, options }, index) => {
              const value = values[index] ?? "";
              const result = check && value.trim() ? matchesWorkbookAnswer(value, answer) : null;
              const invalid = result === false;
              return (
                <label key={index} data-result={result === null ? undefined : result ? "correct" : "retry"}>
                  <span>{label}</span>
                  {options ? (
                    <select value={value} aria-invalid={invalid} onChange={(event) => updateAnswer(index, event.target.value)}>
                      <option value="">Избери</option>
                      {options.map((option) => <option key={option}>{option}</option>)}
                    </select>
                  ) : (
                    <input type="text" inputMode={/^\d+$/u.test(answer) ? "numeric" : "text"}
                      autoComplete="off" aria-invalid={invalid} value={value}
                      onChange={(event) => updateAnswer(index, event.target.value)} />
                  )}
                  {result !== null && <span className="workbook-field-status">{result ? "Вярно" : "Опитай пак"}</span>}
                </label>
              );
            })}
          </div>
          <div className="workbook-check">
            <button type="submit" className="button primary"
              disabled={solved || !Object.values(values).some((value) => value.trim())}>Провери</button>
            <div className="workbook-result" role="status">
              {check && (
                <>
                  {(solved || check.correct < check.answered) &&
                    <ExerciseOwl key={check.attempt} reaction={solved ? "correct" : "retry"} />}
                  <span>{solved ? "Браво! Всички отговори са верни." : check.correct < check.answered
                    ? `Верни отговори ${check.correct} от ${fields.length}. Опитай пак.`
                    : `Верни отговори ${check.correct} от ${fields.length}. Попълни и останалите полета.`}</span>
                </>
              )}
            </div>
          </div>
        </form>
      )}
      <details className="workbook-solution">
        <summary>{fields.length ? "Покажи решението" : "Насоки и пример"}</summary>
        <ol>{exercise.solution.map((step, index) => <li key={index}>{step}</li>)}</ol>
      </details>
    </article>
  );
}
