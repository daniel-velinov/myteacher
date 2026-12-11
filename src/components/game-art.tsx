import Image from "next/image";
import type { GameTheme } from "@/games/catalog";

export function GameArt({ theme }: { theme: GameTheme }) {
  return (
    <div className={`game-art ${theme}-art`} aria-hidden="true">
      {theme === "beach" && <><span className="art-sun" /><span className="art-wave" /><span className="art-wave wave-two" /><span className="art-spark">✦</span><span className="art-spark second-spark">✧</span><span className="art-main">🐚</span><span className="art-extra">⭐</span></>}
      {theme === "clock" && <><span className="art-main art-clock" /><span className="art-spark">✦</span><span className="art-spark second-spark">✧</span></>}
      {theme === "history" && <><span className="art-main art-manuscript"><Image src="/history/istoriya.webp" alt="" width={90} height={118} unoptimized /></span><span className="art-spark">✦</span><span className="art-spark second-spark">✧</span></>}
      {theme === "market" && <><span className="market-awning" /><span className="art-main market-item-art" /></>}
      {theme === "story" && <><span className="story-art-back" /><span className="art-main story-picture" /></>}
      {theme === "geography" && <Image className="geography-cover" src="/geography/rila-lakes.webp" alt="" width={900} height={600} unoptimized />}
    </div>
  );
}
