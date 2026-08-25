import { getAllBaits, getBaitBySlug } from "@/lib/data/baits";
import { getAllFish, getBosses, getFishBySlug, isBoss } from "@/lib/data/fish";
import { getAllGuides, getGuideBySlug } from "@/lib/data/guides";
import { getAllIslands, getIslandByNumber, getIslandBySlug } from "@/lib/data/islands";
import { getAllItems, getItemBySlug } from "@/lib/data/items";
import { getAllQuests, getQuestBySlug } from "@/lib/data/quests";
import { getWeaponBySlug } from "@/lib/data/weapons";
import type { Bait, Fish, Guide, Island, Item, Quest } from "@/types/game";

export type RelatedLink = {
  href: string;
  label: string;
};

function bySlug<T extends { slug: string }>(
  slugs: string[] | undefined,
  getter: (slug: string) => T | undefined,
): T[] {
  if (!slugs?.length) return [];
  return slugs
    .map(getter)
    .filter((entry): entry is T => Boolean(entry));
}

export function resolveIslands(slugs?: string[]): Island[] {
  return bySlug(slugs, getIslandBySlug);
}

export function resolveFish(slugs?: string[]): Fish[] {
  return bySlug(slugs, getFishBySlug);
}

export function resolveItems(slugs?: string[]): Item[] {
  return bySlug(slugs, getItemBySlug);
}

export function resolveQuests(slugs?: string[]): Quest[] {
  return bySlug(slugs, getQuestBySlug);
}

export function resolveGuides(slugs?: string[]): Guide[] {
  return bySlug(slugs, getGuideBySlug);
}

export function islandLinks(slugs?: string[]): RelatedLink[] {
  return resolveIslands(slugs).map((entry) => ({
    href: `/islands/${entry.slug}`,
    label: entry.name,
  }));
}

export function fishHref(entry: { slug: string; bossType?: string }): string {
  return isBoss(entry) ? `/bosses/${entry.slug}` : `/fish/${entry.slug}`;
}

export function fishLinks(slugs?: string[]): RelatedLink[] {
  return resolveFish(slugs).map((entry) => ({
    href: fishHref(entry),
    label: entry.name,
  }));
}

export function bossLinks(slugs?: string[]): RelatedLink[] {
  return resolveFish(slugs)
    .filter(isBoss)
    .map((entry) => ({
      href: `/bosses/${entry.slug}`,
      label: entry.name,
    }));
}

export function baitLinks(slugs?: string[]): RelatedLink[] {
  if (!slugs?.length) return [];
  return slugs
    .map(getBaitBySlug)
    .filter((entry): entry is Bait => Boolean(entry))
    .map((entry) => ({ href: `/bait/${entry.slug}`, label: entry.name }));
}

export function itemLinks(slugs?: string[]): RelatedLink[] {
  if (!slugs?.length) return [];
  const links: RelatedLink[] = [];
  for (const slug of slugs) {
    const bait = getBaitBySlug(slug);
    if (bait) {
      links.push({ href: `/bait/${bait.slug}`, label: bait.name });
      continue;
    }
    const item = getItemBySlug(slug);
    if (item) {
      links.push({ href: `/items/${item.slug}`, label: item.name });
      continue;
    }
    const weapon = getWeaponBySlug(slug);
    if (weapon) {
      links.push({ href: `/weapons/${weapon.slug}`, label: weapon.name });
    }
  }
  return links;
}

export function questLinks(slugs?: string[]): RelatedLink[] {
  return resolveQuests(slugs).map((entry) => ({
    href: `/quests/${entry.slug}`,
    label: entry.name,
  }));
}

export function guideLinks(slugs?: string[]): RelatedLink[] {
  return resolveGuides(slugs).map((entry) => ({
    href: `/guides/${entry.slug}`,
    label: entry.title,
  }));
}

export function weaponLinks(slugs?: string[]): RelatedLink[] {
  if (!slugs?.length) return [];
  return slugs
    .map(getWeaponBySlug)
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
    .map((entry) => ({ href: `/weapons/${entry.slug}`, label: entry.name }));
}

export function relatedFishFor(fish: Fish, limit = 4): Fish[] {
  const locations = new Set(fish.locations);
  return getAllFish()
    .filter(
      (entry) =>
        entry.id !== fish.id &&
        entry.locations.some((location) => locations.has(location)),
    )
    .slice(0, limit);
}

export function fishFoundOn(islandSlug: string): Fish[] {
  return getAllFish().filter((entry) => entry.locations.includes(islandSlug));
}

export function bossesFoundOn(islandSlug: string): Fish[] {
  return fishFoundOn(islandSlug).filter(isBoss);
}

export function itemsFoundOn(islandSlug: string): Item[] {
  return getAllItems().filter((entry) => entry.locations.includes(islandSlug));
}

export function baitsFoundOn(islandSlug: string): Bait[] {
  const island = getIslandBySlug(islandSlug);
  if (!island) return [];
  return getAllBaits().filter((bait) => bait.island === island.island);
}

export function questsOn(islandSlug: string): Quest[] {
  return getAllQuests().filter(
    (entry) => entry.location === islandSlug || entry.locations.includes(islandSlug),
  );
}

export function unlockQuestFor(island: Island): Quest | undefined {
  return getAllQuests().find((quest) => quest.islandToUnlock === island.island);
}

export function adjacentIslands(island: Island): { prev?: Island; next?: Island } {
  return {
    prev: getIslandByNumber(island.island - 1),
    next: getIslandByNumber(island.island + 1),
  };
}

export function guidesForIsland(islandSlug: string): Guide[] {
  return getAllGuides().filter((entry) => entry.relatedIslands?.includes(islandSlug));
}

export function guidesForFish(slug: string): Guide[] {
  return getAllGuides().filter((entry) => entry.relatedFish?.includes(slug));
}

export function guidesForItem(slug: string): Guide[] {
  return getAllGuides().filter((entry) => entry.relatedItems?.includes(slug));
}

export function guidesForBait(slug: string): Guide[] {
  return guidesForItem(slug);
}

export function questsForFish(fish: Fish): string[] {
  return getAllQuests()
    .filter((quest) => quest.relatedFish.includes(fish.slug))
    .map((quest) => quest.slug);
}

export function islandByNumber(island: number | null | undefined): Island | undefined {
  if (!island) return undefined;
  return getIslandByNumber(island);
}

export function allIslands(): Island[] {
  return getAllIslands();
}

export function allBosses(): Fish[] {
  return getBosses();
}
