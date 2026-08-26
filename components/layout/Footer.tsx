import Link from "next/link";
import { getGameVersion } from "@/lib/data/version";
import { LEGAL_NAV, NAV, SITE_NAME } from "@/lib/site";

export function Footer() {
  const version = getGameVersion();

  return (
    <footer className="mt-auto border-t border-line bg-lagoon-950 text-foam">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="font-semibold">{SITE_NAME}</p>
          <p className="mt-2 text-sm text-foam/70">
            Help for the How to Fish game on Steam. Not affiliated with Dazed Games.
          </p>
          <p className="mt-3 text-sm text-sun">
            Data last updated for game version {version.version}.
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-sun">Database</p>
          <ul className="mt-3 space-y-2 text-sm">
            {NAV.database.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-sun">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium text-sun">Help</p>
          <ul className="mt-3 space-y-2 text-sm">
            {NAV.tools.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-sun">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/guides" className="hover:text-sun">
                Guides
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap gap-x-4 gap-y-2 border-t border-foam/10 px-4 py-4 text-sm text-foam/80">
        {LEGAL_NAV.map((item) => (
          <Link key={item.href} href={item.href} className="hover:text-sun">
            {item.label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
