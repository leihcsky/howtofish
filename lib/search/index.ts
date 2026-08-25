import { getAllBaits } from "@/lib/data/baits";
import { getAllFish, getBosses, isBoss } from "@/lib/data/fish";
import { getAllGuides } from "@/lib/data/guides";
import { getAllIslands } from "@/lib/data/islands";
import { getAllItems } from "@/lib/data/items";
import { getAllQuests } from "@/lib/data/quests";
import { getAllWeapons } from "@/lib/data/weapons";
import type { SearchHit } from "@/types/game";

export function getSearchIndex(): SearchHit[] {
  const fish = getAllFish()
    .filter((entry) => !isBoss(entry))
    .map((entry) => ({
      type: "fish" as const,
      id: entry.id,
      slug: entry.slug,
      name: entry.name,
      href: `/fish/${entry.slug}`,
      description: [entry.nameZh, entry.class].filter(Boolean).join(" — ") || undefined,
    }));

  const bait = getAllBaits().map((entry) => ({
    type: "bait" as const,
    id: entry.id,
    slug: entry.slug,
    name: entry.name,
    href: `/bait/${entry.slug}`,
    description: [entry.nameZh, entry.description].filter(Boolean).join(" — ") || undefined,
  }));

  const bosses = getBosses().map((entry) => ({
    type: "boss" as const,
    id: `boss-${entry.id}`,
    slug: entry.slug,
    name: entry.name,
    href: `/bosses/${entry.slug}`,
    description: [entry.nameZh, entry.bossType].filter(Boolean).join(" — ") || undefined,
  }));

  const items = getAllItems().map((entry) => ({
    type: "item" as const,
    id: entry.id,
    slug: entry.slug,
    name: entry.name,
    href: `/items/${entry.slug}`,
    description: [entry.nameZh, entry.category].filter(Boolean).join(" — ") || undefined,
  }));

  const weapons = getAllWeapons().map((entry) => ({
    type: "weapon" as const,
    id: entry.id,
    slug: entry.slug,
    name: entry.name,
    href: `/weapons/${entry.slug}`,
    description: [entry.nameZh, entry.class].filter(Boolean).join(" — ") || undefined,
  }));

  const quests = getAllQuests().map((entry) => ({
    type: "quest" as const,
    id: entry.id,
    slug: entry.slug,
    name: entry.name,
    href: `/quests/${entry.slug}`,
    description: entry.internalName,
  }));

  const islands = getAllIslands().map((entry) => ({
    type: "island" as const,
    id: entry.id,
    slug: entry.slug,
    name: entry.name,
    href: `/islands/${entry.slug}`,
    description: `Island ${entry.island}`,
  }));

  const guides = getAllGuides().map((entry) => ({
    type: "guide" as const,
    id: entry.id,
    slug: entry.slug,
    name: entry.title,
    href: `/guides/${entry.slug}`,
    description: [entry.category, entry.description].filter(Boolean).join(" — ") || undefined,
  }));

  return [...fish, ...bait, ...bosses, ...items, ...weapons, ...quests, ...islands, ...guides];
}

export function searchIndex(query: string, index = getSearchIndex()): SearchHit[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  return index.filter((hit) => {
    const haystack = [hit.name, hit.description, hit.slug, hit.type]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export const SEARCH_TYPE_LABELS: Record<SearchHit["type"], string> = {
  fish: "Fish",
  bait: "Bait",
  boss: "Bosses",
  item: "Items",
  weapon: "Weapons",
  quest: "Quests",
  island: "Islands",
  guide: "Guides",
};
