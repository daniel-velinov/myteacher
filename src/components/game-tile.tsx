"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Game } from "@/games/catalog";
import { TileProgress } from "./tile-progress";
import { useGameProgress } from "./use-game-session";

export function GameTile({ game, href, children }: { game: Game; href: string; children: ReactNode }) {
  const saved = useGameProgress(game.theme);
  const completed = Math.min(saved ?? 0, game.total);
  const action = completed === game.total ? "Виж резултата" : saved === null ? "Играй" : "Продължи";

  return (
    <li className={`arcade-tile theme-${game.theme}`}>
      <Link href={href} aria-label={`${action} „${game.title}“`}>
        {children}
        <div className="arcade-tile-body">
          <p className="arcade-subject">{game.subject}</p>
          <h3>{game.title}</h3>
          <p>{game.description}</p>
          <div className="tile-footer">
            <span className="tile-cta" aria-hidden="true"><span>▶</span> {action}</span>
            <TileProgress completed={completed} total={game.total} label={`Напредък в „${game.title}“`} />
          </div>
        </div>
      </Link>
    </li>
  );
}
