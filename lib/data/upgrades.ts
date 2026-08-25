import type { Upgrade } from "@/types/game";
import rawUpgrades from "@/data/upgrades.json";
import { asRecord, optNum, optStr, str, strList } from "@/lib/data/normalize";

export function normalizeUpgrade(input: unknown): Upgrade {
  const row = asRecord(input);
  const slug = str(row.slug);
  return {
    id: str(row.id, slug),
    slug,
    name: str(row.name, "Unknown upgrade"),
    description: optStr(row.description),
    category: optStr(row.category),
    cost: optNum(row.cost),
    effect: optStr(row.effect),
    requirements: strList(row.requirements),
  };
}

const upgrades = (Array.isArray(rawUpgrades) ? rawUpgrades : [])
  .map(normalizeUpgrade)
  .filter((entry) => entry.slug);

export function getAllUpgrades(): Upgrade[] {
  return upgrades;
}

export function getUpgradeBySlug(slug: string): Upgrade | undefined {
  return upgrades.find((entry) => entry.slug === slug);
}

export function getUpgradeById(id: string): Upgrade | undefined {
  return upgrades.find((entry) => entry.id === id);
}
