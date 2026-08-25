import type { Bait, LootEntry } from "@/types/game";
import rawBaits from "@/data/baits.json";
import { baitCategory, islandSlugForNumber, unique } from "@/lib/data/derive";
import { getIslandByNumber } from "@/lib/data/islands";
import { asRecord, optBool, optNum, optStr, str } from "@/lib/data/normalize";
import { formatChance, formatMoney, joinList } from "@/lib/format";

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

export type BaitCatchRow = {
  fishName: string;
  fishSlug?: string;
  chance?: number;
};

export function getBaitCatchTable(bait: Bait): BaitCatchRow[] {
  return bait.lootTable.map((entry) => ({
    fishName: entry.fish ?? entry.fishable ?? "Unknown catch",
    fishSlug: entry.fishSlug,
    chance: entry.chance,
  }));
}

export function getBaitSummary(bait: Bait): string {
  const island = bait.island ? getIslandByNumber(bait.island)?.name : undefined;
  const kind = baitKindLabel(bait).toLowerCase();
  let lead = `${bait.name} is a ${kind}`;
  if (island && bait.cost === 0) {
    lead += ` sold on ${island}. It is free.`;
  } else if (island && bait.cost != null) {
    lead += ` sold on ${island} for ${formatMoney(bait.cost)}.`;
  } else if (island) {
    lead += ` sold on ${island}.`;
  } else if (bait.cost === 0) {
    lead += `. It is free.`;
  } else if (bait.cost != null) {
    lead += ` that costs ${formatMoney(bait.cost)}.`;
  } else {
    lead += `.`;
  }
  const table = getBaitCatchTable(bait);
  const names = [...new Set(table.map((row) => row.fishName))];
  const catches = names.length ? ` It catches ${joinList(names)}.` : "";
  const withChance = table.filter((row) => row.chance != null);
  const best = withChance[0]
    ? withChance.reduce((top, row) => ((row.chance ?? 0) > (top.chance ?? 0) ? row : top), withChance[0])
    : undefined;
  const bestLine =
    best?.chance != null ? ` Best listed chance is ${formatChance(best.chance)} ${best.fishName}.` : "";
  return `${lead}${catches}${bestLine}`;
}

export function getBaitUsageNotes(bait: Bait): string {
  const parts: string[] = [];
  const island = bait.island ? getIslandByNumber(bait.island)?.name : undefined;
  if (island && bait.cost === 0) {
    parts.push(`${bait.name} is free on ${island}.`);
  } else if (island && bait.cost != null) {
    parts.push(`Buy ${bait.name} on ${island} for ${formatMoney(bait.cost)}.`);
  } else if (island) {
    parts.push(`${bait.name} is listed on ${island}.`);
  } else {
    parts.push(`${bait.name} has no shop island.`);
  }
  if (bait.lostOnBaitChance === 100) {
    parts.push("This bait is used up when you catch something.");
  } else if (bait.lostOnBaitChance === 0) {
    parts.push("This bait is not listed as used up on a catch.");
  } else if (bait.lostOnBaitChance != null) {
    parts.push(`About ${bait.lostOnBaitChance}% of catches use up this bait.`);
  }
  if (bait.catchTimeMin != null && bait.catchTimeMax != null) {
    parts.push(`Listed bite time is ${bait.catchTimeMin}–${bait.catchTimeMax} seconds.`);
  }
  if (bait.requireReeling === true) parts.push("This bait requires reeling.");
  if (bait.requireReeling === false) parts.push("This bait does not require reeling.");
  return parts.join("\n\n");
}

export function formatLostOnCatch(value: number | null | undefined): string | undefined {
  if (value == null) return undefined;
  if (value === 0) return "Never";
  if (value === 100) return "Always";
  return `${value}%`;
}
