import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { games } from "../src/games/catalog.ts";
import { geographyChallenges } from "../src/games/geography.ts";
import { clockAnswerMatches, clockHandTurns, clockHandValue, clockQuestion, clockRoundLength, clockTimeLabel } from "../src/games/clock.ts";
import { historyPairs, historyReviewOptions, historyRound } from "../src/games/history.ts";
import { marketCoins, marketQuestion, marketRoundLength, moneyLabel, paymentTotal, type MarketPayment } from "../src/games/market.ts";
import { beachCards, beachPairCount } from "../src/games/rounds.ts";
import { storyQuestion, storyRoundLength } from "../src/games/story.ts";

test("the arcade lists only active games with their full progress totals", () => {
  assert.deepEqual(Object.fromEntries(games.map(({ id, total }) => [id, total])), {
    "dumi-na-plazha": beachPairCount,
    "znam-li-chasa": clockRoundLength,
    "koy-stoi-zad-predmeta": 2 * historyPairs.length,
    "na-pazara": marketRoundLength,
    "podredi-istoriyata": storyRoundLength,
    "opoznay-balgariya": geographyChallenges.length,
  });
});

test("each clock round alternates 20 unique tasks and progresses to individual minutes", () => {
  assert.equal(clockRoundLength, 20);
  for (let round = 0; round < 48; round++) {
    const times = new Set<string>();
    const hours = new Set<number>();
    for (let index = 0; index < clockRoundLength; index++) {
      const question = clockQuestion(round, index);
      assert.equal(question.kind, index % 2 === 0 ? "read" : "set");
      const answer = clockTimeLabel(question.answer);
      assert.match(answer, /^(?:[1-9]|1[0-2]):[0-5]\d$/);
      assert.notEqual(answer, clockTimeLabel(clockQuestion(round + 1, index).answer));
      assert.equal(question.answer.minute % 5 === 0, index < 12);
      times.add(answer);
      hours.add(question.answer.hour);
      if (question.kind === "read") {
        assert.equal(question.options.length, 3);
        assert.equal(new Set(question.options.map(clockTimeLabel)).size, 3);
        assert.ok(question.options.map(clockTimeLabel).includes(answer));
      } else {
        assert.notEqual(question.initial.hour, question.answer.hour);
        assert.notEqual(question.initial.minute, question.answer.minute);
      }
    }
    assert.equal(times.size, clockRoundLength);
    assert.equal(hours.size, 12);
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

test("the history game includes Paisiy and has distinct, sourced pairs and review choices", () => {
  assert.equal(historyPairs.length, 8);
  const paisiy = historyPairs.find(({ id }) => id === "paisiy");
  assert.equal(paisiy?.person, "Паисий Хилендарски");
  assert.equal(paisiy.object, "„История славянобългарска“");
  const pairIds = new Set(historyPairs.map(({ id }) => id));
  assert.equal(pairIds.size, historyPairs.length);
  for (const pair of historyPairs) {
    assert.ok(pair.fact && pair.source.url.startsWith("https://"));
    for (const image of [pair.portrait, pair.artifact]) {
      assert.ok(existsSync(new URL(`../public/history/${image.asset}.webp`, import.meta.url)), image.asset);
    }
  }
  for (let round = 0; round < 8; round++) {
    const layout = historyRound(round);
    assert.deepEqual(layout.boards.map(({ people }) => people.length), [4, 4]);
    for (const { people, objects } of layout.boards) {
      assert.deepEqual(new Set(objects.map(({ id }) => id)), new Set(people.map(({ id }) => id)));
      assert.notDeepEqual(people, objects);
    }
    const playedPairs = layout.boards.flatMap(({ people }) => people);
    assert.equal(playedPairs.length, pairIds.size);
    assert.deepEqual(new Set(playedPairs.map(({ id }) => id)), pairIds);
    assert.equal(layout.review.length, pairIds.size);
    assert.deepEqual(new Set(layout.review.map(({ id }) => id)), pairIds);
    assert.notDeepEqual(layout, historyRound(round + 1));
    for (const [index, pair] of layout.review.entries()) {
      const options = historyReviewOptions(pair, round + index);
      assert.equal(new Set(options.map(({ id }) => id)).size, 3);
      assert.ok(options.includes(pair));
    }
  }
});

test("setting the clock accepts one minute on either side, including across twelve", () => {
  const five = { hour: 5, minute: 0 };
  assert.ok(clockAnswerMatches({ hour: 4, minute: 59 }, five, 1));
  assert.ok(clockAnswerMatches({ hour: 5, minute: 1 }, five, 1));
  assert.ok(!clockAnswerMatches({ hour: 4, minute: 58 }, five, 1));
  assert.ok(!clockAnswerMatches({ hour: 5, minute: 2 }, five, 1));
  assert.ok(!clockAnswerMatches({ hour: 5, minute: 59 }, five, 1));
  assert.ok(clockAnswerMatches({ hour: 11, minute: 59 }, { hour: 0, minute: 0 }, 1));
  assert.ok(clockAnswerMatches({ hour: 0, minute: 0 }, { hour: 11, minute: 59 }, 1));
  assert.ok(!clockAnswerMatches({ hour: 4, minute: 59 }, five));
  assert.ok(clockAnswerMatches(five, five));
});

test("market prices use whole euros, cents and mixed sums that can all be paid with coins", () => {
  assert.ok(existsSync(new URL("../public/market/market-products.webp", import.meta.url)));
  for (const coin of marketCoins) {
    assert.ok(existsSync(new URL(`../public/market/coins/${coin}.webp`, import.meta.url)), `Missing image for ${coin} cents`);
  }
  const products = new Set<number>();
  for (let round = 0; round < 12; round++) {
    for (let index = 0; index < marketRoundLength; index++) {
      const { price, tile, name } = marketQuestion(round, index);
      assert.ok(name && tile >= 0 && tile < 9);
      products.add(tile);
      assert.ok(Number.isInteger(price) && price > 0);
      assert.notEqual(price, marketQuestion(round + 1, index).price);
      if (index < 2) assert.equal(price % 100, 0);
      else if (index < 4) assert.ok(price < 100);
      else assert.ok(price > 100 && price % 100 > 0);

      const payment: MarketPayment = {};
      let remaining = price;
      for (const coin of [...marketCoins].reverse()) {
        payment[coin] = Math.floor(remaining / coin);
        remaining %= coin;
      }
      assert.equal(paymentTotal(payment), price);
    }
  }
  assert.equal(products.size, 9);
  assert.equal(paymentTotal({ 100: 1, 50: 1 }), paymentTotal({ 50: 3 }));
  assert.equal(moneyLabel(1), "1 евроцент");
  assert.equal(moneyLabel(205), "2 евро и 5 евроцента");
});

test("each story offers shuffled scenes and one faithful retelling", () => {
  assert.ok(existsSync(new URL("../public/stories/story-scenes.webp", import.meta.url)));
  for (let round = 0; round < 6; round++) {
    const titles = new Set<string>();
    const tiles = new Set<number>();
    for (let index = 0; index < storyRoundLength; index++) {
      const story = storyQuestion(round, index);
      const captions = story.scenes.map(({ caption }) => caption);
      titles.add(story.title);
      story.scenes.forEach(({ tile }) => tiles.add(tile));
      assert.equal(captions.length, 3);
      assert.deepEqual(new Set(story.cards), new Set(captions));
      assert.notDeepEqual(story.cards, captions);
      assert.equal(new Set(story.options).size, 3);
      assert.ok(story.options.includes(story.retelling));
    }
    assert.equal(titles.size, storyRoundLength);
    assert.equal(tiles.size, storyRoundLength * 3);
  }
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
