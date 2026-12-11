import assert from "node:assert/strict";
import test from "node:test";
import { lessons, lessonUrl, sections } from "../src/math/catalog.ts";
import { lessonMaterial } from "../src/math/questions.ts";

test("covers the numbered textbook lessons and both practice pages in order", () => {
  assert.equal(lessons.length, 114);
  assert.equal(new Set(lessons.map(({ id }) => lessonUrl(id))).size, 114);
  assert.deepEqual(lessons.slice(0, 112).map(({ number }) => number), Array.from({ length: 112 }, (_, i) => i + 1));
  assert.deepEqual(sections.map(({ first }) => lessons[first - 1].page), [7, 14, 24, 40, 58, 114]);
  assert.deepEqual(lessons.slice(-2).map(({ page }) => page), [120, 121]);
  assert.equal(lessons.find(({ number }) => number === 8)?.pageLabel, "14–15");
  assert.deepEqual(lessons.flatMap(({ pageLabel }) => pageLabel.split("–").map(Number)),
    Array.from({ length: 115 }, (_, index) => index + 7));
});

test("early math practice stays within the printed number ranges and tables", () => {
  const arithmetic = /^(\d+) ([+−×:]) (\d+) = \?$/;
  for (let attempt = 0; attempt < 30; attempt++) {
    for (const page of [7, 8, 10]) {
      const lesson = lessons.find((item) => item.page === page)!;
      for (const question of lessonMaterial(lesson, attempt).questions) {
        assert.equal(question.kind, "number");
        assert.ok(question.options.every((value) => value <= 20), question.prompt);
      }
    }
    for (const page of [40, 41]) {
      const lesson = lessons.find((item) => item.page === page)!;
      for (const question of lessonMaterial(lesson, attempt).questions) {
        const [, left, operation, right] = question.display!.match(arithmetic)!;
        assert.ok(Number(right) < 10, question.display);
        assert.equal((operation === "+" ? Number(left) + Number(right) : Number(left)) % 10, 0, question.display);
      }
    }
    const association = lessonMaterial(lessons.find(({ page }) => page === 72)!, attempt).questions;
    assert.ok(association.every(({ display }) => /^(?:[1-5] × \(2 × 5\)|\([1-5] × 2\) × 5) = \?$/.test(display ?? "")));
    const introduction = lessonMaterial(lessons.find(({ page }) => page === 74)!, attempt).questions;
    for (const question of introduction) {
      const [, dividend, divisor, quotient, other, factor] = question.explanation.match(/^(\d+) : (\d+) = (\d+), защото (\d+) × (\d+)/)!;
      assert.ok([2, 5, 10].includes(Number(factor)));
      assert.equal(Number(divisor) * Number(quotient), Number(dividend));
      assert.equal(Number(other) * Number(factor), Number(dividend));
    }
  }
});

test("page-specific math skills match the textbook activities", () => {
  const sample = (page: number) => Array.from({ length: 8 }, (_, attempt) => lessonMaterial(lessons.find((item) => item.page === page)!, attempt).questions).flat();
  assert.ok(sample(62).every((item) => item.kind === "choice" && item.answer.includes(" × ") && item.display?.includes(" + ")));

  const clocks = sample(71).filter(({ visual }) => visual?.kind === "clock");
  assert.ok(clocks.some(({ visual }) => visual?.kind === "clock" && visual.minute % 5 !== 0));
  for (const question of clocks) {
    assert.equal(question.kind, "choice");
    assert.equal(question.visual?.kind, "clock");
    assert.equal(question.answer, `${question.visual.hour}:${String(question.visual.minute).padStart(2, "0")}`);
  }

  const sides = sample(89);
  assert.ok(sides.some(({ prompt }) => prompt.startsWith("Квадрат")));
  assert.ok(sides.some(({ prompt }) => prompt.startsWith("Правоъгълник")));
  assert.ok(sample(106).some(({ explanation }) => explanation === "На 0 не може да се дели."));
  const vocabulary = sample(120);
  assert.ok(vocabulary.every(({ kind }) => kind === "choice"));
  assert.ok(vocabulary.some((item) => item.kind === "choice" && item.answer === "Дециметър"));
  assert.ok(sample(121).some(({ prompt }) => prompt.includes("едното бедро")));
});

