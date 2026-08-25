import { notFound } from "next/navigation";
import Link from "next/link";
import { CollectButton } from "@/components/tracker/CollectButton";
import { Badge, rarityTone } from "@/components/ui/Badge";
import { BulletList, DetailSection, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import { getCatalogFish, getFishBySlug, getFishCatchSummary, isBoss } from "@/lib/data/fish";
import {
  baitLinks,
  fishLinks,
  guideLinks,
  guidesForFish,
  islandLinks,
  questLinks,
  questsForFish,
  relatedFishFor,
} from "@/lib/data/related";
import { DRIP_CHANCE } from "@/lib/data/derive";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { displayValue, hasValue } from "@/lib/format";

export function generateStaticParams() {
  return getCatalogFish().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/fish/[slug]">) {
  const { slug } = await params;
  const fish = getFishBySlug(slug);
  if (!fish || isBoss(fish)) return {};
  return pageMetadata({
    title: fish.name,
    description:
      getFishCatchSummary(fish) ||
      `How to catch ${fish.name} in the How to Fish game, including locations and bait.`,
    path: `/fish/${fish.slug}`,
  });
}

export default async function FishDetailPage({ params }: PageProps<"/fish/[slug]">) {
  const { slug } = await params;
  const fish = getFishBySlug(slug);
  if (!fish || isBoss(fish)) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Fish", path: "/fish" },
    { name: fish.name, path: `/fish/${fish.slug}` },
  ];

  const related = relatedFishFor(fish);
  const badge = fish.bossType && fish.bossType !== "none" ? fish.bossType : fish.class;

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHeader
        crumbs={crumbs}
        title={fish.name}
        description={fish.nameZh}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {badge ? <Badge tone={rarityTone(badge)}>{badge}</Badge> : null}
            <CollectButton fishId={fish.id} name={fish.name} />
          </div>
        }
      />

      <StatGrid
        stats={[
          { label: "Class", value: fish.class },
          { label: "Boss type", value: fish.bossType === "none" ? undefined : fish.bossType },
          { label: "Sell price", value: fish.sellPrice },
          { label: "Weight", value: fish.baseWeight },
          { label: "HP", value: fish.maxHp },
          { label: "Rod", value: fish.rod },
          { label: "Bait", value: fish.baitNames },
          { label: "Drip chance", value: `${Math.round(DRIP_CHANCE * 100)}%` },
        ]}
      />

      <DetailSection title={`How to Catch ${fish.name}`}>
        <Paragraphs
          text={
            getFishCatchSummary(fish) ||
            `No bait table for ${fish.name}. Use class and location below.`
          }
        />
      </DetailSection>

      <DetailSection title={`Where to Find ${fish.name}`}>
        <Paragraphs
          text={
            hasValue(fish.locations)
              ? `${fish.name} is listed on ${displayValue(fish.locations)}.`
              : undefined
          }
        />
      </DetailSection>

      <DetailSection title="Catch table">
        <BulletList
          items={fish.caughtWith.map((entry) => `${entry.bait} — ${(entry.chance * 100).toFixed(1)}%`)}
        />
      </DetailSection>

      <RelatedGroup title="Found On" links={islandLinks(fish.locations)} />
      <RelatedGroup title="Related Bait" links={baitLinks(fish.baitSlugs)} />
      <RelatedGroup title="Related Quests" links={questLinks(questsForFish(fish))} />
      <RelatedGroup
        title="Related Guides"
        links={guideLinks(guidesForFish(fish.slug).map((guide) => guide.slug))}
      />
      <RelatedGroup
        title="Related Fish"
        links={fishLinks(related.map((entry) => entry.slug))}
      />

      <p className="text-sm text-muted">
        <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
          Fish Finder
        </Link>
        {" · "}
        <Link href="/fish" className="text-teal-deep hover:underline">
          Fish Database
        </Link>
        {" · "}
        <Link href="/fish/locations" className="text-teal-deep hover:underline">
          Fish Locations
        </Link>
      </p>
    </article>
  );
}
