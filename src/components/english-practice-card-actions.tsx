"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MidtermReplayIcon } from "./midterm-replay-icon";
import { TileProgress } from "./tile-progress";

type Props = {
  href: string;
  label: string;
  completed: number;
  total: number;
  started: boolean;
  onReplay?: () => void;
};

export function EnglishPracticeCardActions({ href, label, completed, total, started, onReplay }: Props) {
  const router = useRouter();
  const action = started ? "Continue" : "Start";
  return (
    <div className="english-card-footer">
      <TileProgress completed={Math.min(completed, total)} total={total} label={`Progress for ${label}`}
        action={onReplay ? <Link className="english-card-results" href={href} aria-label={`View results · ${label}`}>View results</Link> : undefined} />
      {onReplay ? (
        <button type="button" className="tile-cta" aria-label={`Play again · ${label}`}
          onClick={() => {
            onReplay();
            router.push(href);
          }}>
          <MidtermReplayIcon /> Play again
        </button>
      ) : (
        <Link className="tile-cta" href={href} aria-label={`${action} · ${label}`}>
          <span aria-hidden="true">▶</span> {action}
        </Link>
      )}
    </div>
  );
}