test("every lesson has an example and six playable questions across repeat attempts", () => {
  for (const lesson of lessons) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const { guide, example, questions } = lessonMaterial(lesson, attempt);
      assert.ok(guide.length);
      assert.equal(questions.length, 6);
      for (const question of [...questions, example]) {
        assert.ok(question.prompt && question.hint && question.explanation, lesson.title);
        for (const text of [question.prompt, question.display ?? "", question.hint, question.explanation]) {
          assert.doesNotMatch(text, /[\d?)]+\s*[·⋅∙*]\s*[(?\d]/u, lesson.title);
        }
        if (question.kind === "choice") {
          assert.equal(new Set(question.options).size, question.options.length, lesson.title);
          assert.ok(question.options.includes(question.answer), lesson.title);
        } else if (question.kind === "place") {
          assert.ok(question.answer.every((digit) => Number.isInteger(digit) && digit >= 0 && digit <= 9));
          assert.ok(question.prompt.includes(String(question.answer[0] * 10 + question.answer[1])));
        } else if (question.kind === "sort") {
          assert.equal(new Set(question.options).size, question.options.length);
          assert.deepEqual(question.answer, [...question.options].sort((a, b) => a - b));
        } else {
          assert.ok(Number.isInteger(question.answer) && question.answer >= 0, lesson.title);
          assert.equal(new Set(question.options).size, 3, lesson.title);
          assert.ok(question.options.includes(question.answer), lesson.title);
          assert.ok(question.options.every((option) => Number.isInteger(option) && option >= 0), lesson.title);
          const [low, middle, high] = [...question.options].sort((a, b) => a - b);
          const minimumGap = question.answer >= 20 ? 6 : 2;
          assert.ok(middle - low >= minimumGap && high - middle >= minimumGap, lesson.title);
        }
      }
    }
  }
});

test("64 minus 21 offers the result and two distinct calculation mistakes", () => {
  const question = lessons.flatMap((lesson) => lessonMaterial(lesson).questions)
    .find((item) => item.display === "64 − 21 = ?");
  assert.equal(question?.kind, "number");
  assert.equal(question.answer, 43);
  assert.deepEqual(new Set(question.options), new Set([43, 63, 85]));
});

test("arithmetic expressions match their answer and division is exact", () => {
  const match = /^(\d+) ([+−×:]) (\d+) = \?$/;
  let checked = 0;
  for (const lesson of lessons) {
    for (const question of lessonMaterial(lesson).questions) {
      const parts = question.display?.match(match);
      if (!parts) continue;
      const [, left, operation, right] = parts;
      const a = Number(left);
      const b = Number(right);
      const answers: Record<string, number> = { "+": a + b, "−": a - b, "×": a * b, ":": a / b };
      assert.equal(Number(question.answer), answers[operation], question.display);
      assert.ok(Number.isInteger(answers[operation]));
      checked++;
    }
  }
  assert.ok(checked > 200);
});

test("replaying a lesson changes the exercise while keeping the same skill", () => {
  const multiplicationBySeven = lessons[86];
  const initial = lessonMaterial(multiplicationBySeven);
  const retry = lessonMaterial(multiplicationBySeven, 1);
  assert.notDeepEqual(initial.questions, retry.questions);
  for (const question of [...initial.questions, ...retry.questions]) {
    assert.match(question.display ?? "", / × 7 = \?$/);
  }
});

test("page 38 varies all six story openings and uses two steps without regrouping", () => {
  const lesson = lessons.find(({ page }) => page === 38)!;
  const openings = new Set<string>();
  const pattern = /^(\d+) ([+−]) (\d+) = (\d+)\. След това (\d+) ([+−]) (\d+) = (\d+) /;
  let previousOpenings: string[] = [];

  for (let attempt = 0; attempt < 50; attempt++) {
    const { questions, example } = lessonMaterial(lesson, attempt);
    const stories = [...questions, example];
    const roundOpenings = stories.map(({ prompt }) => prompt.split(".")[0].replace(/\d+/g, "#"));
    assert.equal(new Set(roundOpenings).size, stories.length);
    if (attempt > 0) assert.ok(roundOpenings.slice(0, 6).some((opening) => !previousOpenings.includes(opening)));
    previousOpenings = roundOpenings.slice(0, 6);
    roundOpenings.forEach((opening) => openings.add(opening));
    const operations = new Set<string>();

    for (const { prompt, answer, explanation } of stories) {
      const match = explanation.match(pattern);
      assert.ok(match, explanation);
      const [, first, firstOp, second, intermediate, third, secondOp, fourth, final] = match;
      operations.add(firstOp + secondOp);
      assert.equal(firstOp === "+" ? fourth : third, intermediate);
      assert.deepEqual((prompt.match(/\d+/g) ?? []).sort(),
        (firstOp === "+" ? [first, second, third] : [first, second, fourth]).sort());
      assert.equal(answer, Number(final));
      for (const [left, op, right, value] of [[first, firstOp, second, intermediate], [third, secondOp, fourth, final]]) {
        const [a, b, result] = [left, right, value].map(Number);
        assert.ok([a, b, result].every((n) => n >= 0 && n <= 100), explanation);
        assert.equal(result, op === "+" ? a + b : a - b);
        assert.ok(op === "+" ? a % 10 + b % 10 < 10 : a % 10 >= b % 10, explanation);
      }
    }

    assert.deepEqual(operations, new Set(["+−", "−+"]));
  }
  assert.equal(openings.size, 10);
});

test("the 3, 6, and 9 tables use the multiplication sign in the question and feedback", () => {
  const lesson = lessons.find(({ title }) => title === "Таблиците на 3, 6 и 9");
  assert.ok(lesson);
  const [question] = lessonMaterial(lesson).questions;
  assert.equal(question.display, "2 × 3 = ?");
  assert.equal(question.explanation, "2 × 3 = 6");
});
