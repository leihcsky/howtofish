import type { Bait, LootEntry } from "@/types/game";
import rawBaits from "@/data/baits.json";
import { baitCategory, islandSlugForNumber, unique } from "@/lib/data/derive";
import { asRecord, optBool, optNum, optStr, str } from "@/lib/data/normalize";

function lootEntry(input: unknown): LootEntry | undefined {
  const row = asRecord(input);
  const fishSlug = optStr(row.fishSlug);
  if (!fishSlug && !optStr(row.fishable)) return undefined;
  return {
    fishable: optStr(row.fishable),
    fish: optStr(row.fish),
    fishSlug,
    gameId: optNum(row.gameId) ?? undefined,
    weight: optNum(row.weight) ?? undefined,
    chance: optNum(row.chance) ?? undefined,
  };
}

export function normalizeBait(input: unknown): Bait {
  const row = asRecord(input);
  const slug = str(row.slug);
  const island = optNum(row.island);
  const islandSlug = islandSlugForNumber(island ?? undefined);
  const lootTable = Array.isArray(row.lootTable)
    ? row.lootTable.map(lootEntry).filter((entry): entry is LootEntry => Boolean(entry))
    : [];
  return {
    id: slug,
    slug,
    internalName: str(row.internalName, slug),
    name: str(row.name, "Unknown bait"),
    nameZh: optStr(row.nameZh),
    description: optStr(row.description),
    descriptionZh: optStr(row.descriptionZh),
    cost: optNum(row.cost),
    lostOnBaitChance: optNum(row.lostOnBaitChance),
    catchTimeMin: optNum(row.catchTimeMin),
    catchTimeMax: optNum(row.catchTimeMax),
    requireReeling: optBool(row.requireReeling),
    island,
    lootTable,
    locations: islandSlug ? [islandSlug] : [],
    relatedFish: unique(
      lootTable.map((entry) => entry.fishSlug).filter((value): value is string => Boolean(value)),
    ),
  };
}

const baits = (Array.isArray(rawBaits) ? rawBaits : [])
  .map(normalizeBait)
  .filter((entry) => entry.slug);

export function getAllBaits(): Bait[] {
  return baits;
}

export function getBaitBySlug(slug: string): Bait | undefined {
  return baits.find((entry) => entry.slug === slug);
}

export function getBaitByInternalName(internalName: string): Bait | undefined {
  return baits.find((entry) => entry.internalName === internalName);
}

export function baitKindLabel(bait: Bait): string {
  return baitCategory(bait.name);
}
