import type { Quest } from "@/types/game";
import rawQuests from "@/data/quests.json";
import { getBaitByInternalName } from "@/lib/data/baits";
import { islandSlugForNumber, prettyQuestName, questIslandNumber, unique } from "@/lib/data/derive";
import { getFishByName } from "@/lib/data/fish";
import { getItemBySlug } from "@/lib/data/items";
import { asRecord, optBool, optNum, optStr, str, strList } from "@/lib/data/normalize";

function hyphenate(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeQuest(input: unknown): Quest {
  const row = asRecord(input);
  const internalName = str(row.internalName, "Unknown quest");
  const slug = str(row.slug);
  const island = questIslandNumber(internalName);
  const location = islandSlugForNumber(island);
  const questItems = strList(row.questItems) ?? [];
  const relatedFish: string[] = [];
  const relatedItems: string[] = [];
  for (const label of questItems) {
    if (label.startsWith("path:")) continue;
    const fish = getFishByName(label);
    if (fish) {
      relatedFish.push(fish.slug);
      continue;
    }
    const bait = getBaitByInternalName(label);
    if (bait) {
      relatedItems.push(bait.slug);
      continue;
    }
    const item = getItemBySlug(hyphenate(label)) ?? getItemBySlug(label.toLowerCase());
    if (item) relatedItems.push(item.slug);
  }

  return {
    id: slug,
    slug,
    internalName,
    name: prettyQuestName(internalName),
    type: optStr(row.type),
    totalItems: optNum(row.totalItems),
    onlyCreatures: optBool(row.onlyCreatures),
    islandToUnlock: optNum(row.islandToUnlock),
    questItems,
    baitToReceivePathId: optNum(row.baitToReceivePathId),
    location,
    locations: location ? [location] : [],
    relatedFish: unique(relatedFish),
    relatedItems: unique(relatedItems),
  };
}

const quests = (Array.isArray(rawQuests) ? rawQuests : [])
  .map(normalizeQuest)
  .filter((entry) => entry.slug);

export function getAllQuests(): Quest[] {
  return quests;
}

export function getQuestBySlug(slug: string): Quest | undefined {
  return quests.find((entry) => entry.slug === slug);
}

export function getQuestById(id: string): Quest | undefined {
  return quests.find((entry) => entry.id === id);
}
