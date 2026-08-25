import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { isBoss } from "@/lib/data/fish";
import { getAllIslands } from "@/lib/data/islands";
import { fishFoundOn, questsOn } from "@/lib/data/related";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Islands",
  description: "Island progression in the How to Fish game: unlock quests, bait, bosses, and the next hop.",
  path: "/islands",
});

export default function IslandsIndexPage() {
  const islands = getAllIslands();
  const rows = islands.map((entry) => ({
    id: entry.id,
    href: `/islands/${entry.slug}`,
    title: entry.name,
    searchText: [entry.name, String(entry.island)].join(" ").toLowerCase(),
    values: {
      island: String(entry.island),
      fish: String(fishFoundOn(entry.slug).filter((fish) => !isBoss(fish)).length),
      quests: String(questsOn(entry.slug).length),
    },
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Islands", path: "/islands" },
        ]}
        title="Islands"
        description="Island progression in the How to Fish game. Open an island for the unlock quest, bait, bosses, and the next hop."
      />
      <EntityBrowser
        rows={rows}
        columns={[
          { id: "title", label: "Island" },
          { id: "island", label: "No." },
          { id: "fish", label: "Fish listed" },
          { id: "quests", label: "Quests listed" },
        ]}
        searchPlaceholder="Search islands..."
        emptyLabel="No islands match that search."
      />
    </div>
  );
}
