import type { Guide } from "@/types/game";
import rawGuides from "@/data/guides.json";
import {
  asRecord,
  extras,
  optBool,
  optStr,
  str,
  strList,
} from "@/lib/data/normalize";

const KNOWN_KEYS = [
  "id",
  "slug",
  "title",
  "description",
  "body",
  "category",
  "relatedFish",
  "relatedItems",
  "relatedQuests",
  "relatedIslands",
  "updatedAt",
  "source",
  "verified",
  "gameVersion",
];

export function normalizeGuide(input: unknown): Guide {
  const row = asRecord(input);
  return {
    ...extras(row, KNOWN_KEYS),
    id: str(row.id),
    slug: str(row.slug),
    title: str(row.title, "Untitled guide"),
    description: optStr(row.description),
    body: optStr(row.body),
    category: optStr(row.category),
    relatedFish: strList(row.relatedFish),
    relatedItems: strList(row.relatedItems),
    relatedQuests: strList(row.relatedQuests),
    relatedIslands: strList(row.relatedIslands),
    updatedAt: optStr(row.updatedAt),
    source: optStr(row.source) as Guide["source"],
    verified: optBool(row.verified),
    gameVersion: optStr(row.gameVersion),
  };
}

const guides = (Array.isArray(rawGuides) ? rawGuides : [])
  .map(normalizeGuide)
  .filter((entry) => entry.id && entry.slug);

export function getAllGuides(): Guide[] {
  return guides;
}

export function getGuideBySlug(slug: string): Guide | undefined {
  return guides.find((entry) => entry.slug === slug);
}

export function getGuideById(id: string): Guide | undefined {
  return guides.find((entry) => entry.id === id);
}

export const GUIDE_CATEGORY_ORDER = [
  "Progression",
  "Fishing",
  "Boss",
  "Weapons",
  "Money",
] as const;

export function getGuideCategories(): string[] {
  const present = new Set(
    guides.map((entry) => entry.category).filter((value): value is string => Boolean(value)),
  );
  const ordered = GUIDE_CATEGORY_ORDER.filter((category) => present.has(category));
  const extras = [...present].filter(
    (category) => !GUIDE_CATEGORY_ORDER.includes(category as (typeof GUIDE_CATEGORY_ORDER)[number]),
  );
  return [...ordered, ...extras.sort()];
}
