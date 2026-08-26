"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type FinderFish = {
  slug: string;
  name: string;
  nameZh?: string;
  sellPrice?: number | null;
  locations: string[];
  baitNames: string[];
  baitSlugs: string[];
  class?: string;
  bossType?: string;
};

export function FishFinder({
  fish,
  islands,
  baits,
}: {
  fish: FinderFish[];
  islands: { slug: string; name: string }[];
  baits: { slug: string; name: string }[];
}) {
  const [query, setQuery] = useState("");
  const [island, setIsland] = useState("");
  const [bait, setBait] = useState("");

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return fish.filter((entry) => {
      if (island && !entry.locations.includes(island)) return false;
      if (bait && !entry.baitSlugs.includes(bait)) return false;
      if (!needle) return true;
      const hay = [entry.name, entry.nameZh, entry.class, ...entry.baitNames]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    });
  }, [bait, fish, island, query]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-2xl border border-line bg-paper p-4 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="text-muted">Search fish</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name or bait..."
            className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 outline-none ring-teal focus:ring-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Island</span>
          <select
            value={island}
            onChange={(event) => setIsland(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2"
          >
            <option value="">All islands</option>
            {islands.map((entry) => (
              <option key={entry.slug} value={entry.slug}>
                {entry.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">Bait</span>
          <select
            value={bait}
            onChange={(event) => setBait(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2"
          >
            <option value="">All bait</option>
            {baits.map((entry) => (
              <option key={entry.slug} value={entry.slug}>
                {entry.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-sm text-muted">{rows.length} match{rows.length === 1 ? "" : "es"}.</p>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-paper">
        {rows.map((entry) => {
          const islandNames = entry.locations
            .map((slug) => islands.find((item) => item.slug === slug)?.name ?? slug)
            .join(", ");
          const href = entry.bossType && entry.bossType !== "none" ? `/bosses/${entry.slug}` : `/fish/${entry.slug}`;
          return (
            <li key={entry.slug}>
              <Link href={href} className="block px-4 py-3 hover:bg-sand/70">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-medium">{entry.name}</span>
                  <span className="text-sm text-muted">
                    {entry.sellPrice == null ? "" : `$${entry.sellPrice}`}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {[islandNames, entry.baitNames.join(", ")].filter(Boolean).join(" · ")}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
