import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAllIslands } from "@/lib/data/islands";
import { getAllQuests } from "@/lib/data/quests";
import { uniqueStrings } from "@/lib/format";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Quests",
  description: "NPC quests in the How to Fish game, including bait, unlock, and money types.",
  path: "/quests",
  index: false,
});

export default function QuestsIndexPage() {
  const quests = getAllQuests();
  const islands = getAllIslands();
  const rows = quests.map((entry) => {
    const location =
      islands.find((island) => island.slug === entry.location)?.name ?? entry.location ?? "";
    return {
      id: entry.id,
      href: `/quests/${entry.slug}`,
      title: entry.name,
      searchText: [entry.name, entry.internalName, entry.type, location]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      values: {
        location,
        type: entry.type ?? "",
      },
    };
  });

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Quests", path: "/quests" },
        ]}
        title="Quests"
        description="NPC quests in the How to Fish game. Unresolved path assets stay listed as dumped."
      />
      <EntityBrowser
        rows={rows}
        columns={[
          { id: "title", label: "Quest" },
          { id: "location", label: "Location" },
          { id: "type", label: "Type" },
        ]}
        filters={[
          {
            id: "location",
            label: "Location",
            allLabel: "All Locations",
            options: uniqueStrings(rows.map((row) => row.values.location)),
          },
        ]}
        searchPlaceholder="Search quests..."
        emptyLabel="No quests match those filters."
      />
    </div>
  );
}
