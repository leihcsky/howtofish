import type { GameVersion } from "@/types/game";
import rawVersion from "@/data/version.json";
import { asRecord, str } from "@/lib/data/normalize";

export function getGameVersion(): GameVersion {
  const row = asRecord(rawVersion);
  return {
    game: str(row.game, "How to Fish"),
    version: str(row.version, "unknown"),
    lastUpdated: str(row.lastUpdated, ""),
  };
}
