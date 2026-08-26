import { notFound } from "next/navigation";
import { BulletList, DetailSection } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import { getIslandByNumber } from "@/lib/data/islands";
import { getAllQuests, getQuestBySlug } from "@/lib/data/quests";
import { fishLinks, islandLinks, itemLinks } from "@/lib/data/related";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getAllQuests().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/quests/[slug]">) {
  const { slug } = await params;
  const quest = getQuestBySlug(slug);
  if (!quest) return {};
  return pageMetadata({
    title: quest.name,
    description: `${quest.internalName} (${quest.type ?? "quest"}) in the How to Fish game.`,
    path: `/quests/${quest.slug}`,
    index: false,
  });
}

export default async function QuestDetailPage({ params }: PageProps<"/quests/[slug]">) {
  const { slug } = await params;
  const quest = getQuestBySlug(slug);
  if (!quest) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Quests", path: "/quests" },
    { name: quest.name, path: `/quests/${quest.slug}` },
  ];

  const unlock = quest.islandToUnlock
    ? getIslandByNumber(quest.islandToUnlock)?.name
    : undefined;

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHeader crumbs={crumbs} title={quest.name} description={quest.internalName} />
      <StatGrid
        stats={[
          { label: "Type", value: quest.type },
          { label: "Total items", value: quest.totalItems },
          { label: "Unlocks island", value: unlock },
        ]}
      />
      <DetailSection title="Quest items">
        <BulletList items={quest.questItems} />
      </DetailSection>
      <RelatedGroup title="Location" links={islandLinks(quest.locations)} />
      <RelatedGroup title="Related bait & trophies" links={itemLinks(quest.relatedItems)} />
      <RelatedGroup title="Related Fish" links={fishLinks(quest.relatedFish)} />
    </article>
  );
}
