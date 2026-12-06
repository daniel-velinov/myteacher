import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArcadeGame } from "@/components/arcade-game";
import { games } from "@/games/catalog";
import "../../arcade.css";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return games.map(({ id }) => ({ id }));
}

function findGame(id: string) {
  const game = games.find((item) => item.id === id);
  if (!game) notFound();
  return game;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = findGame((await params).id);
  return { title: game.title, description: game.description };
}

export default async function GamePage({ params }: Props) {
  const game = findGame((await params).id);
  return (
    <article className={`arcade game-page theme-${game.theme}`}>
      <Link href="/#games-heading" className="back-link">Към игрите</Link>
      <header className="game-header">
        <p className="arcade-subject">{game.subject}</p>
        <h1>{game.title}</h1>
        <p>{game.description}</p>
      </header>
      <ArcadeGame key={game.id} theme={game.theme} />
    </article>
  );
}
