import assert from "node:assert/strict";
import test from "node:test";
import { clockHandTurns, clockHandValue, clockQuestion, clockTimeLabel } from "../src/games/clock.ts";
import { beachCards, beachPairCount, puzzleFor, roundLength } from "../src/games/rounds.ts";

test("the rocket and garden offer a solvable six-puzzle round and different puzzles on replay", () => {
  for (const theme of ["orbit", "garden"] as const) {
    const opening = Array.from({ length: roundLength }, (_, index) => puzzleFor(theme, 0, index));
    const replay = Array.from({ length: roundLength }, (_, index) => puzzleFor(theme, 1, index));
    assert.notDeepEqual(opening.map(({ clue }) => clue), replay.map(({ clue }) => clue));
    for (const puzzle of [...opening, ...replay]) {
      assert.equal(new Set(puzzle.options).size, 3);
      assert.ok(puzzle.options.includes(puzzle.answer));
      if (theme === "garden") assert.equal(puzzle.clue.replace("_", puzzle.answer), puzzle.solution);
    }
  }
});

test("clock rounds alternate reading and setting with valid, varied times", () => {
  for (let round = 0; round < 12; round++) {
    for (let index = 0; index < roundLength; index++) {
      const question = clockQuestion(round, index);
      assert.equal(question.kind, index % 2 === 0 ? "read" : "set");
      const answer = clockTimeLabel(question.answer);
      assert.match(answer, /^(?:[1-9]|1[0-2]):[0-5][05]$/);
      assert.notEqual(answer, clockTimeLabel(clockQuestion(round + 1, index).answer));
      if (question.kind === "read") {
        assert.equal(question.options.length, 3);
        assert.equal(new Set(question.options.map(clockTimeLabel)).size, 3);
        assert.ok(question.options.map(clockTimeLabel).includes(answer));
      } else {
        assert.notEqual(question.initial.hour, question.answer.hour);
        assert.notEqual(question.initial.minute, question.answer.minute);
      }
    }
  }
});

test("clock hands track minutes and wrap across twelve", () => {
  const time = { hour: 11, minute: 45 };
  assert.equal(clockHandTurns(time, "hour"), 11.75 / 12);
  assert.equal(clockHandValue("hour", clockHandTurns(time, "hour") - 1, time.minute), 11);
  assert.equal(clockHandValue("minute", -1 / 60), 59);
  assert.equal(clockHandValue("minute", 1), 0);
  assert.equal(clockTimeLabel({ hour: 0, minute: 5 }), "12:05");
});

test("each beach round has four distinct English word and picture pairs", () => {
  for (let round = 0; round < 6; round++) {
    const cards = beachCards(round);
    assert.equal(new Set(cards.map(({ id }) => id)).size, beachPairCount * 2);
    assert.equal(new Set(cards.map(({ word }) => word)).size, beachPairCount);
    assert.notDeepEqual(cards.map(({ word }) => word), beachCards(round + 1).map(({ word }) => word));
    for (const card of cards.filter(({ picture }) => picture)) {
      assert.match(card.label, /\p{Script=Cyrillic}/u);
      assert.equal(cards.find(({ pair, picture }) => pair === card.pair && !picture)?.label, card.word);
    }
  }
});

test("rocket puzzles use exact operations with answers from 0 to 100", () => {
  for (let round = 0; round < 8; round++) {
    for (let index = 0; index < roundLength; index++) {
      const puzzle = puzzleFor("orbit", round, index);
      const [a, operator, b] = puzzle.clue.split(" ");
      const left = Number(a);
      const right = Number(b);
      const computed = { "+": left + right, "−": left - right, "×": left * right, ":": left / right };
      assert.equal(Number(puzzle.answer), computed[operator as keyof typeof computed]);
      assert.ok(puzzle.options.every((option) => Number(option) >= 0 && Number(option) <= 100));
    }
  }
});

test("rocket multiplication uses × in both the question and solution", () => {
  const puzzle = puzzleFor("orbit", 0, 2);
  assert.equal(puzzle.clue, "4 × 4 = ?");
  assert.equal(puzzle.solution, "4 × 4 = 16");
});
