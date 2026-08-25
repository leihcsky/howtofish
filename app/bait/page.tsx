import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAllBaits } from "@/lib/data/baits";
import { getAllIslands } from "@/lib/data/islands";
import { uniqueStrings } from "@/lib/format";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Bait Database",
  description:
    "Every bait and lure in the How to Fish game, with island, cost, and catch tables from the game dump.",
  path: "/bait",
});

export default function BaitIndexPage() {
  const baits = getAllBaits();
  const islands = getAllIslands();
  const rows = baits.map((entry) => {
    const location =
      islands.find((island) => island.island === entry.island)?.name ?? "";
    return {
      id: entry.id,
      href: `/bait/${entry.slug}`,
      title: entry.name,
      searchText: [entry.name, entry.nameZh, entry.description, location]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      values: {
        location,
        cost: entry.cost == null ? "" : String(entry.cost),
      },
    };
  });

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Bait", path: "/bait" },
        ]}
        title="Bait Database"
        description="Lures and baits in the How to Fish game. Open any entry for the loot table."
      />
      <EntityBrowser
        rows={rows}
        columns={[
          { id: "title", label: "Bait" },
          { id: "location", label: "Island" },
          { id: "cost", label: "Cost" },
        ]}
        filters={[
          {
            id: "location",
            label: "Island",
            allLabel: "All Islands",
            options: uniqueStrings(rows.map((row) => row.values.location)),
          },
        ]}
        searchPlaceholder="Search bait..."
        emptyLabel="No bait matches those filters."
      />
    </div>
  );
}
