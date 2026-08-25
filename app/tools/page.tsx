import { CardLink } from "@/components/ui/CardLink";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Tools",
  description: "Find what you can catch in the How to Fish game. Pick an island and a bait.",
  path: "/tools",
});

export default function ToolsIndexPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
        ]}
        title="Tools"
        description="Pick an island and a bait to see what you can catch."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <CardLink
          href="/tools/fish-finder"
          title="Fish Finder"
          description="Choose an island and bait, then see what can show up."
        />
        <CardLink
          href="/fish/locations"
          title="Fish by island"
          description="Every fish listed under the island where you catch it."
        />
        <CardLink
          href="/tracker"
          title="Collection Tracker"
          description="Check off fish you have already caught. Saved only in this browser."
        />
      </div>
    </div>
  );
}
