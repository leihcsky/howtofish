import { notFound } from "next/navigation";
import Link from "next/link";
import { DetailSection, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { isBoss } from "@/lib/data/fish";
import {
  adjacentIslands,
  baitLinks,
  baitsFoundOn,
  bossLinks,
  bossesFoundOn,
  fishFoundOn,
  fishLinks,
  guideLinks,
  guidesForIsland,
  questLinks,
  questsOn,
  unlockQuestFor,
} from "@/lib/data/related";
import { getAllIslands, getIslandBySlug } from "@/lib/data/islands";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getAllIslands().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/islands/[slug]">) {
  const { slug } = await params;
  const island = getIslandBySlug(slug);
  if (!island) return {};
  return pageMetadata({
    title: island.name,
    description: `How to unlock ${island.name} in the How to Fish game, plus fish, bait, bosses and quests.`,
    path: `/islands/${island.slug}`,
  });
}

export default async function IslandDetailPage({ params }: PageProps<"/islands/[slug]">) {
  const { slug } = await params;
  const island = getIslandBySlug(slug);
  if (!island) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Islands", path: "/islands" },
    { name: island.name, path: `/islands/${island.slug}` },
  ];

  const unlock = unlockQuestFor(island);
  const { prev, next } = adjacentIslands(island);
  const bosses = bossesFoundOn(island.slug);
  const baits = baitsFoundOn(island.slug);
  const fish = fishFoundOn(island.slug).filter((entry) => !isBoss(entry));
  const quests = questsOn(island.slug);

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHeader
        crumbs={crumbs}
        title={island.name}
        description={`Island ${island.island} in bait and quest data.`}
      />
      <DetailSection title={`How to Unlock ${island.name}`}>
        <Paragraphs
          text={
            unlock
              ? `Progression data lists ${unlock.name} (${unlock.internalName}) as unlocking this island.`
              : island.island === 1
                ? "This is the starting island. No unlock quest is required."
                : `No islandToUnlock quest points at island ${island.island} in the dump.`
          }
        />
      </DetailSection>
      <RelatedGroup title="Required quest" links={questLinks(unlock ? [unlock.slug] : [])} />
      <RelatedGroup title="Bosses" links={bossLinks(bosses.map((entry) => entry.slug))} />
      <RelatedGroup title="Available bait" links={baitLinks(baits.map((entry) => entry.slug))} />
      <RelatedGroup title="Available fish" links={fishLinks(fish.map((entry) => entry.slug))} />
      <RelatedGroup title="Quests on this island" links={questLinks(quests.map((entry) => entry.slug))} />
      <DetailSection title="Next island">
        {next ? (
          <p>
            <Link href={`/islands/${next.slug}`} className="text-teal-deep hover:underline">
              {next.name}
            </Link>
          </p>
        ) : (
          <Paragraphs text="This is the last numbered island in the dump." />
        )}
        {prev ? (
          <p className="mt-2 text-sm text-muted">
            Previous:{" "}
            <Link href={`/islands/${prev.slug}`} className="text-teal-deep hover:underline">
              {prev.name}
            </Link>
          </p>
        ) : null}
      </DetailSection>
      <RelatedGroup
        title="Related guides"
        links={guideLinks(guidesForIsland(island.slug).map((entry) => entry.slug))}
      />
    </article>
  );
}
