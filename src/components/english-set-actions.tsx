"use client";

import Link from "next/link";
import { englishUrl } from "@/english/starters";
import { englishSessionId, type EnglishSession } from "./english-session";
import { TileProgress } from "./tile-progress";
import { useSavedSession } from "./use-game-session";

export function EnglishSetActions({ id, part, number, total }: { id: string; part: number; number: string; total: number }) {
  const saved = useSavedSession<EnglishSession>(englishSessionId(id));
  const complete = saved?.state.index === total;
  const started = saved && Object.keys(saved.state.answers).length > 0;
  const action = complete ? "View results" : started ? "Continue" : "Start practice";
  const setName = `Part ${part} Set ${number}`;

  return (
    <div className="tile-footer">
      <Link className="tile-cta" href={`${englishUrl}/${id}`} aria-label={`${action} · ${setName}`}>
        <span aria-hidden="true">▶</span> {action}
      </Link>
      <TileProgress completed={Math.min(saved?.completed ?? 0, total)} total={total} label={`Progress for ${setName}`} />
    </div>
  );
}
