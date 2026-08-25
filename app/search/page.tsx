import { PageHeader } from "@/components/ui/PageHeader";
import { SearchResults } from "@/components/search/SearchResults";
import { getSearchIndex } from "@/lib/search";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Search",
  description: "Search fish, bait, bosses, islands, weapons, and guides for the How to Fish game.",
  path: "/search",
  index: false,
});

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const resolved = await searchParams;
  const q = typeof resolved.q === "string" ? resolved.q : "";

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Search", path: "/search" },
        ]}
        title="Search the How to Fish game"
        description="Search fish, bait, bosses, islands, weapons, and problem guides."
      />
      <SearchResults initialQuery={q} index={getSearchIndex()} />
    </div>
  );
}
