"use client";

import Image from "next/image";
import { useState } from "react";
import speaker from "@/app/icons/speaker.png";
import { toggleExerciseSound, useExerciseSoundPreference } from "./use-exercise-sound";

export function ExerciseSoundToggle() {
  const enabled = useExerciseSoundPreference();
  const [animateMute, setAnimateMute] = useState(false);

  return (
    <button
      type="button"
      className={`button header-sound-toggle${animateMute ? " animate-mute" : ""}`}
      aria-label="Звук"
      aria-pressed={enabled}
      title={enabled ? "Изключи звука" : "Включи звука"}
      onClick={() => setAnimateMute(!toggleExerciseSound())}
    >
      <span className="sound-icon" aria-hidden="true">
        <Image src={speaker} width={26} height={26} alt="" unoptimized />
        <span className="sound-mute-mark" />
      </span>
    </button>
  );
}
