import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAllIslands } from "@/lib/data/islands";
import { isBoss } from "@/lib/data/fish";
import { baitsFoundOn, bossesFoundOn, fishFoundOn } from "@/lib/data/related";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Fish Locations",
  description: "Where to find each creature in the How to Fish game, grouped by island and bait table.",
  path: "/fish/locations",
});

export default function FishLocationsPage() {
  const islands = getAllIslands();

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Fish", path: "/fish" },
          { name: "Locations", path: "/fish/locations" },
        ]}
        title="Fish Locations"
        description="Where to find creatures in the How to Fish game, grouped by island and bait table."
      />
      <div className="space-y-8">
        {islands.map((island) => {
          const fish = fishFoundOn(island.slug).filter((entry) => !isBoss(entry));
          const bosses = bossesFoundOn(island.slug);
          const baits = baitsFoundOn(island.slug);
          return (
            <section key={island.slug} className="rounded-2xl border border-line bg-paper p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-semibold">
                  <Link href={`/islands/${island.slug}`} className="hover:text-teal-deep">
                    {island.name}
                  </Link>
                </h2>
                <p className="text-sm text-muted">Island {island.island}</p>
              </div>
              <p className="mt-3 text-sm font-medium text-muted">Fish</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {fish.map((entry) => (
                  <li key={entry.slug}>
                    <Link
                      href={`/fish/${entry.slug}`}
                      className="rounded-full border border-line px-3 py-1 text-sm hover:border-teal"
                    >
                      {entry.name}
                    </Link>
                  </li>
                ))}
              </ul>
              {bosses.length ? (
                <>
                  <p className="mt-4 text-sm font-medium text-muted">Bosses</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {bosses.map((entry) => (
                      <li key={entry.slug}>
                        <Link
                          href={`/bosses/${entry.slug}`}
                          className="rounded-full border border-line px-3 py-1 text-sm hover:border-teal"
                        >
                          {entry.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              {baits.length ? (
                <>
                  <p className="mt-4 text-sm font-medium text-muted">Bait</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {baits.map((entry) => (
                      <li key={entry.slug}>
                        <Link
                          href={`/bait/${entry.slug}`}
                          className="rounded-full border border-line px-3 py-1 text-sm hover:border-teal"
                        >
                          {entry.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
