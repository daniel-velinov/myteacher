export type ClockTime = { hour: number; minute: number };
export type ClockHand = keyof ClockTime;

const quarterHours = [30, 15, 45];
const fiveMinuteMarks = [5, 10, 20, 25, 35, 40, 50, 55];

export function clockTimeLabel({ hour, minute }: ClockTime) {
  return `${hour || 12}:${String(minute).padStart(2, "0")}`;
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
  const hour = (3 + round * 5 + index * 2) % 12;
  const minutes = [0, 0, quarterHours[round % 3], quarterHours[(round + 1) % 3],
    fiveMinuteMarks[(round + 3) % fiveMinuteMarks.length], fiveMinuteMarks[round % fiveMinuteMarks.length]];
  const minute = minutes[index];
  const answer = { hour, minute };
  const initial = { hour: (hour + 4) % 12, minute: (minute + 10) % 60 };

  if (index % 2 === 1) return { kind: "set", answer, initial } as const;

  const options = [answer, { hour: (hour + 1) % 12, minute }, { hour, minute: (minute + 15) % 60 }];
  const offset = (index + round + 1) % options.length;
  return { kind: "read", answer, options: [...options.slice(offset), ...options.slice(0, offset)] } as const;
}
