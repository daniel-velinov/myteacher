import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { englishRoomStarters, startersSets } from "../src/english/starters.ts";
import { cefrColouring, cefrListeningSessionId, cefrListeningSets } from "../src/english/cefr-listening.ts";
import { colouringAudio, colouringCompleted, colouringPalette, colouringScenes, colouringTasks, emptyColouringSession } from "../src/english/cefr-colouring.ts";

test("the native colouring activity has one recording per object and counts checked answers", () => {
  assert.equal(colouringScenes.length, 3);
  assert.equal(colouringTasks.length, 15);
  for (const scene of colouringScenes) {
    assert.equal(new Set(scene.instructions.map(({ object }) => object)).size, 5);
    for (const [index, { colour }] of scene.instructions.entries()) {
      assert.ok(colouringPalette[colour]);
      const wav = readFileSync(new URL(`../public${colouringAudio(scene.id, index)}`, import.meta.url));
      assert.equal(wav.toString("ascii", 8, 12), "WAVE");
      assert.ok(wav.length > 10_000);
    }
  }
  assert.equal(colouringCompleted({ ...emptyColouringSession, index: 4, reaction: "retry" }), 4);
  assert.equal(colouringCompleted({ ...emptyColouringSession, index: 4, reaction: "correct" }), 5);
});

test("the three CEFR listening sets map their recordings and pictures to the spoken answers", () => {
  const expected = [[0, 2, 0, 1, 0], [2, 1, 0, 2, 0], [0, 2, 1, 0, 2]];
  assert.deepEqual(cefrListeningSets.map(({ number }) => number), ["01", "02", "03"]);
  const sessions = new Set<string>();
  for (const [i, set] of cefrListeningSets.entries()) {
    sessions.add(cefrListeningSessionId(set.id));
    assert.deepEqual(set.questions.map(({ answer }) => answer), expected[i]);
    for (const [index, question] of set.questions.entries()) {
      const file = `pre_a1_starters_listening_part3_${set.number}_${index + 1}`;
      assert.equal(question.recording, `https://www.english-room.com/cefr/audio/${file}.mp3`);
      assert.ok(question.options);
      assert.deepEqual(question.options.map(({ picture }) => picture?.src),
        [..."abc"].map((letter) => `https://www.english-room.com/cefr/images/${file}${letter}.png`));
      assert.ok(question.options.every(({ picture }) => picture?.alt));
    }
  }
  assert.equal(sessions.size, 3);
  assert.equal(cefrColouring.source, "https://www.english-room.com/cefr/listen_and_color_pic.html");
});

test("the English practice section contains the three requested Starters sets and their art", () => {
  assert.deepEqual(startersSets.map(({ part, number, questions }) => [part, number, questions.length]), [
    [1, "01", 10], [1, "02", 10], [2, "01", 5],
  ]);
  assert.equal(englishRoomStarters, "https://www.english-room.com/cefr/#starters");
  for (const set of startersSets) {
    for (const [index, question] of set.questions.entries()) {
      assert.ok(question.statement && question.explanation);
      assert.ok(["Yes", "No"].includes(question.answer));
      const picture = set.scene ?? question.picture;
      assert.ok(picture?.alt);
      assert.ok(existsSync(new URL(`../public${picture.src}`, import.meta.url)));
      assert.equal(picture.tile, set.part === 1 ? index : undefined);
    }
  }
});
