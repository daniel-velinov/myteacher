"use client";

import { useRef, type PointerEvent } from "react";
import { clockHandTurns, clockHandValue, type ClockHand, type ClockTime } from "@/games/clock";

const clockMarks = Array.from({ length: 60 }, (_, index) => index);
const clockNumbers = Array.from({ length: 12 }, (_, index) => index);

export function describeHand({ hour, minute }: ClockTime, hand: ClockHand) {
  if (hand === "hour") {
    return minute ? `между ${hour || 12} и ${(hour + 1) % 12 || 12}` : `сочи ${hour || 12}`;
  }
  return minute % 5 ? `на деление ${minute}` : `сочи ${minute / 5 || 12}`;
}

type ClockControls = {
  active: ClockHand;
  disabled: boolean;
  select: (hand: ClockHand) => void;
  move: (hand: ClockHand, value: number) => void;
};

export function ClockFace({ time, controls }: { time: ClockTime; controls?: ClockControls }) {
  const pointer = useRef<{ id: number; hand: ClockHand; x: number; y: number; startedOnHand: boolean; dragging: boolean } | null>(null);

  function moveToPointer(event: PointerEvent<HTMLDivElement>, hand: ClockHand, dragging: boolean) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - left - width / 2;
    const y = event.clientY - top - height / 2;
    if (Math.hypot(x, y) < width * .08) return;
    const turns = Math.atan2(x, -y) / (Math.PI * 2);
    controls?.move(hand, clockHandValue(hand, turns, dragging ? time.minute : 0));
  }

  return (
    <div className={`clock-face${controls && !controls.disabled ? " clock-face-editable" : ""}`}
      role={controls ? undefined : "img"} aria-hidden={controls ? true : undefined}
      aria-label={controls ? undefined : `Часовник. Късата стрелка ${describeHand(time, "hour")}, дългата стрелка ${describeHand(time, "minute")}.`}
      onPointerDown={(event) => {
        if (!controls || controls.disabled || !event.isPrimary || event.button !== 0) return;
        const pointedHand = (event.target as HTMLElement).closest<HTMLElement>("[data-clock-hand]")?.dataset.clockHand;
        const hand = pointedHand === "hour" || pointedHand === "minute" ? pointedHand : controls.active;
        controls.select(hand);
        pointer.current = { id: event.pointerId, hand, x: event.clientX, y: event.clientY, startedOnHand: pointedHand === hand, dragging: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const current = pointer.current;
        if (!current || current.id !== event.pointerId) return;
        if (!current.dragging && Math.hypot(event.clientX - current.x, event.clientY - current.y) < 4) return;
        current.dragging = true;
        moveToPointer(event, current.hand, true);
      }}
      onPointerUp={(event) => {
        const current = pointer.current;
        if (!current || current.id !== event.pointerId) return;
        if (current.dragging || !current.startedOnHand) moveToPointer(event, current.hand, current.dragging);
        pointer.current = null;
      }}
      onLostPointerCapture={() => { pointer.current = null; }}>
      {clockMarks.map((mark) => <span className={`clock-tick${mark % 5 === 0 ? " clock-tick-major" : ""}`} key={mark} style={{ rotate: `${mark / 60}turn` }} />)}
      {clockNumbers.map((number) => (
        <span className="clock-number" key={number} style={{
          left: `${50 + 37 * Math.sin(number * Math.PI / 6)}%`,
          top: `${50 - 37 * Math.cos(number * Math.PI / 6)}%`,
        }}>{number || 12}</span>
      ))}
      {(["minute", "hour"] as const).map((hand) => (
        <span className={`clock-hand clock-hand-${hand}`} key={hand} data-clock-hand={hand}
          data-active={controls && !controls.disabled && controls.active === hand}
          style={{ transform: `translateX(-50%) rotate(${clockHandTurns(time, hand)}turn)` }} />
      ))}
      <span className="clock-pin" />
    </div>
  );
}
