import { examQuestions } from "./midterm-questions.ts";
import { additionalExamQuestions, additionalExamSource } from "./midterm-additional-questions.ts";

export const midtermUrl = "/english/midterm";
const examSource = "https://online.flipbuilder.com/sdtta/lwxv/";
export const midtermSources = [
  { href: examSource, label: "Original exam and recordings · Cambridge English Starters 2" },
  { href: additionalExamSource, label: "Original exam and recordings · Cambridge English Starters 1" },
] as const;
export const midtermPartAnchor = (test: number, part: string) => `midterm-test-${test}-${part}`;

// Cue points in seconds, just before each question number on the first pass.
const listeningQuestionStarts = [
  [
    [110, 141.2, 171.7, 202.3, 234.3],
    [56.8, 86.9, 118.1, 149.1, 179.6],
    [49.8, 78.3, 110.1, 136.2, 165.5],
    [46, 77.2, 108, 140.7, 177.4],
  ],
  [
    [84.2, 102.9, 123.7, 146.4, 166],
    [63.5, 92.7, 123.6, 162.8, 202.3],
    [42.1, 72.4, 100.1, 129, 155.9],
    [42.4, 73.1, 105, 136.5, 167],
  ],
  [
    [89.5, 110.9, 133.2, 155.2, 176.9],
    [46.2, 75.2, 98.4, 128.4, 150.1],
    [43, 69.9, 95.3, 125, 151.3],
    [40.9, 71.4, 103, 131.9, 161.2],
  ],
  [
    [104.1, 126.2, 147.6, 168.7, 189],
    [58.1, 91.7, 116.4, 148.2, 180.5],
    [48.4, 82.4, 113.4, 152.9, 183.7],
    [55, 88.6, 124.5, 155.5, 187.4],
  ],
  [
    [96.3, 121.2, 143.9, 172.6, 192.2],
    [56.7, 81, 111.7, 134.5, 163.2],
    [46.3, 76.2, 103.8, 130.5, 161.5],
    [43.4, 78.6, 118, 155, 189.4],
  ],
  [
    [85.6, 105.2, 123.3, 141.1, 159.8],
    [62, 93.4, 122.8, 156, 185.2],
    [46.1, 71.5, 97.6, 127.5, 157.9],
    [45.8, 80.7, 118.2, 152, 183.5],
  ],
] as const;

const sceneNames = [
  ["Pat", "Mark", "Jill", "Lucy", "Hugo", "Alice", "Kim"],
  ["Ben", "Grace", "Mark", "Kim", "Alice", "Hugo", "Nick"],
  ["Pat", "Sam", "Anna", "Dan", "Lucy", "Nick", "Tom"],
  ["Mark", "Eva", "Dan", "Alice", "Grace", "Nick", "Alex"],
  ["Mark", "Jill", "Pat", "Alice", "Tom", "Grace", "Hugo"],
  ["Matt", "Tom", "Hugo", "Lucy", "Sue", "Jill", "Alex"],
] as const;

const listeningColours = ["Black", "Blue", "Brown", "Green", "Grey", "Orange", "Pink", "Purple", "Red", "White", "Yellow"];

export type MidtermPicture = { src: string; alt: string };
export type MidtermOption = { label: string; picture?: MidtermPicture; example?: boolean };
export type ExamQuestion = {
  prompt: string;
  recording?: string;
  picture?: MidtermPicture;
  explanation?: string;
} & (
  | { options: MidtermOption[]; answer: number; spelling?: never }
  | { spelling: { letters: string[]; word: string }; options?: never; answer?: never }
);
type Skill = "Listening" | "Reading and Writing";
export type MidtermPart = {
  id: string;
  skill: Skill;
  number: number;
  title: string;
  instructions: string;
  audio?: { src: string; questionStarts: readonly number[] };
  listeningBank?: MidtermOption[];
  colouredPictures?: MidtermPicture[];
  passage?: { title: string; text: string; previousChoices: string[][] };
  questions: ExamQuestion[];
};

export type MidtermSession = {
  index: number;
  selected: number | null;
  selectedWord?: string;
  typedAnswer?: string;
  letterPlacements?: Record<string, string>;
  reaction: "correct" | "retry" | null;
  attempts: number;
};

export const emptyMidtermSession: MidtermSession = { index: 0, selected: null, selectedWord: undefined, typedAnswer: "", letterPlacements: {}, reaction: null, attempts: 0 };
export const midtermSessionId = (test: number, part: string) => `english:midterm-${test}-${part}` as const;

