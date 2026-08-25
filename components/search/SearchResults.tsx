"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SEARCH_TYPE_LABELS, searchIndex } from "@/lib/search";
import type { SearchHit } from "@/types/game";

export function SearchResults({
  initialQuery,
  index,
}: {
  initialQuery: string;
  index: SearchHit[];
}) {
  const [query, setQuery] = useState(initialQuery);
  const results = useMemo(() => searchIndex(query, index), [index, query]);

  const grouped = SEARCH_TYPE_LABELS;
  const types = Object.keys(grouped) as SearchHit["type"][];

  return (
    <div className="space-y-8">
      <form
        onSubmit={(event) => event.preventDefault()}
        className="flex w-full gap-2"
      >
        <label className="sr-only" htmlFor="search-results">
          Search the How to Fish game
        </label>
        <input
          id="search-results"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search the How to Fish game..."
          className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-lg outline-none ring-teal focus:ring-2"
        />
      </form>

      {!query.trim() ? (
        <p className="text-muted">Type a fish, bait, boss, island, weapon, or guide name.</p>
      ) : results.length === 0 ? (
        <p className="text-muted">No results for “{query}”.</p>
      ) : (
        types.map((type) => {
          const hits = results.filter((hit) => hit.type === type);
          if (!hits.length) return null;
          return (
            <section key={type}>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
                {SEARCH_TYPE_LABELS[type]}
              </h2>
              <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-paper">
                {hits.map((hit) => (
                  <li key={hit.id}>
                    <Link href={hit.href} className="block px-4 py-3 hover:bg-sand/70">
                      <div className="font-medium">{hit.name}</div>
                      {hit.description ? (
                        <p className="mt-1 line-clamp-2 text-sm text-muted">
                          {hit.description}
                        </p>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
