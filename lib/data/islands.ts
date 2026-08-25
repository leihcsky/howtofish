import type { Island } from "@/types/game";
import rawIslands from "@/data/islands.json";
import { asRecord, optNum, optStr, str } from "@/lib/data/normalize";

export function normalizeIsland(input: unknown): Island {
  const row = asRecord(input);
  const island = optNum(row.island) ?? 0;
  const slug = str(row.slug);
  return {
    id: slug || String(island),
    island,
    slug,
    name: str(row.name, "Unknown island"),
    description: optStr(row.description),
  };
}

const islands = (Array.isArray(rawIslands) ? rawIslands : [])
  .map(normalizeIsland)
  .filter((entry) => entry.slug);

export function getAllIslands(): Island[] {
  return islands;
}

export function getIslandBySlug(slug: string): Island | undefined {
  return islands.find((entry) => entry.slug === slug);
}

export function getIslandById(id: string): Island | undefined {
  return islands.find((entry) => entry.id === id);
}

export function getIslandByNumber(island: number): Island | undefined {
  return islands.find((entry) => entry.island === island);
}
