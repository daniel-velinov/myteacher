import type { GameTheme } from "@/games/catalog";
import { BeachMemory } from "./beach-memory";
import { ClockGame } from "./clock-game";
import { GeographyGame } from "./geography-game";
import { HistoryGame } from "./history-game";
import { MarketGame } from "./market-game";
import { StoryGame } from "./story-game";

export function ArcadeGame({ theme }: { theme: GameTheme }) {
  switch (theme) {
    case "beach": return <BeachMemory />;
    case "clock": return <ClockGame />;
    case "history": return <HistoryGame />;
    case "market": return <MarketGame />;
    case "story": return <StoryGame />;
    case "geography": return <GeographyGame />;
  }
}
