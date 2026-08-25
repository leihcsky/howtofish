import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { getBosses } from "@/lib/data/fish";
import { getAllIslands } from "@/lib/data/islands";
import { uniqueStrings } from "@/lib/format";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Bosses",
  description:
    "Mini-bosses and bosses in the How to Fish game, including location, bait, HP, and beat guides.",
  path: "/bosses",
});

export default function BossesIndexPage() {
  const bosses = getBosses();
  const islands = getAllIslands();
  const rows = bosses.map((entry) => {
    const locationNames = entry.locations
      .map((slug) => islands.find((island) => island.slug === slug)?.name ?? slug)
      .join(", ");
    return {
      id: entry.id,
      href: `/bosses/${entry.slug}`,
      title: entry.name,
      searchText: [entry.name, entry.nameZh, entry.bossType, locationNames, ...entry.baitNames]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      values: {
        type: entry.bossType ?? "",
        hp: entry.maxHp == null ? "" : String(entry.maxHp),
        location: locationNames,
      },
    };
  });

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Bosses", path: "/bosses" },
        ]}
        title="Boss Database"
        description="Mini-bosses and island bosses in the How to Fish game. Each page links the bait, HP, and related beat guides."
      />
      <EntityBrowser
        rows={rows}
        columns={[
          { id: "title", label: "Boss" },
          { id: "type", label: "Type" },
          { id: "hp", label: "HP" },
          { id: "location", label: "Location" },
        ]}
        filters={[
          {
            id: "type",
            label: "Type",
            allLabel: "All Types",
            options: uniqueStrings(bosses.map((entry) => entry.bossType)),
          },
          {
            id: "location",
            label: "Location",
            allLabel: "All Locations",
            options: uniqueStrings(rows.map((row) => row.values.location)),
          },
        ]}
        searchPlaceholder="Search bosses..."
        emptyLabel="No bosses match those filters."
      />
    </div>
  );
}
