import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { DetailSection, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import { getAllItems, getItemBySlug } from "@/lib/data/items";
import { fishLinks, guideLinks, guidesForItem, islandLinks } from "@/lib/data/related";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getAllItems().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/items/[slug]">) {
  const { slug } = await params;
  const item = getItemBySlug(slug);
  if (!item) return {};
  return pageMetadata({
    title: item.name,
    description: item.description || `How to get ${item.name} in the How to Fish game.`,
    path: `/items/${item.slug}`,
  });
}

export default async function ItemDetailPage({ params }: PageProps<"/items/[slug]">) {
  const { slug } = await params;
  const item = getItemBySlug(slug);
  if (!item) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Items", path: "/items" },
    { name: item.name, path: `/items/${item.slug}` },
  ];

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHeader
        crumbs={crumbs}
        title={item.name}
        description={item.description}
        actions={item.category ? <Badge>{item.category}</Badge> : null}
      />
      <StatGrid
        stats={[
          { label: "Category", value: item.category },
          { label: "Chinese name", value: item.nameZh },
          { label: "Cost", value: item.cost },
          { label: "Sell price", value: item.sellPrice },
        ]}
      />
      <DetailSection title={`About ${item.name}`}>
        <Paragraphs text={item.description} />
      </DetailSection>
      <RelatedGroup title="Found On" links={islandLinks(item.locations)} />
      <RelatedGroup title="Related Fish" links={fishLinks(item.relatedFish)} />
      <RelatedGroup
        title="Related Guides"
        links={guideLinks(guidesForItem(item.slug).map((guide) => guide.slug))}
      />
    </article>
  );
}
