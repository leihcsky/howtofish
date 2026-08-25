import Link from "next/link";
import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAllWeapons } from "@/lib/data/weapons";
import { uniqueStrings } from "@/lib/format";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Weapons Database",
  description: "Weapons, melee, explosives and the crab rod in the How to Fish game.",
  path: "/weapons",
});

export default function WeaponsIndexPage() {
  const weapons = getAllWeapons();
  const rows = weapons.map((entry) => ({
    id: entry.id,
    href: `/weapons/${entry.slug}`,
    title: entry.name,
    searchText: [entry.name, entry.nameZh, entry.class].filter(Boolean).join(" ").toLowerCase(),
    values: {
      class: entry.class ?? "",
      damage: entry.baseDamage == null ? "" : String(entry.baseDamage),
      cost: entry.cost == null ? "" : String(entry.cost),
    },
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Weapons", path: "/weapons" },
        ]}
        title="Weapons Database"
        description="Weapons in the How to Fish game. Match cost, RPM, and HP to the boss you are fighting."
        actions={
          <Link href="/guides/best-weapons-for-bosses" className="text-sm text-teal-deep hover:underline">
            Best weapons for bosses
          </Link>
        }
      />
      <EntityBrowser
        rows={rows}
        columns={[
          { id: "title", label: "Weapon" },
          { id: "class", label: "Class" },
          { id: "damage", label: "Damage" },
          { id: "cost", label: "Cost" },
        ]}
        filters={[
          {
            id: "class",
            label: "Class",
            allLabel: "All Classes",
            options: uniqueStrings(weapons.map((entry) => entry.class)),
          },
        ]}
        searchPlaceholder="Search weapons..."
        emptyLabel="No weapons match those filters."
      />
    </div>
  );
}
