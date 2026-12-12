import type { ExamQuestion } from "./midterm.ts";

const sourceBase = "https://www.english-room.com/cefr/";

export const cefrListeningBack = "/english#cefr-listening";
export const cefrListeningUrl = "/english/listening";
export const cefrColouring = {
  id: "listen-and-colour",
  title: "Listen and colour",
  source: `${sourceBase}listen_and_color_pic.html`,
};

type ListeningItem = readonly [
  prompt: string,
  correct: number,
  pictures: readonly [a: string, b: string, c: string],
];

const questionsBySet: readonly (readonly ListeningItem[])[] = [
  [
    ["Which picture shows Jill?", 0, ["Girl walking a dog", "Boy walking a rabbit", "Boy walking a dog"]],
    ["Which flowers does Anna like best?", 2, ["Red flowers in a pot", "Pink and orange tulips", "Sunflowers in a pot"]],
    ["Which zoo did Ben visit?", 0, ["Zoo entrance with a lion", "Giraffe by a pond with other animals", "Animals on swings"]],
    ["What does Lucy want to eat?", 1, ["Fried chicken", "Burger, fries and a drink", "Burger and fries"]],
    ["Which car belongs to Alice’s mum?", 0, ["Green car", "Blue car with white stripes", "Green bus"]],
  ],
  [
    ["What would the boy like?", 2, ["Black hat", "Red boots", "Red sports shoes"]],
    ["What food does Grandma like best?", 1, ["Chocolate cake", "Basket of mangoes", "Strawberry ice cream"]],
    ["Which picture shows Anna?", 0, ["Red-haired girl with glasses", "Black-haired girl with glasses", "Red-haired girl without glasses"]],
    ["Which living room do they choose?", 2, ["Room with a pink chair and a TV", "Room with a yellow sofa", "Room with a green chair, lamp and flowers"]],
    ["Where is Tom going today?", 0, ["Pet shop", "Fruit shop", "Playground"]],
  ],
  [
    ["What has Tom got in his bag?", 0, ["Books", "Clothes", "Toys"]],
    ["Which one has Sue got?", 2, ["Boat", "Bicycle", "Car"]],
    ["What will Ms Smith’s pupils do this afternoon?", 1, ["Work on computers", "Sing together", "Study with their teacher"]],
    ["Which sport does Mark like best?", 0, ["Football", "Basketball", "Tennis"]],
    ["Where can Lucy find her cat?", 2, ["Bedroom", "Garden", "Kitchen"]],
  ],
];

export const cefrListeningSets = questionsBySet.map((items, i) => {
  const number = String(i + 1).padStart(2, "0");
  const asset = `pre_a1_starters_listening_part3_${number}`;
  const questions: ExamQuestion[] = items.map(([prompt, answer, pictures], index) => {
    const file = `${asset}_${index + 1}`;
    return {
      prompt,
      answer,
      recording: `${sourceBase}audio/${file}.mp3`,
      options: pictures.map((alt, n) => ({
        label: ["A", "B", "C"][n],
        picture: { src: `${sourceBase}images/${file}${"abc"[n]}.png`, alt },
      })),
    };
  });

  return { id: `part-3-set-${number}`, number, questions, source: `${sourceBase}${asset}.htm` };
});

export const cefrListeningSessionId = (id: string) => `english:cefr-listening-${id}` as const;
