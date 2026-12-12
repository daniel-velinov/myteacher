export const colouringSessionId = "english:cefr-listen-and-colour";

export const colouringPalette = {
  Red: "#f77d81",
  Orange: "#ffab55",
  Yellow: "#ffe064",
  Green: "#80ce8d",
  Blue: "#79b6f2",
  Purple: "#bd9af1",
  Pink: "#f7a5cd",
} as const;

export type Colour = keyof typeof colouringPalette;

type Instruction = { object: string; colour: Colour };

export const colouringScenes = [
  {
    id: "toy-shelf",
    title: "The toy shelf",
    instructions: [
      { object: "train", colour: "Blue" },
      { object: "teddy bear", colour: "Orange" },
      { object: "drum", colour: "Red" },
      { object: "ball", colour: "Purple" },
      { object: "kite", colour: "Green" },
    ],
  },
  {
    id: "rainy-day",
    title: "A rainy day",
    instructions: [
      { object: "umbrella", colour: "Yellow" },
      { object: "boots", colour: "Green" },
      { object: "coat", colour: "Blue" },
      { object: "bag", colour: "Pink" },
      { object: "hat", colour: "Red" },
    ],
  },
  {
    id: "birthday",
    title: "The birthday party",
    instructions: [
      { object: "cake", colour: "Pink" },
      { object: "balloon", colour: "Purple" },
      { object: "present", colour: "Green" },
      { object: "cup", colour: "Orange" },
      { object: "party hat", colour: "Yellow" },
    ],
  },
] as const satisfies readonly {
  id: string;
  title: string;
  instructions: readonly Instruction[];
}[];

export type ColouringSceneId = (typeof colouringScenes)[number]["id"];

export function colouringAudio(sceneId: ColouringSceneId, instructionIndex: number) {
  return `/english/cefr-colouring/${sceneId}-${instructionIndex + 1}.wav`;
}

export const colouringTasks = colouringScenes.flatMap((scene) =>
  (scene.instructions as readonly Instruction[]).map((instruction, instructionIndex) => ({
    ...instruction,
    scene,
    instructionIndex,
  })),
);

type Paint = { object: string; colour: Colour | null };

type ColouringSession = {
  index: number;
  started: boolean;
  heard: boolean;
  colour: Colour | null;
  paint: Paint | null;
  reaction: "correct" | "retry" | null;
};

export const emptyColouringSession: ColouringSession = {
  index: 0,
  started: false,
  heard: false,
  colour: null,
  paint: null,
  reaction: null,
};

export function colouringCompleted({ index, reaction }: ColouringSession) {
  return index + Number(reaction === "correct");
}
