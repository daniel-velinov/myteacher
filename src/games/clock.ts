export type ClockTime = { hour: number; minute: number };
export type ClockHand = keyof ClockTime;

export const clockRoundLength = 20;

const quarterHours = [30, 15, 45];
const fiveMinuteMarks = [5, 10, 20, 25, 35, 40, 50, 55];
const individualMinutes = Array.from({ length: 60 }, (_, minute) => minute).filter((minute) => minute % 5 !== 0);

export function clockTimeLabel({ hour, minute }: ClockTime) {
  return `${hour || 12}:${String(minute).padStart(2, "0")}`;
}

export function clockAnswerMatches(response: ClockTime, answer: ClockTime, tolerance = 0) {
  const minutesPerCycle = 12 * 60;
  const difference = Math.abs((response.hour - answer.hour) * 60 + response.minute - answer.minute);
  return Math.min(difference, minutesPerCycle - difference) <= tolerance;
}

export function clockHandTurns({ hour, minute }: ClockTime, hand: ClockHand) {
  return hand === "hour" ? (hour + minute / 60) / 12 : minute / 60;
}

export function clockHandValue(hand: ClockHand, turns: number, minuteOffset = 0) {
  const steps = hand === "hour" ? 12 : 60;
  const position = Math.round(turns * steps - (hand === "hour" ? minuteOffset / 60 : 0));
  return ((position % steps) + steps) % steps;
}

export function clockQuestion(round: number, index: number) {
  const hour = (3 + round * 5 + index * 2 + Math.floor(index / 6)) % 12;
  const openingMinutes = [0, 0, quarterHours[round % 3], quarterHours[(round + 1) % 3],
    fiveMinuteMarks[(round + 3) % fiveMinuteMarks.length], fiveMinuteMarks[round % fiveMinuteMarks.length]];
  const minute = index < openingMinutes.length ? openingMinutes[index]
    : index < 12 ? ((round * 3 + index) % 12) * 5
      : individualMinutes[(round * 11 + (index - 12) * 7) % individualMinutes.length];
  const answer = { hour, minute };
  const initial = { hour: (hour + 4) % 12, minute: (minute + 10) % 60 };

  if (index % 2 === 1) return { kind: "set", answer, initial } as const;

  const options = [answer, { hour: (hour + 1) % 12, minute }, { hour, minute: (minute + 15) % 60 }];
  const offset = (index + round + 1) % options.length;
  return { kind: "read", answer, options: [...options.slice(offset), ...options.slice(0, offset)] } as const;
}