export const midtermTests = [...examQuestions, ...additionalExamQuestions].map((exam, testIndex) => {
  const number = testIndex + 1;
  const assets = `/english/midterm/test-${number}`;
  function picture(name: string, alt: string): MidtermPicture {
    return { src: `${assets}/${name}.webp`, alt };
  }

  function multipleChoice(prompt: string, words: readonly [string, string, string], index: number, artwork?: MidtermPicture) {
    const answer = (index + testIndex) % words.length;
    const options = words.map((_, n) => ({ label: words[(n - answer + words.length) % words.length] }));
    return { prompt, options, answer, picture: artwork };
  }

  function statement(prompt: string, yes: boolean, explanation: string, artwork: MidtermPicture): ExamQuestion {
    return { prompt, options: [{ label: "Yes" }, { label: "No" }], answer: yes ? 0 : 1, picture: artwork, explanation };
  }

  function listening(number: 1 | 2 | 3 | 4, title: string, instructions: string, questions: ExamQuestion[], bank?: readonly string[]): MidtermPart {
    const id = `l${number}`;
    const audio = { src: `${assets}/${id}.mp3`, questionStarts: listeningQuestionStarts[testIndex][number - 1] };
    return { id, skill: "Listening", number, title, instructions, audio, questions, listeningBank: bank?.map((label) => ({ label })) };
  }

  const colouringScene = exam.scenes?.colours ?? ["A kitchen with cakes in different places.", "A beach scene with boats in different places.", "A bedroom with bears in different places."][testIndex];
  const colouringPart = listening(4, "Choose the colour", "Listen for the colour of the object described in the question.",
    exam.colours.map(([prompt, ...words], i) => multipleChoice(prompt, words, i, picture("l4", colouringScene))), listeningColours);
  colouringPart.colouredPictures = exam.colours.map((_, i) =>
    picture(`l4-coloured-${i + 1}`, `${colouringScene} ${i + 1} of ${exam.colours.length} answers coloured.`));

  function reading(number: number, title: string, instructions: string, questions: ExamQuestion[], passage?: MidtermPart["passage"]): MidtermPart {
    return { id: `r${number}`, skill: "Reading and Writing", number, title, instructions, questions, passage };
  }

  const { title: passageTitle, text: passageText, bank, words } = exam.passage;
  const wordBank = bank.map((label, i) => ({ label, picture: picture(`r4-word-${i + 1}`, ""), example: i === 0 }));
  const gapQuestions = words.map(([answer], i) => ({
    prompt: `Which word goes in gap ${i + 1}?`,
    options: wordBank,
    answer: bank.indexOf(answer),
    picture: picture("r4", passageTitle),
  }));
  const previousChoices = words.map((choices, i) => multipleChoice("", choices, i).options.map(({ label }) => label));

  const namesAndNumbers = [...new Set(exam.listeningWords.flatMap(([, ...answers]) => answers))]
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const parts = [
    listening(1, "Match the names", "Listen for the name of the person described in the question.", exam.people.map(([prompt, ...words], i) =>
      multipleChoice(prompt, words, i, picture("l1", exam.scenes?.people ?? ["Children playing in a park.", "Children doing different activities in a classroom.", "People shopping at an outdoor market."][testIndex]))), sceneNames[testIndex]),
    listening(2, "Names and numbers", "Listen for the correct name or number.", exam.listeningWords.map(([prompt, ...words], i) =>
      multipleChoice(prompt, words, i, picture("l2", exam.scenes?.listeningWords ?? ["A boy with a robot and a cat.", "Two girls walking beside a woman pushing a buggy.", "A boy looking at pictures of monsters."][testIndex]))), namesAndNumbers),
    listening(3, "Choose the picture", "Listen and find the picture that answers the question.", exam.listeningPictures.map(([prompt, answer, labels], i) => ({
      prompt, answer, options: labels.map((label, n) => ({ label: ["A", "B", "C"][n], picture: picture(`l3-${i + 1}-${n + 1}`, label) })),
    }))),
    colouringPart,
    reading(1, "Pictures and words", "Look at the picture and choose Yes or No.", exam.pictureStatements.map(([prompt, yes, description], i) =>
      statement(prompt, yes, description, picture(`r1-${i + 1}`, description)))),
    reading(2, "Read the picture", "Look at the scene and choose Yes or No.", exam.sceneStatements.map(([prompt, yes, description]) =>
      statement(prompt, yes, description, picture("r2", exam.scenes?.reading ?? [
        "A man takes a photo by the dining table. A doll is under it. A woman carries drinks through the open door. There is a painting of a white bear.",
        "In a green classroom, a teacher stands by the board. A cupboard is under the clock. A girl has a red pencil. There is one poster. Two boys sit at desks.",
        "At a zoo, one elephant is in the water. A snake is curled up under a tree. Two people wear shorts. There are two ducks and a crocodile with an open mouth.",
      ][testIndex])))),
    reading(3, "Spell the word", "Look at the picture and put the letters in the correct order.", exam.spelling.map(([letters, word], i) => ({
      prompt: "Spell the word",
      picture: picture(`r3-${i + 1}`, `Picture of ${word}.`),
      spelling: { letters: letters.split(" · "), word },
    }))),
    reading(4, "Fill in the gaps", "Read the passage and choose a word from the picture bank.", gapQuestions,
      { title: passageTitle, text: passageText, previousChoices }),
    reading(5, "Read the story", "Look at the pictures and choose an answer for each question.", exam.story.map(([prompt, ...words], i) =>
      multipleChoice(prompt, words, i, picture(`r5-${i === 0 ? 1 : i < 3 ? 2 : 3}`, (exam.scenes?.story ?? [
        [
          "An angry man is in the red car between a green car and a yellow car. The cars are stopped beside a park.",
          "A girl rides a red bike. A boy holds a school bag and a man holds a yellow bike by a red car.",
          "A girl on a red bike and a boy on a yellow bike ride through a park.",
        ],
        [
          "Two parents are sitting at the beach and two children are building a sandcastle.",
          "A dog jumps over the sandcastle. Mum points at the dog.",
          "Dad gives the children ice creams. The dog swims in the sea.",
        ],
        [
          "A family prepares a birthday cake and drinks in the kitchen. Purple flowers are on the table.",
          "The girl carries a birthday cake and the boy sings as he carries a tray of drinks.",
          "Dad smiles at Mum, who is holding a red handbag.",
        ],
      ][testIndex])[i === 0 ? 0 : i < 3 ? 1 : 2])))),
  ];

  const source = midtermSources[testIndex < examQuestions.length ? 0 : 1];
  const speakingScene = exam.scenes?.speaking ?? ["A classroom", "A street", "A beach"][testIndex];
  return { number, parts, source, speakingScene };
});
