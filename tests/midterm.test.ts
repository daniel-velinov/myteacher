import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import test from "node:test";
import { midtermSessionId, midtermTests } from "../src/english/midterm.ts";

test("the angry driver in Test 1 is in the red car", () => {
  const question = midtermTests[0].parts.find(({ id }) => id === "r5")?.questions[0];
  assert.ok(question?.options);
  assert.equal(question.options[question.answer].label, "The man in the red car");
  assert.match(question.picture?.alt ?? "", /angry man is in the red car/);
});

function asset(path: string) {
  return new URL(`../public${path}`, import.meta.url);
}

test("all six exam tests have nine complete parts and local media", () => {
  assert.deepEqual(midtermTests.map(({ number }) => number), [1, 2, 3, 4, 5, 6]);
  const sessions = new Set<string>();
  const recordings = new Set<string>();
  for (const { number, parts } of midtermTests) {
    assert.deepEqual(parts.map(({ id }) => id), ["l1", "l2", "l3", "l4", "r1", "r2", "r3", "r4", "r5"]);
    for (const part of parts) {
      sessions.add(midtermSessionId(number, part.id));
      assert.equal(part.questions.length, 5);
      if (part.id === "l4") {
        assert.equal(part.colouredPictures?.length, part.questions.length);
        for (const [index, picture] of part.colouredPictures!.entries()) {
          assert.equal(picture.src, `/english/midterm/test-${number}/l4-coloured-${index + 1}.webp`);
          assert.ok(existsSync(asset(picture.src)), picture.src);
        }
      }
      if (part.skill === "Listening") {
        assert.ok(part.audio && statSync(asset(part.audio.src)).size > 100_000);
        assert.equal(part.audio.questionStarts.length, part.questions.length);
        for (const [index, time] of part.audio.questionStarts.entries()) {
          assert.ok(Number.isFinite(time) && time > (part.audio.questionStarts[index - 1] ?? 0));
        }
        recordings.add(part.audio.src);
      }
      for (const { prompt, options, answer, picture, spelling } of part.questions) {
        assert.ok(prompt);
        assert.equal(Boolean(spelling), part.id === "r3");
        if (spelling) {
          assert.ok(picture);
          assert.equal(spelling.letters.every((letter) => /^[a-z]$/.test(letter)), true);
          assert.deepEqual([...spelling.letters].sort(), [...spelling.word].sort());
        } else {
          assert.ok(options[answer]);
          assert.equal(options.length, part.id === "r4" ? 8 : ["r1", "r2"].includes(part.id) ? 2 : 3);
          assert.equal(new Set(options.map(({ label }) => label)).size, options.length);
          if (part.id === "r4") {
            assert.deepEqual(options.filter((option) => option.example).map(({ label }) => label), [["farm"], ["house"], ["bus"], ["legs"], ["house"], ["sea"]][number - 1]);
            assert.equal(options[answer].example, false);
            assert.equal(new Set(options.map((option) => option.picture?.src)).size, 8);
            assert.deepEqual(options.map((option) => option.picture?.src),
              Array.from({ length: 8 }, (_, i) => `/english/midterm/test-${number}/r4-word-${i + 1}.webp`));
          }
        }
        for (const artwork of [picture, ...(options ?? []).map((option) => option.picture)]) {
          if (artwork) assert.ok(existsSync(asset(artwork.src)), artwork.src);
        }
      }
    }
    for (const picture of ["speaking-scene", "speaking-cards"]) {
      assert.ok(existsSync(asset(`/english/midterm/test-${number}/${picture}.webp`)));
    }
  }
  assert.equal(sessions.size, 54);
  assert.equal(recordings.size, 24);
});

