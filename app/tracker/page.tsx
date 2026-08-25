import { PageHeader } from "@/components/ui/PageHeader";
import { TrackerClient } from "@/components/tracker/TrackerClient";
import { getJournalFish } from "@/lib/data/fish";
import { getAllIslands } from "@/lib/data/islands";
import { fishHref } from "@/lib/data/related";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Fish Tracker",
  description:
    "Mark How to Fish game creatures as collected. Progress is stored in this browser with localStorage.",
  path: "/tracker",
});

export default function TrackerPage() {
  const islands = getAllIslands();
  const fish = getJournalFish().map((entry) => ({
    id: entry.id,
    slug: entry.slug,
    href: fishHref(entry),
    name: entry.name,
    rarity: entry.bossType && entry.bossType !== "none" ? entry.bossType : entry.class,
    locations: entry.locations.map(
      (slug) => islands.find((island) => island.slug === slug)?.name ?? slug,
    ),
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Fish Tracker", path: "/tracker" },
        ]}
        title="Fish Tracker"
        description="Check off collected How to Fish game creatures. The list stays in this browser."
      />
      <TrackerClient fish={fish} />
    </div>
  );
}
