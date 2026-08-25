import Link from "next/link";
import { SearchForm } from "@/components/search/SearchForm";
import { Logo } from "@/components/layout/Logo";
import { MobileNav } from "@/components/layout/MobileNav";
import { NAV } from "@/lib/site";

function ChevronDown() {
  return (
    <svg
      viewBox="0 0 12 12"
      className="size-3.5 shrink-0 opacity-80 transition duration-150 group-hover:rotate-180 group-focus-within:rotate-180"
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
  );
}

function NavMenu({
  label,
  items,
}: {
  label: string;
  items: readonly { href: string; label: string }[];
}) {
  return (
    <div className="group relative">
      <button
        type="button"
        className="inline-flex items-center gap-1.5 py-2 font-medium hover:text-sun"
        aria-haspopup="menu"
      >
        {label}
        <ChevronDown />
      </button>
      <div className="invisible absolute left-0 top-full z-20 min-w-48 pt-1 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="rounded-xl border border-lagoon-800 bg-lagoon-900 p-1.5 shadow-lg">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-lg px-3 py-2.5 font-medium hover:bg-lagoon-800 hover:text-sun"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Header() {
  return (
    <header className="relative border-b border-black/10 bg-lagoon-950 text-foam">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Logo />
        <nav className="hidden items-center gap-6 text-base lg:flex">
          <NavMenu label="Database" items={NAV.database} />
          <NavMenu label="Tools" items={NAV.tools} />
          <Link href="/guides" className="py-2 font-medium hover:text-sun">
            Guides
          </Link>
          <Link href="/about" className="py-2 font-medium hover:text-sun">
            About
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden w-72 md:block">
            <SearchForm />
          </div>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
