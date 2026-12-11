"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { GameTheme } from "@/games/catalog";

type SessionId = GameTheme | `english:${string}`;

type Save<State> = { completed: number; state: State };

const changeEvent = "ai-teacher:game-progress";
const prefix = "ai-teacher:game:v1:";
const memory = new Map<string, string>();
const serverSnapshot = () => null;

function snapshot(id: SessionId) {
  const key = prefix + id;
  try {
    return memory.get(key) ?? window.localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key.startsWith(prefix)) onChange();
  }

  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function read<State>(raw: string | null): Save<State> | null {
  if (raw === null) return null;
  try {
    const save = JSON.parse(raw);
    if (Number.isSafeInteger(save?.completed) && save.completed >= 0 && save.state && typeof save.state === "object") return save;
  } catch {
    return null;
  }
  return null;
}

export function useSavedSession<State>(id: SessionId) {
  const raw = useSyncExternalStore(subscribe, () => snapshot(id), serverSnapshot);
  return useMemo(() => read<State>(raw), [raw]);
}

export function useGameProgress(theme: GameTheme) {
  return useSavedSession(theme)?.completed ?? null;
}

export function useGameSession<State extends object>(id: SessionId, initial: State, completed: (state: State) => number) {
  const saved = useSavedSession<State>(id);

  function update(change: Partial<State> | ((current: State) => Partial<State>)) {
    const current = read<State>(snapshot(id))?.state ?? initial;
    const state = { ...current, ...(typeof change === "function" ? change(current) : change) };
    const key = prefix + id;
    const value = JSON.stringify({ state, completed: completed(state) });
    try {
      window.localStorage.setItem(key, value);
      memory.delete(key);
    } catch {
      memory.set(key, value);
    }
    window.dispatchEvent(new Event(changeEvent));
  }

  return [saved?.state ?? initial, update] as const;
}

export type SaveTask<Task> = (change: Partial<Task>, solved?: boolean) => void;

export function useRoundGame<Task extends object>(theme: GameTheme, emptyTask: Task) {
  const initial = { round: 0, index: 0, solved: false, task: emptyTask };
  const [state, update] = useGameSession(theme, initial, ({ index, solved }) => index + Number(solved));

  const saveTask: SaveTask<Task> = (change, solved = state.solved) => {
    update((current) => current.round === state.round && current.index === state.index
      ? { task: { ...current.task, ...change }, solved }
      : {});
  };

  return {
    ...state,
    saveTask,
    next: () => update({ index: state.index + 1, solved: false, task: emptyTask }),
    replay: () => update({ ...initial, round: state.round + 1 }),
  };
}
