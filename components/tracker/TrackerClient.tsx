"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useFishTracker } from "@/components/tracker/useFishTracker";

type TrackerFish = {
  id: string;
  slug: string;
  href: string;
  name: string;
  rarity?: string;
  locations?: string[];
};

export function TrackerClient({ fish }: { fish: TrackerFish[] }) {
  const { collected, ready, toggle, isCollected } = useFishTracker();
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return fish.filter((entry) =>
      needle ? `${entry.name} ${entry.rarity ?? ""}`.toLowerCase().includes(needle) : true,
    );
  }, [fish, query]);

  const total = fish.length;
  const count = ready ? collected.filter((id) => fish.some((entry) => entry.id === id)).length : 0;
  const percent = total ? ((count / total) * 100).toFixed(2) : "0.00";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-line bg-paper p-5">
        <p className="text-sm uppercase tracking-wide text-muted">Collected</p>
        <p className="mt-1 text-3xl font-semibold">
          {ready ? `${count} / ${total}` : `— / ${total}`}
        </p>
        <p className="mt-1 text-muted">{ready ? `${percent}%` : "Loading tracker…"}</p>
      </div>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search fish..."
        className="w-full rounded-xl border border-line bg-paper px-4 py-2.5 outline-none ring-teal focus:ring-2 md:max-w-md"
      />

      <ul className="divide-y divide-line rounded-2xl border border-line bg-paper">
        {visible.map((entry) => (
          <li key={entry.id} className="flex items-center gap-3 px-4 py-3">
            <input
              id={`track-${entry.id}`}
              type="checkbox"
              checked={ready && isCollected(entry.id)}
              onChange={() => toggle(entry.id)}
              className="size-4 accent-teal"
            />
            <label htmlFor={`track-${entry.id}`} className="flex-1">
              <Link href={entry.href} className="font-medium hover:text-teal-deep">
                {entry.name}
              </Link>
              <div className="text-sm text-muted">
                {[entry.rarity, entry.locations?.join(", ")].filter(Boolean).join(" · ")}
              </div>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
