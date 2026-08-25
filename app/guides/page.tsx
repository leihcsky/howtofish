import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAllGuides, getGuideCategories } from "@/lib/data/guides";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Guides",
  description:
    "How to Fish game guides: how to beat bosses, find bait, unlock islands, and make money.",
  path: "/guides",
});

export default function GuidesIndexPage() {
  const guides = getAllGuides();
  const categories = getGuideCategories();

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
        ]}
        title="Guides"
        description="How to beat bosses, find bait, unlock islands, and make money in the How to Fish game."
      />
      {categories.map((category) => (
        <section key={category}>
          <h2 className="text-lg font-semibold">{category}</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-paper">
            {guides
              .filter((guide) => guide.category === category)
              .map((guide) => (
                <li key={guide.id}>
                  <Link href={`/guides/${guide.slug}`} className="block px-4 py-4 hover:bg-sand/70">
                    <h3 className="font-semibold">{guide.title}</h3>
                    {guide.description ? (
                      <p className="mt-1 text-sm text-muted">{guide.description}</p>
                    ) : null}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
