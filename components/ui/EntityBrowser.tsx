"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type BrowserLink = {
  href: string;
  label: string;
};

export type BrowserRow = {
  id: string;
  href: string;
  title: string;
  searchText: string;
  values: Record<string, string>;
  valueLinks?: Record<string, BrowserLink[]>;
};

export type BrowserColumn = {
  id: string;
  label: string;
  sort?: boolean;
};

export type BrowserFilter = {
  id: string;
  label: string;
  allLabel: string;
  options: string[];
};

export function EntityBrowser({
  rows,
  columns,
  filters = [],
  searchPlaceholder,
  emptyLabel,
}: {
  rows: BrowserRow[];
  columns: BrowserColumn[];
  filters?: BrowserFilter[];
  searchPlaceholder: string;
  emptyLabel: string;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [sortKey, setSortKey] = useState(columns[0]?.id ?? "title");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = rows.filter((row) => {
      if (needle && !row.searchText.includes(needle)) return false;
      return filters.every((filter) => {
        const current = selected[filter.id];
        if (!current) return true;
        return row.values[filter.id] === current;
      });
    });

    const sorted = [...filtered].sort((a, b) => {
      const left = (sortKey === "title" ? a.title : a.values[sortKey] || a.title).toLowerCase();
      const right = (sortKey === "title" ? b.title : b.values[sortKey] || b.title).toLowerCase();
      if (left < right) return sortDir === "asc" ? -1 : 1;
      if (left > right) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [filters, query, rows, selected, sortDir, sortKey]);

  function toggleSort(columnId: string) {
    if (sortKey === columnId) {
      setSortDir((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(columnId);
    setSortDir("asc");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-xl border border-line bg-paper px-4 py-2.5 outline-none ring-teal focus:ring-2 lg:max-w-md"
        />
        {filters.map((filter) => (
          <select
            key={filter.id}
            value={selected[filter.id] ?? ""}
            onChange={(event) =>
              setSelected((current) => ({ ...current, [filter.id]: event.target.value }))
            }
            className="rounded-xl border border-line bg-paper px-3 py-2.5"
            aria-label={filter.label}
          >
            <option value="">{filter.allLabel}</option>
            {filter.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ))}
      </div>

      <p className="text-sm text-muted">{visible.length} results</p>

      <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line bg-sand/80 text-muted">
            <tr>
              {columns.map((column) => (
                <th key={column.id} className="px-4 py-3 font-medium">
                  {column.sort === false ? (
                    column.label
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleSort(column.id)}
                      className="hover:text-ink"
                    >
                      {column.label}
                      {sortKey === column.id ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className="border-b border-line/70 last:border-0 hover:bg-sand/60">
                {columns.map((column, index) => (
                  <td key={column.id} className="px-4 py-3">
                    {index === 0 ? (
                      <Link
                        href={row.href}
                        className="font-medium text-teal-deep underline decoration-teal/40 underline-offset-2 hover:decoration-teal"
                      >
                        {row.title}
                      </Link>
                    ) : row.valueLinks?.[column.id]?.length ? (
                      <span>
                        {row.valueLinks[column.id].map((link, linkIndex) => (
                          <span key={link.href}>
                            {linkIndex > 0 ? <span className="text-muted">, </span> : null}
                            <Link
                              href={link.href}
                              className="text-teal-deep underline decoration-teal/40 underline-offset-2 hover:decoration-teal"
                            >
                              {link.label}
                            </Link>
                          </span>
                        ))}
                      </span>
                    ) : (
                      row.values[column.id] || "—"
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {!visible.length ? (
              <tr>
                <td className="px-4 py-8 text-muted" colSpan={columns.length}>
                  {emptyLabel}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
