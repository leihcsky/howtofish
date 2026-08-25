import type { Item } from "@/types/game";
import rawItems from "@/data/items.json";
import { asRecord, optBool, optNum, optStr, str } from "@/lib/data/normalize";

function normalizeDumpItem(input: unknown): Item {
  const row = asRecord(input);
  const slug = str(row.slug);
  const questItem = optBool(row.questItem) ?? false;
  return {
    id: slug,
    gameId: optNum(row.gameId),
    slug,
    internalName: optStr(row.internalName),
    name: str(row.name, "Unknown item"),
    nameZh: optStr(row.nameZh),
    description: questItem ? "Quest trophy from the game dump." : optStr(row.internalName),
    category: questItem ? "Trophy" : "Pickup",
    cost: optNum(row.cost),
    sellPrice: optNum(row.sellPrice),
    questItem,
    usage: undefined,
    locations: [],
    relatedFish: [],
    kind: "item",
  };
}

const items = (Array.isArray(rawItems) ? rawItems : [])
  .map(normalizeDumpItem)
  .filter((entry) => entry.slug);

export function getAllItems(): Item[] {
  return items;
}

export function getItemBySlug(slug: string): Item | undefined {
  return items.find((entry) => entry.slug === slug);
}

export function getItemById(id: string): Item | undefined {
  return items.find((entry) => entry.id === id);
}
