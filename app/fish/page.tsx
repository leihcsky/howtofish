import Link from "next/link";
import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCatalogFish } from "@/lib/data/fish";
import { getAllIslands } from "@/lib/data/islands";
import { uniqueStrings } from "@/lib/format";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Fish Database",
  description:
    "Search every creature in the How to Fish game by name, class, and island. Catch tables come from extracted bait weights.",
  path: "/fish",
});

export default function FishIndexPage() {
  const fish = getCatalogFish();
  const islands = getAllIslands();

  const rows = fish.map((entry) => {
    const locationNames = entry.locations
      .map((slug) => islands.find((island) => island.slug === slug)?.name ?? slug)
      .join(", ");
    return {
      id: entry.id,
      href: `/fish/${entry.slug}`,
      title: entry.name,
      searchText: [
        entry.name,
        entry.nameZh,
        entry.class,
        entry.bossType,
        locationNames,
        ...entry.baitNames,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      values: {
        class: entry.class ?? "",
        value: entry.sellPrice == null ? "" : String(entry.sellPrice),
        location: locationNames,
      },
    };
  });

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Fish", path: "/fish" },
        ]}
        title="Fish Database"
        description="Creatures in the How to Fish game. Use Fish Locations for island grouping, or the Fish Finder to filter by bait."
        actions={
          <p className="text-sm">
            <Link href="/fish/locations" className="text-teal-deep hover:underline">
              Fish Locations
            </Link>
            {" · "}
            <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
              Fish Finder
            </Link>
          </p>
        }
      />
      <EntityBrowser
        rows={rows}
        columns={[
          { id: "title", label: "Fish" },
          { id: "class", label: "Class" },
          { id: "value", label: "Sell price" },
          { id: "location", label: "Location" },
        ]}
        filters={[
          {
            id: "class",
            label: "Class",
            allLabel: "All Classes",
            options: uniqueStrings(fish.map((entry) => entry.class)),
          },
          {
            id: "location",
            label: "Location",
            allLabel: "All Locations",
            options: uniqueStrings(rows.map((row) => row.values.location)),
          },
        ]}
        searchPlaceholder="Search fish..."
        emptyLabel="No fish match those filters."
      />
    </div>
  );
}
