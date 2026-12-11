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
