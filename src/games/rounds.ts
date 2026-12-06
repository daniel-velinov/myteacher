import type { GameTheme } from "./catalog.ts";

export const roundLength = 6;

export interface Puzzle {
  prompt: string;
  clue: string;
  options: string[];
  answer: string;
  solution: string;
}

const garden = [
  ["_ОДА", "Пием я, когато сме жадни.", "В", "Р", "М"],
  ["_ОТКА", "Домашен любимец, който мяука.", "К", "Л", "Т"],
  ["Г_БА", "Расте в гората и има шапка.", "Ъ", "А", "О"],
  ["СЛ_НЦЕ", "Топли и свети през деня.", "Ъ", "Е", "А"],
  ["_ИБА", "Плува и диша с хриле.", "Р", "Л", "М"],
  ["КН_ГА", "Има страници, които четем.", "И", "Е", "А"],
  ["_ЧЕЛА", "Малко насекомо, което прави мед.", "П", "М", "К"],
  ["_ИМОН", "Жълт и кисел плод.", "Л", "Р", "М"],
  ["ОБ_АК", "Виждаме го в небето. От него може да завали.", "Л", "Р", "Н"],
  ["М_РКОВ", "Оранжев зеленчук, който расте в земята.", "О", "А", "У"],
  ["Д_РВО", "Има ствол, клони и листа.", "Ъ", "А", "О"],
  ["П_СЪК", "От него правим замъци на плажа.", "Я", "А", "Е"],
] as const;

const beach = [
  ["🐟", "риба", "fish"],
  ["🍎", "ябълка", "apple"],
  ["☀️", "слънце", "sun"],
  ["⭐", "звезда", "star"],
  ["🎈", "балон", "balloon"],
  ["🦋", "пеперуда", "butterfly"],
  ["🐰", "заек", "rabbit"],
  ["🍌", "банан", "banana"],
  ["🐢", "костенурка", "turtle"],
  ["⛵", "лодка", "boat"],
  ["🌙", "луна", "moon"],
  ["📘", "книга", "book"],
] as const;

export const beachPairCount = 4;

type BeachCard = { id: string; pair: number; label: string; picture?: string; word: string };

export function beachCards(round: number): BeachCard[] {
  const pairs = Array.from({ length: beachPairCount }, (_, index) => {
    const [picture, label, word] = beach[(round * beachPairCount + index) % beach.length];
    return { picture, label, word };
  });
  const cards = pairs.flatMap<BeachCard>(({ picture, label, word }, pair) => [
    { id: `${pair}-picture`, pair, label, picture, word },
    { id: `${pair}-word`, pair, label: word, word },
  ]);
  // Rotate a layout that starts with each matching shell on a different row.
  const layout = [0, 3, 5, 6, 4, 7, 1, 2];
  return layout.map((_, index) => cards[layout[(index + round) % layout.length]]);
}

function arithmetic(round: number, index: number): Puzzle {
  const offset = (round * 3 + index) % 8;
  const mode = index % 4;
  const a = mode === 2 || mode === 3 ? 2 + offset : 14 + 5 * offset;
  const b = mode === 2 || mode === 3 ? 2 + (offset % 4) : 6 + (offset * 3) % 17;
  const [clue, value]: [string, number] = mode === 0 ? [`${a} + ${b}`, a + b]
    : mode === 1 ? [`${a + b} − ${b}`, a]
      : mode === 2 ? [`${a} × ${b}`, a * b]
        : [`${a * b} : ${b}`, a];
  const answer = String(value);
  return { prompt: "Коя планета има верния отговор?", clue: `${clue} = ?`, options: [answer, String(value + 1), String(value - 2)], answer, solution: `${clue} = ${answer}` };
}

export function puzzleFor(theme: Exclude<GameTheme, "beach">, round: number, index: number): Puzzle {
  let puzzle: Puzzle;
  if (theme === "garden") {
    const [clue, prompt, answer, ...alternatives] = garden[(round * roundLength + index) % garden.length];
    puzzle = { prompt, clue, options: [answer, ...alternatives], answer, solution: clue.replace("_", answer) };
  } else {
    puzzle = arithmetic(round, index);
  }

  const offset = (index * 2 + round + 1) % puzzle.options.length;
  return { ...puzzle, options: [...puzzle.options.slice(offset), ...puzzle.options.slice(0, offset)] };
}
