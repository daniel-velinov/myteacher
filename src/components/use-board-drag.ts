"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

type Drag = { token: string; x: number; y: number; zone?: string };
type Press = { token: string; pointer: number; x: number; y: number; moving: boolean; tap: () => void };

export function useBoardDrag(disabled: boolean, onDrop: (token: string, zone: string) => void) {
  const board = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  const suppressClick = useRef(false);
  const scrollFrame = useRef<number | null>(null);
  const cursor = useRef<Drag | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  useEffect(() => () => {
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
  }, []);

  function zoneAt(x: number, y: number) {
    const target = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-drop-zone]");
    return target && board.current?.contains(target) ? target.dataset.dropZone : undefined;
  }

  function pointerDown(event: PointerEvent<HTMLButtonElement>, token: string, tap: () => void) {
    if (disabled || event.button !== 0 || !event.isPrimary) return;
    suppressClick.current = false;
    press.current = { token, pointer: event.pointerId, x: event.clientX, y: event.clientY, moving: false, tap };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = press.current;
    if (!active || active.pointer !== event.pointerId) return;
    if (!active.moving && Math.hypot(event.clientX - active.x, event.clientY - active.y) < 7) return;
    active.moving = true;
    const position = { token: active.token, x: event.clientX, y: event.clientY, zone: zoneAt(event.clientX, event.clientY) };
    cursor.current = position;
    setDrag(position);
    if (scrollFrame.current === null) scrollFrame.current = requestAnimationFrame(scrollWithPointer);
  }

  function scrollWithPointer() {
    scrollFrame.current = null;
    const position = cursor.current;
    if (!position || !press.current?.moving) return;
    const edge = 56;
    const speed = position.y < edge ? -9 : position.y > window.innerHeight - edge ? 9 : 0;
    if (!speed) return;
    const previous = window.scrollY;
    window.scrollBy({ top: speed, behavior: "instant" });
    if (window.scrollY === previous) return;
    const zone = zoneAt(position.x, position.y);
    if (zone !== position.zone) {
      cursor.current = { ...position, zone };
      setDrag(cursor.current);
    }
    scrollFrame.current = requestAnimationFrame(scrollWithPointer);
  }

  function pointerEnd(event: PointerEvent<HTMLDivElement>) {
    const active = press.current;
    if (!active || active.pointer !== event.pointerId) return;
    press.current = null;
    cursor.current = null;
    if (scrollFrame.current !== null) {
      cancelAnimationFrame(scrollFrame.current);
      scrollFrame.current = null;
    }
    setDrag(null);
    if (disabled || event.type === "pointercancel") return;
    if (!active.moving) {
      if (event.pointerType === "touch") {
        suppressClick.current = true;
        active.tap();
      }
      return;
    }
    suppressClick.current = true;
    const zone = zoneAt(event.clientX, event.clientY);
    if (zone !== undefined) onDrop(active.token, zone);
  }

  function clicked(event: MouseEvent<HTMLButtonElement>, action: () => void) {
    if (event.detail > 0 && suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    action();
  }

  return { board, drag, pointerDown, pointerMove, pointerEnd, clicked };
}
