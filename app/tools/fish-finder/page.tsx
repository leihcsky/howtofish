import { PageHeader } from "@/components/ui/PageHeader";
import { getAllBaits } from "@/lib/data/baits";
import { getJournalFish } from "@/lib/data/fish";
import { getAllIslands } from "@/lib/data/islands";
import { pageMetadata } from "@/lib/seo/metadata";
import { FishFinder } from "./FishFinder";

export const metadata = pageMetadata({
  title: "Fish Finder",
  description:
    "Find creatures in the How to Fish game by island and bait. Results link to full fish and boss pages.",
  path: "/tools/fish-finder",
});

export default function FishFinderPage() {
  const fish = getJournalFish().map((entry) => ({
    slug: entry.slug,
    name: entry.name,
    nameZh: entry.nameZh,
    sellPrice: entry.sellPrice,
    locations: entry.locations,
    baitNames: entry.baitNames,
    baitSlugs: entry.baitSlugs,
    class: entry.class,
    bossType: entry.bossType,
  }));
  const islands = getAllIslands().map((entry) => ({ slug: entry.slug, name: entry.name }));
  const baits = getAllBaits().map((entry) => ({ slug: entry.slug, name: entry.name }));

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Fish Finder", path: "/tools/fish-finder" },
        ]}
        title="Fish Finder"
        description="Choose an island and bait to see what you can catch."
      />
      <FishFinder fish={fish} islands={islands} baits={baits} />
    </div>
  );
}
