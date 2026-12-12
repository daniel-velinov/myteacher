export type EnglishAnswer = "Yes" | "No";
export type EnglishPicture =
  | { src: string; alt: string; tile?: never }
  | { src: string; alt: string; tile: number; aspect: number };
export type EnglishQuestion = { statement: string; answer: EnglishAnswer; explanation: string; picture?: EnglishPicture };

export type EnglishSet = {
  id: string;
  part: 1 | 2;
  number: string;
  title: string;
  description: string;
  scene?: EnglishPicture;
  questions: readonly EnglishQuestion[];
};

type PictureItem = [statement: string, answer: EnglishAnswer, explanation: string, alt: string];

function picturedQuestions(sheet: string, aspect: number, items: readonly PictureItem[]): EnglishQuestion[] {
  return items.map(([statement, answer, explanation, alt], tile) => ({
    statement, answer, explanation, picture: { src: `/english/${sheet}.webp`, alt, tile, aspect },
  }));
}

export const englishUrl = "/english";
export const cefrPracticeUrl = `${englishUrl}#cefr-practice`;
export const englishRoomStarters = "https://www.english-room.com/cefr/#starters";

export const startersSets: readonly EnglishSet[] = [
  {
    id: "part-1-set-01",
    part: 1,
    number: "01",
    title: "Match the picture",
    description: "Read a sentence and decide if it matches the picture.",
    questions: picturedQuestions("part-1-set-01", 3 / 4, [
      ["This is a man.", "No", "This is a woman.", "A woman in a green dress."],
      ["This is a nose.", "Yes", "This is a nose.", "A close-up of a nose."],
      ["This is a lime.", "No", "This is a kiwi.", "A brown fruit with green flesh and small black seeds."],
      ["This is a body.", "No", "This is a head.", "A human head and neck."],
      ["This is a bag.", "No", "These are clothes.", "Clothes hanging on a rack."],
      ["This is a wall.", "Yes", "This is a brick wall.", "A low brick wall."],
      ["This is an apple.", "Yes", "This is a red apple.", "A red apple with a green leaf."],
      ["These are animals.", "Yes", "An elephant, a giraffe and a zebra are animals.", "An elephant, a giraffe and a zebra."],
      ["This is a baby.", "No", "This is a boy with a toy plane.", "A school-age boy with a toy plane."],
      ["This is a desk.", "No", "This is a chair.", "A wooden chair."],
    ]),
  },
  {
    id: "part-1-set-02",
    part: 1,
    number: "02",
    title: "Match the picture",
    description: "Read about familiar objects, people and actions.",
    questions: picturedQuestions("part-1-set-02", 1, [
      ["This is a hat.", "Yes", "This is a sun hat.", "A straw hat with a ribbon."],
      ["This is an apple.", "No", "This is a pear.", "A green pear and a cut half."],
      ["This is where you start.", "No", "The arrow points to the finish flag.", "A path from a location pin to a finish flag. A red arrow points to the flag."],
      ["This is a cat.", "No", "This is a dog.", "A brown dog."],
      ["This is a stomach.", "No", "This is a face.", "A boy’s face."],
      ["They are classmates.", "Yes", "They are classmates in a classroom.", "Two pupils in matching school clothes standing by a school desk."],
      ["This is a mirror.", "No", "This is a window.", "An open window with trees and sky outside."],
      ["She is drinking.", "Yes", "She is drinking from a glass.", "A girl drinking from a glass."],
      ["This is a picture.", "Yes", "This is a picture of a family.", "A picture of a family in a frame."],
      ["This is a mat.", "Yes", "The arrow points to the mat by the door.", "A red arrow points to the mat in front of a door."],
    ]),
  },
  {
    id: "part-2-set-01",
    part: 2,
    number: "01",
    title: "Look at the photo",
    description: "Look closely at one photo and answer five sentences.",
    scene: { src: "/english/classroom.webp", alt: "A schoolboy in a blue shirt and round glasses is writing on a sheet of paper." },
    questions: [
      { statement: "He is a boy.", answer: "Yes", explanation: "He is a schoolboy." },
      { statement: "He is old.", answer: "No", explanation: "He is young." },
      { statement: "He is wearing glasses.", answer: "Yes", explanation: "He is wearing round glasses." },
      { statement: "He is wearing a red shirt.", answer: "No", explanation: "His shirt is blue." },
      { statement: "He is reading a book.", answer: "No", explanation: "He is writing on a sheet of paper." },
    ],
  },
];
