import Link from "next/link";
import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAllItems } from "@/lib/data/items";
import { uniqueStrings } from "@/lib/format";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Trophies",
  description:
    "Quest trophies and pickups in the How to Fish game, such as fins, shells, and skeletons. Bait is under Bait. Weapons are under Weapons.",
  path: "/items",
  index: false,
});

export default function ItemsIndexPage() {
  const items = getAllItems();
  const rows = items.map((entry) => ({
    id: entry.id,
    href: `/items/${entry.slug}`,
    title: entry.name,
    searchText: [entry.name, entry.nameZh, entry.category, entry.description]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
    values: {
      category: entry.category ?? "",
      value: entry.sellPrice == null ? (entry.cost == null ? "" : String(entry.cost)) : String(entry.sellPrice),
    },
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Trophies", path: "/items" },
        ]}
        title="Trophies"
        description="Fins, shells, skeletons, and a few pickups. These are not bait or weapons. Keep quest trophies until the NPC takes them."
        actions={
          <Link href="/bait" className="text-sm text-teal-deep hover:underline">
            Bait
          </Link>
        }
      />
      <EntityBrowser
        rows={rows}
        columns={[
          { id: "title", label: "Name" },
          { id: "category", label: "Category" },
          { id: "value", label: "Value" },
        ]}
        filters={[
          {
            id: "category",
            label: "Category",
            allLabel: "All Categories",
            options: uniqueStrings(items.map((entry) => entry.category)),
          },
        ]}
        searchPlaceholder="Search trophies..."
        emptyLabel="No trophies match those filters."
      />
    </div>
  );
}
