import { clockRoundLength } from "./clock.ts";
import { geographyChallenges } from "./geography.ts";
import { historyPairs } from "./history.ts";
import { marketRoundLength } from "./market.ts";
import { beachPairCount } from "./rounds.ts";
import { storyRoundLength } from "./story.ts";

export const games = [
  { id: "dumi-na-plazha", title: "Думи на плажа", subject: "Английски език", description: "Обърни мидите и събери двойки от английски думи и картинки.", theme: "beach", total: beachPairCount },
  { id: "znam-li-chasa", title: "Знам ли часа?", subject: "Математика", description: "Разчети циферблата и премести стрелките, за да покажеш точния час.", theme: "clock", total: clockRoundLength },
  { id: "koy-stoi-zad-predmeta", title: "Кой стои зад предмета?", subject: "Любопитно за България", description: "Свържи хора от българската история с книги, кораб, знаме и мост.", theme: "history", total: historyPairs.length * 2 },
  { id: "na-pazara", title: "На пазара", subject: "Математика", description: "Избери монети в евро и евроцентове, за да платиш точната цена.", theme: "market", total: marketRoundLength },
  { id: "podredi-istoriyata", title: "Подреди историята", subject: "Български език", description: "Подреди картинките и открий кое изречение разказва вярно случката.", theme: "story", total: storyRoundLength },
  { id: "opoznay-balgariya", title: "Опознай България", subject: "География", description: "Познай градове и забележителности, свържи снимки с места и сглоби пъзели от България.", theme: "geography", total: geographyChallenges.length },
] as const;

export type Game = (typeof games)[number];
export type GameTheme = Game["theme"];

export function gameUrl(id: string) {
  return `/igri/${id}`;
}
