"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const preferenceKey = "ai-teacher:exercise-sound";
const changeEvent = `${preferenceKey}:change`;
const sounds = { correct: "/sounds/correct.wav", retry: "/sounds/retry.wav" };
let sessionPreference: boolean | undefined;

function readPreference() {
  if (sessionPreference !== undefined) return sessionPreference;
  try {
    return window.localStorage.getItem(preferenceKey) !== "off";
  } catch {
    return true;
  }
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === preferenceKey || event.key === null) onChange();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, onChange);
  };
}

const serverPreference = () => true;

export function useExerciseSoundPreference() {
  return useSyncExternalStore(subscribe, readPreference, serverPreference);
}

export function toggleExerciseSound() {
  const enabled = !readPreference();
  try {
    window.localStorage.setItem(preferenceKey, enabled ? "on" : "off");
    sessionPreference = undefined;
  } catch {
    sessionPreference = enabled;
  }
  window.dispatchEvent(new Event(changeEvent));
  return enabled;
}

export function useExerciseSound() {
  const player = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const unsubscribe = subscribe(() => {
      if (!readPreference()) player.current?.pause();
    });
    return () => {
      unsubscribe();
      player.current?.pause();
    };
  }, []);

  return function play(outcome: keyof typeof sounds) {
    if (!readPreference()) return;
    const audio = player.current ??= new Audio();
    const source = sounds[outcome];
    audio.pause();
    if (audio.getAttribute("src") === source) audio.currentTime = 0;
    else audio.src = source;
    void audio.play().catch(() => {
      // Answer feedback stays available if the browser blocks audio playback.
    });
  };
}
