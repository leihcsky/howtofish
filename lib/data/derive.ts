import { getAllIslands } from "@/lib/data/islands";

export const CRAB_BAIT_INTERNALS = new Set([
  "Default Crab Bait",
  "HotDog",
  "EmptyBeerCan",
]);

export const COMBAT_ISLAND: Record<string, number> = {
  albatross: 4,
  "mutated-bowhead-whale": 5,
};

export const DRIP_CHANCE = 0.01;

export function islandSlugForNumber(island: number | null | undefined): string | undefined {
  if (!island) return undefined;
  return getAllIslands().find((entry) => entry.island === island)?.slug;
}

export function islandNameForSlug(slug: string): string {
  return getAllIslands().find((entry) => entry.slug === slug)?.name ?? slug;
}

export function rodForBaitInternal(internalName: string): string {
  return CRAB_BAIT_INTERNALS.has(internalName) ? "Crab-Fishing Rod" : "Fishing Rod";
}

export function baitCategory(name: string): string {
  return name.includes("Lure") ? "Lure" : "Bait";
}

export function questIslandNumber(internalName: string): number | undefined {
  if (internalName.startsWith("15 ") || internalName.startsWith("I5")) return 5;
  if (internalName.startsWith("I1")) return 1;
  if (internalName.startsWith("I2")) return 2;
  if (internalName.startsWith("I3")) return 3;
  if (internalName.startsWith("I4")) return 4;
  return undefined;
}

export function prettyQuestName(internalName: string): string {
  return internalName
    .replace(" Island Quest", " Unlock")
    .replace(" Bait Quest", " Bait")
    .replace(" Quest", "")
    .replace("I1 ", "Island 1 ")
    .replace("I2 ", "Island 2 ")
    .replace("I3 ", "Island 3 ")
    .replace("I4 ", "Island 4 ")
    .replace("I5 ", "Island 5 ")
    .replace("15 ", "Island 5 ")
    .replace("Store Clerc", "Store Clerk")
    .replace("WeaponSeller", "Weapon Seller");
}

export function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}
