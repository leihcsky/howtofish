import type { MetadataRoute } from "next";
import { getAllBaits } from "@/lib/data/baits";
import { getCatalogFish, getBosses } from "@/lib/data/fish";
import { getAllGuides } from "@/lib/data/guides";
import { getAllIslands } from "@/lib/data/islands";
import { getAllWeapons } from "@/lib/data/weapons";
import { canonicalUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPaths = [
    "",
    "/fish",
    "/fish/locations",
    "/bait",
    "/bosses",
    "/weapons",
    "/islands",
    "/guides",
    "/tools",
    "/tools/fish-finder",
    "/tracker",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ];

  const entityPaths = [
    ...getCatalogFish().map((entry) => `/fish/${entry.slug}`),
    ...getAllBaits().map((entry) => `/bait/${entry.slug}`),
    ...getBosses().map((entry) => `/bosses/${entry.slug}`),
    ...getAllWeapons().map((entry) => `/weapons/${entry.slug}`),
    ...getAllIslands().map((entry) => `/islands/${entry.slug}`),
    ...getAllGuides().map((entry) => `/guides/${entry.slug}`),
  ];

  return [...staticPaths, ...entityPaths].map((path) => ({
    url: canonicalUrl(path || "/"),
    lastModified: now,
  }));
}
