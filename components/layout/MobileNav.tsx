"use client";

import Link from "next/link";
import { useState } from "react";
import { SearchForm } from "@/components/search/SearchForm";
import { NAV } from "@/lib/site";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="inline-flex items-center gap-1.5 rounded-lg border border-foam/20 px-3 py-2 text-base font-medium"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
      >
        Menu
        <svg
          viewBox="0 0 12 12"
          className={`size-3.5 shrink-0 opacity-80 transition duration-150 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <path
            d="M2.25 4.25 6 8l3.75-3.75"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open ? (
        <div className="absolute left-0 right-0 top-[64px] z-30 border-b border-black/10 bg-lagoon-950 p-5">
          <div className="mb-5 md:hidden">
            <SearchForm />
          </div>
          <div className="grid gap-5 text-base">
            <div>
              <p className="mb-2 text-sm font-medium text-sun">Database</p>
              <div className="grid gap-1">
                {NAV.database.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg py-1.5 font-medium hover:text-sun"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-sun">Tools</p>
              <div className="grid gap-1">
                {NAV.tools.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg py-1.5 font-medium hover:text-sun"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <Link
              href="/guides"
              className="font-medium hover:text-sun"
              onClick={() => setOpen(false)}
            >
              Guides
            </Link>
            <Link href="/about" className="font-medium hover:text-sun" onClick={() => setOpen(false)}>
              About
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
