import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { BulletList, DetailSection, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import { baitKindLabel, getAllBaits, getBaitBySlug } from "@/lib/data/baits";
import { fishLinks, guideLinks, guidesForBait, islandLinks } from "@/lib/data/related";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getAllBaits().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/bait/[slug]">) {
  const { slug } = await params;
  const bait = getBaitBySlug(slug);
  if (!bait) return {};
  return pageMetadata({
    title: bait.name,
    description:
      bait.description || `How to use ${bait.name} in the How to Fish game, including catch table and island.`,
    path: `/bait/${bait.slug}`,
  });
}

export default async function BaitDetailPage({ params }: PageProps<"/bait/[slug]">) {
  const { slug } = await params;
  const bait = getBaitBySlug(slug);
  if (!bait) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Bait", path: "/bait" },
    { name: bait.name, path: `/bait/${bait.slug}` },
  ];

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHeader
        crumbs={crumbs}
        title={bait.name}
        description={bait.description}
        actions={<Badge>{baitKindLabel(bait)}</Badge>}
      />
      <StatGrid
        stats={[
          { label: "Chinese name", value: bait.nameZh },
          { label: "Cost", value: bait.cost },
          { label: "Island", value: bait.island },
          { label: "Lost on catch", value: bait.lostOnBaitChance },
          { label: "Catch time", value: bait.catchTimeMin != null && bait.catchTimeMax != null ? `${bait.catchTimeMin}–${bait.catchTimeMax}s` : undefined },
          { label: "Requires reeling", value: bait.requireReeling == null ? undefined : bait.requireReeling ? "Yes" : "No" },
        ]}
      />
      <DetailSection title="Catch table">
        <BulletList
          items={bait.lootTable.map((entry) => {
            const pct =
              typeof entry.chance === "number" ? `${(entry.chance * 100).toFixed(1)}%` : "";
            return [entry.fish ?? entry.fishable, pct].filter(Boolean).join(" — ");
          })}
        />
      </DetailSection>
      {bait.descriptionZh ? (
        <DetailSection title="Chinese description">
          <Paragraphs text={bait.descriptionZh} />
        </DetailSection>
      ) : null}
      <RelatedGroup title="Found On" links={islandLinks(bait.locations)} />
      <RelatedGroup title="Fish caught" links={fishLinks(bait.relatedFish)} />
      <RelatedGroup
        title="Related Guides"
        links={guideLinks(guidesForBait(bait.slug).map((guide) => guide.slug))}
      />
      <p className="text-sm text-muted">
        Looking for another fish?{" "}
        <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
          Use the Fish Finder
        </Link>
        .
      </p>
    </article>
  );
}
