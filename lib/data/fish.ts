import type { CatchEntry, Fish } from "@/types/game";
import rawFish from "@/data/fish.json";
import { getBaitByInternalName } from "@/lib/data/baits";
import {
  COMBAT_ISLAND,
  islandNameForSlug,
  islandSlugForNumber,
  rodForBaitInternal,
  unique,
} from "@/lib/data/derive";
import { asRecord, optBool, optNum, optStr, str } from "@/lib/data/normalize";
import { formatChance } from "@/lib/format";

function catchEntry(input: unknown): CatchEntry | undefined {
  const row = asRecord(input);
  const bait = optStr(row.bait);
  const chance = optNum(row.chance);
  const weight = optNum(row.weight);
  if (!bait || chance == null || weight == null) return undefined;
  return { bait, chance, weight };
}

export function normalizeFish(input: unknown): Fish {
  const row = asRecord(input);
  const slug = str(row.slug);
  const caughtWith = Array.isArray(row.caughtWith)
    ? row.caughtWith.map(catchEntry).filter((entry): entry is CatchEntry => Boolean(entry))
    : [];

  const locations = unique(
    caughtWith
      .map((entry) => islandSlugForNumber(getBaitByInternalName(entry.bait)?.island ?? undefined))
      .filter((value): value is string => Boolean(value)),
  );
  const combatIsland = COMBAT_ISLAND[slug];
  if (combatIsland && !locations.length) {
    const slugForCombat = islandSlugForNumber(combatIsland);
    if (slugForCombat) locations.push(slugForCombat);
  }

  const baitNames = unique(
    caughtWith.map((entry) => getBaitByInternalName(entry.bait)?.name ?? entry.bait),
  );
  const baitSlugs = unique(
    caughtWith
      .map((entry) => getBaitByInternalName(entry.bait)?.slug)
      .filter((value): value is string => Boolean(value)),
  );
  const rods = unique(caughtWith.map((entry) => rodForBaitInternal(entry.bait)));

  return {
    id: slug,
    gameId: optNum(row.gameId) ?? 0,
    slug,
    internalName: str(row.internalName, slug),
    name: str(row.name, "Unknown fish"),
    nameZh: optStr(row.nameZh),
    locKey: optStr(row.locKey),
    class: optStr(row.class),
    cost: optNum(row.cost),
    sellPrice: optNum(row.sellPrice),
    baseWeight: optNum(row.baseWeight),
    maxHp: optNum(row.maxHp),
    bossHpMultiplier: optNum(row.bossHpMultiplier),
    fullnessToRestore: optNum(row.fullnessToRestore),
    hpToRestore: optNum(row.hpToRestore),
    endangered: optBool(row.endangered),
    excludeFromJournal: optBool(row.excludeFromJournal),
    bossType: optStr(row.bossType),
    bossTimeInSeconds: optNum(row.bossTimeInSeconds),
    ignoreDeathByWater: optBool(row.ignoreDeathByWater),
    questItem: optBool(row.questItem),
    caughtWith,
    locations,
    baitNames,
    baitSlugs,
    rod: rods[0],
  };
}

export type CatchTableRow = {
  baitName: string;
  baitSlug?: string;
  islandName?: string;
  islandSlug?: string;
  chance: number;
};

export function getFishCatchTable(fish: Fish): CatchTableRow[] {
  return fish.caughtWith.map((entry) => {
    const bait = getBaitByInternalName(entry.bait);
    const islandSlug = bait?.island ? (islandSlugForNumber(bait.island) ?? undefined) : undefined;
    return {
      baitName: bait?.name ?? entry.bait,
      baitSlug: bait?.slug,
      islandName: islandSlug ? islandNameForSlug(islandSlug) : undefined,
      islandSlug,
      chance: entry.chance,
    };
  });
}

function catchSummary(fish: Fish): string | undefined {
  if (!fish.caughtWith.length) {
    if (fish.slug === "albatross") {
      return "Albatross is a combat encounter on Rocks Island, not a bait catch.";
    }
    if (fish.slug === "mutated-bowhead-whale") {
      return "Mutated Bowhead Whale is the Volcano Island boss. You do not catch it with bait.";
    }
    return undefined;
  }
  const table = getFishCatchTable(fish);
  const islands = [...new Set(table.map((row) => row.islandName).filter(Boolean))];
  const baits = [...new Set(table.map((row) => row.baitName))];
  const best = table.reduce((top, row) => (row.chance > top.chance ? row : top), table[0]);
  const where = islands.length ? ` on ${islands.join(" and ")}` : "";
  const withBait = baits.length ? ` with ${baits.join(" or ")}` : "";
  const bestLine = best
    ? ` Best listed chance is ${formatChance(best.chance)} with ${best.baitName}.`
    : "";
  const rod = fish.rod ? ` Use the ${fish.rod}.` : "";
  return `${fish.name} is caught${where}${withBait}.${bestLine}${rod}`;
}

const fish = (Array.isArray(rawFish) ? rawFish : [])
  .map(normalizeFish)
  .filter((entry) => entry.slug);

export function isBoss(entry: { bossType?: string }): boolean {
  return entry.bossType === "boss" || entry.bossType === "mini";
}

export function getAllFish(): Fish[] {
  return fish;
}

export function getCatalogFish(): Fish[] {
  return fish.filter((entry) => !isBoss(entry));
}

export function getJournalFish(): Fish[] {
  return fish.filter((entry) => !entry.excludeFromJournal);
}

export function getBosses(): Fish[] {
  return fish.filter(isBoss);
}

export function getFishBySlug(slug: string): Fish | undefined {
  return fish.find((entry) => entry.slug === slug);
}

export function getFishById(id: string): Fish | undefined {
  return fish.find((entry) => entry.id === id);
}

export function getFishByLocation(locationSlug: string): Fish[] {
  return fish.filter((entry) => entry.locations.includes(locationSlug));
}

export function getFishCatchSummary(entry: Fish): string | undefined {
  return catchSummary(entry);
}

export function getFishByName(label: string): Fish | undefined {
  const needle = label.trim().toLowerCase();
  return fish.find(
    (entry) =>
      entry.name.toLowerCase() === needle ||
      entry.internalName.toLowerCase() === needle ||
      entry.slug === needle.replace(/\s+/g, "-"),
  );
}
