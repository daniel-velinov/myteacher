import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { GameTile } from "@/components/game-tile";
import { GameArt } from "@/components/game-art";
import { HomeOwl } from "@/components/home-owl";
import { games, gameUrl } from "@/games/catalog";
import "./arcade.css";

export const metadata: Metadata = {
  description: "Уроци по математика и български език и образователни игри за втори клас.",
};

export default function Home() {
  return (
    <div className="arcade">
      <section className="arcade-hero">
        <div className="arcade-hero-content">
          <p className="home-grade">Учебна площадка за 2. клас</p>
          <h1>Учи с <em>любопитство!</em></h1>
          <p>Създадохме „Моят учител“, за да помагаме на децата да учат с увереност. Преговори урок, упражни се и опитай отново, когато имаш нужда. Тук учиш със свое темпо.</p>
          <div className="arcade-lesson-links">
            <Link className="button arcade-lesson-link" href="/matematika">Математика</Link>
            <Link className="button arcade-lesson-link" href="/balgarski">Български език</Link>
            <Link className="button arcade-lesson-link" href="/english" lang="en"><Image src="/english/uk-flag.svg" width={24} height={12} alt="" unoptimized />English</Link>
            <a className="button arcade-lesson-link home-games-link" href="#games-heading">Към игрите ↓</a>
          </div>
        </div>
        <HomeOwl />
      </section>
      <section aria-labelledby="games-heading">
        <h2 id="games-heading">Избери своето приключение</h2>
        <ul className="arcade-grid">
          {games.map((game) => (
            <GameTile key={game.id} game={game} href={gameUrl(game.id)}>
              <GameArt theme={game.theme} />
            </GameTile>
          ))}
        </ul>
      </section>
    </div>
  );
}
