export const games = [
  { id: "raketen-skok", title: "Ракетен скок", subject: "Математика", description: "Избери планета, насочи ракетата и излети с верния отговор.", theme: "orbit" },
  { id: "gradina-na-dumite", title: "Градина на думите", subject: "Български език", description: "Посади липсващата буква и полей думата, за да отгледаш цвете.", theme: "garden" },
  { id: "dumi-na-plazha", title: "Думи на плажа", subject: "Английски език", description: "Обърни мидите и събери двойки от английски думи и картинки.", theme: "beach" },
  { id: "znam-li-chasa", title: "Знам ли часа?", subject: "Математика", description: "Разчети циферблата и премести стрелките, за да покажеш точния час.", theme: "clock" },
] as const;

export type Game = (typeof games)[number];
export type GameTheme = Game["theme"];

export function gameUrl(id: string) {
  return `/igri/${id}`;
}
