import type { Metadata } from "next";
import Link from "next/link";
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
            <a className="button arcade-lesson-link home-games-link" href="#games-heading">Към игрите ↓</a>
          </div>
        </div>
        <HomeOwl />
      </section>
      <section aria-labelledby="games-heading">
        <h2 id="games-heading">Избери своето приключение</h2>
        <ul className="arcade-grid">
          {games.map((game) => (
            <li key={game.id} className={`arcade-tile theme-${game.theme}`}>
              <Link href={gameUrl(game.id)} aria-label={`Играй „${game.title}“`}>
                <GameArt theme={game.theme} />
                <div className="arcade-tile-body">
                  <p className="arcade-subject">{game.subject}</p>
                  <h3>{game.title}</h3>
                  <p>{game.description}</p>
                  <span className="arcade-cta" aria-hidden="true"><span>▶</span> Играй</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
