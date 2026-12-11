type Scene = { tile: number; caption: string };
export type Story = { title: string; scenes: readonly Scene[]; retelling: string; alternatives: readonly [string, string] };

const stories: readonly Story[] = [
  {
    title: "Семето на Яна",
    scenes: [
      { tile: 0, caption: "Яна слага семе в саксията." },
      { tile: 1, caption: "Яна полива почвата." },
      { tile: 2, caption: "От почвата се показва стръкче." },
    ],
    retelling: "Яна зася семе, поля го и след време от почвата се показа стръкче.",
    alternatives: ["Яна откъсна готово цвете и го сложи в саксията.", "Яна поля поникналото растение, после сложи семето в почвата."],
  },
  {
    title: "Хвърчилото на Ники",
    scenes: [
      { tile: 3, caption: "Ники вижда, че хвърчилото му е скъсано." },
      { tile: 4, caption: "Ники залепва кръпка върху скъсаното място." },
      { tile: 5, caption: "Ники пуска поправеното хвърчило." },
    ],
    retelling: "Ники видя, че хвърчилото е скъсано, залепи го и отново го пусна да лети.",
    alternatives: ["Ники остави скъсаното хвърчило и пусна друго.", "Хвърчилото полетя, а Ники го залепи чак след това."],
  },
  {
    title: "Мокрото коте",
    scenes: [
      { tile: 6, caption: "Мая вижда мокро коте до локвата." },
      { tile: 7, caption: "Мая подсушава котето с кърпа." },
      { tile: 8, caption: "Котето спи в кошничка." },
    ],
    retelling: "Мая намери мокро коте, подсуши го с кърпа, а после котето заспа в кошничката.",
    alternatives: ["Мая намери котето заспало в кошничката и го изнесе под дъжда.", "Мая намери мокро коте и го върна до локвата, след като го подсуши."],
  },
];

export const storyRoundLength = stories.length;

export function storyQuestion(round: number, index: number) {
  const story = stories[(round + index) % stories.length];
  const available = story.scenes.map(({ caption }) => caption);
  const offset = (round + index) % (available.length - 1) + 1;
  const options = [story.retelling, ...story.alternatives];
  const answerOffset = (round * 2 + index + 1) % options.length;
  return {
    ...story,
    cards: [...available.slice(offset), ...available.slice(0, offset)],
    options: [...options.slice(answerOffset), ...options.slice(0, answerOffset)],
  };
}
