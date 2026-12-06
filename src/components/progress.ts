"use client";

import { useMemo, useSyncExternalStore } from "react";

type Progress = { last: string | null; completed: string[] };
export type Subject = "math" | "bulgarian";

const empty: Progress = { last: null, completed: [] };

function read(raw: string | null): Progress {
  if (raw === null) return empty;
  try {
    const value = JSON.parse(raw) as Partial<Progress> | null;
    return {
      last: typeof value?.last === "string" ? value.last : null,
      completed: Array.isArray(value?.completed)
        ? [...new Set(value.completed.filter((id) => typeof id === "string"))]
        : [],
    };
  } catch {
    return empty;
  }
}

function createProgressStore(key: string) {
  const changeEvent = `${key}:change`;
  let fallback: string | null = null;
  let storageFailed = false;

  function snapshot() {
    if (storageFailed) return fallback;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return fallback;
    }
  }

  function write(value: Progress) {
    fallback = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, fallback);
      storageFailed = false;
    } catch {
      storageFailed = true;
    }
    window.dispatchEvent(new Event(changeEvent));
  }

  return {
    snapshot,
    subscribe(onChange: () => void) {
      function onStorage(event: StorageEvent) {
        if (event.key === key || event.key === null) onChange();
      }
      window.addEventListener("storage", onStorage);
      window.addEventListener(changeEvent, onChange);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(changeEvent, onChange);
      };
    },
    open(id: string) {
      const progress = read(snapshot());
      if (progress.last !== id) write({ ...progress, last: id });
    },
    finish(id: string) {
      const progress = read(snapshot());
      write({ last: id, completed: [...new Set([...progress.completed, id])] });
    },
    reset() {
      write(empty);
    },
  };
}

export const progressStores = {
  math: createProgressStore("ai-teacher:math-2:progress:v1"),
  bulgarian: createProgressStore("ai-teacher:bg-2:progress:v1"),
};

const serverSnapshot = () => null;

export function useProgress(subject: Subject) {
  const store = progressStores[subject];
  const raw = useSyncExternalStore(store.subscribe, store.snapshot, serverSnapshot);
  return useMemo(() => read(raw), [raw]);
}