test("listening answer keys match the source across all 24 recordings", () => {
  const keys = midtermTests.map(({ parts }) => parts.filter(({ audio }) => audio).map(({ questions }) =>
    questions.map(({ options, answer }) => options?.[answer ?? -1]?.label),
  ));
  assert.deepEqual(keys, [
    [
      ["Pat", "Mark", "Hugo", "Jill", "Lucy"], ["Sue", "20", "Tom", "7", "Happy"], ["C", "A", "B", "C", "B"],
      ["Blue", "Purple", "Red", "Green", "Orange"],
    ],
    [
      ["Grace", "Ben", "Nick", "Alice", "Mark"], ["Lucy", "9", "Home School", "Fish Street", "11"], ["B", "A", "B", "C", "C"],
      ["Brown", "Yellow", "Orange", "Green", "Blue"],
    ],
    [
      ["Pat", "Sam", "Anna", "Lucy", "Tom"], ["19", "14", "Grace", "12", "Bill"], ["C", "A", "C", "B", "C"],
      ["Blue", "Red", "Yellow", "Green", "Brown"],
    ],
    [
      ["Grace", "Dan", "Alex", "Eva", "Alice"], ["Ben", "12", "5", "18", "Mrs Hall"], ["B", "C", "B", "B", "A"],
      ["Pink", "Yellow", "Orange", "Green", "Blue"],
    ],
    [
      ["Grace", "Hugo", "Alice", "Mark", "Jill"], ["12", "Robot School", "6", "Lucy", "3"], ["A", "C", "B", "B", "A"],
      ["Blue", "Yellow", "Green", "Purple", "Red"],
    ],
    [
      ["Sue", "Alex", "Lucy", "Matt", "Jill"], ["Ugly", "15", "Mrs Rice", "20", "Park School"], ["C", "A", "A", "B", "C"],
      ["Yellow", "Pink", "Red", "Brown", "Green"],
    ],
  ]);
});

test("Tests 4–6 link to their edition and use its illustrated reading answers", () => {
  const keys = midtermTests.slice(3).map(({ source, parts }) => {
    assert.equal(source.href, "https://online.flipbuilder.com/sdtta/jlmw/");
    return parts.filter(({ id }) => id === "r4" || id === "r5").map(({ questions }) =>
      questions.map(({ options, answer }) => options?.[answer ?? -1]?.label));
  });
  assert.deepEqual(keys, [
    [["kitchen", "dinner", "book", "tablet", "rug"], ["The boy", "Four", "A monkey", "The girl", "Pointing"]],
    [["kitchen", "television", "sofa", "piano", "pictures"], ["On the flowers", "The head", "Flying", "In the tree", "A kite"]],
    [["hats", "books", "sand", "football", "fish"], ["A telephone", "On the table", "The boy", "On the cake", "Dad"]],
  ]);
});

test("listening answer banks include all scene names, name and number choices, and colours", () => {
  const nameBanks = [
    ["Pat", "Mark", "Jill", "Lucy", "Hugo", "Alice", "Kim"],
    ["Ben", "Grace", "Mark", "Kim", "Alice", "Hugo", "Nick"],
    ["Pat", "Sam", "Anna", "Dan", "Lucy", "Nick", "Tom"],
    ["Mark", "Eva", "Dan", "Alice", "Grace", "Nick", "Alex"],
    ["Mark", "Jill", "Pat", "Alice", "Tom", "Grace", "Hugo"],
    ["Matt", "Tom", "Hugo", "Lucy", "Sue", "Jill", "Alex"],
  ];
  for (const { number, parts } of midtermTests) {
    for (const part of parts.filter(({ id }) => ["l1", "l2", "l4"].includes(id))) {
      const bank = part.listeningBank?.map(({ label }) => label) ?? [];
      assert.ok(bank.length > 3);
      assert.equal(new Set(bank).size, bank.length);
      for (const question of part.questions) {
        assert.ok(question.options && bank.includes(question.options[question.answer].label));
      }
      if (part.id === "l1") assert.deepEqual(bank, nameBanks[number - 1]);
      if (part.id === "l2") assert.deepEqual(new Set(bank), new Set(part.questions.flatMap(({ options }) => options?.map(({ label }) => label) ?? [])));
      if (part.id === "l4") assert.equal(bank.length, 11);
    }
    assert.equal(parts.find(({ id }) => id === "l3")?.listeningBank, undefined);
  }
});
