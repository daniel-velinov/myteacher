import type { GameTheme } from "@/games/catalog";

export function GameArt({ theme }: { theme: GameTheme }) {
  return (
    <div className={`game-art ${theme}-art`} aria-hidden="true">
      {theme === "orbit" && <><span className="art-orbit" /><span className="art-orbit second-orbit" /><span className="art-planet planet-one" /><span className="art-planet planet-two" /><span className="art-spark">✦</span><span className="art-spark second-spark">✧</span><span className="art-main">🚀</span></>}
      {theme === "garden" && <><span className="art-sun" /><span className="art-hill" /><span className="art-hill hill-two" /><span className="art-letter">А</span><span className="art-letter letter-two">Я</span><span className="art-spark">✦</span><span className="art-main">🌻</span></>}
      {theme === "beach" && <><span className="art-sun" /><span className="art-wave" /><span className="art-wave wave-two" /><span className="art-spark">✦</span><span className="art-spark second-spark">✧</span><span className="art-main">🐚</span><span className="art-extra">⭐</span></>}
      {theme === "clock" && <><span className="art-main art-clock" /><span className="art-spark">✦</span><span className="art-spark second-spark">✧</span></>}
    </div>
  );
}
