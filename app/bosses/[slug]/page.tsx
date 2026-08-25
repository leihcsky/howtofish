import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge, rarityTone } from "@/components/ui/Badge";
import { BulletList, DetailSection, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import { getBosses, getFishBySlug, getFishCatchSummary, isBoss } from "@/lib/data/fish";
import {
  baitLinks,
  guideLinks,
  guidesForFish,
  islandLinks,
  questLinks,
  questsForFish,
  weaponLinks,
} from "@/lib/data/related";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getBosses().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/bosses/[slug]">) {
  const { slug } = await params;
  const boss = getFishBySlug(slug);
  if (!boss || !isBoss(boss)) return {};
  return pageMetadata({
    title: `How to Beat ${boss.name}`,
    description:
      getFishCatchSummary(boss) ||
      `${boss.name} boss details for the How to Fish game, including location, bait, and HP.`,
    path: `/bosses/${boss.slug}`,
  });
}

export default async function BossDetailPage({ params }: PageProps<"/bosses/[slug]">) {
  const { slug } = await params;
  const boss = getFishBySlug(slug);
  if (!boss || !isBoss(boss)) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Bosses", path: "/bosses" },
    { name: boss.name, path: `/bosses/${boss.slug}` },
  ];

  const howToBeat =
    getFishCatchSummary(boss) ||
    `${boss.name} is a combat encounter. Bring a firearm and keep the trophy if a quest asks for it.`;

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHeader
        crumbs={crumbs}
        title={boss.name}
        description={boss.nameZh}
        actions={
          boss.bossType ? <Badge tone={rarityTone(boss.bossType)}>{boss.bossType}</Badge> : null
        }
      />
      <StatGrid
        stats={[
          { label: "Type", value: boss.bossType },
          { label: "HP", value: boss.maxHp },
          { label: "Sell price", value: boss.sellPrice },
          { label: "Time limit (s)", value: boss.bossTimeInSeconds },
          { label: "Bait", value: boss.baitNames },
          { label: "Rod", value: boss.rod },
        ]}
      />
      <DetailSection title="Location">
        <Paragraphs
          text={
            boss.locations.length
              ? `${boss.name} is on the island list below.`
              : `${boss.name} has no bait island in the dump.`
          }
        />
      </DetailSection>
      <DetailSection title={`How to Beat ${boss.name}`}>
        <Paragraphs text={howToBeat} />
        <Paragraphs text="Keep quest trophies in inventory until the NPC accepts them. High-HP bosses need a bought firearm; melee is slow." />
      </DetailSection>
      <DetailSection title="Recommended weapons">
        <BulletList
          items={
            (boss.maxHp ?? 0) >= 10000
              ? ["Assault Rifle", "Sniper Rifle", "SMG"]
              : ["Pistol", "Shotgun", "SMG"]
          }
        />
      </DetailSection>
      <RelatedGroup title="Found On" links={islandLinks(boss.locations)} />
      <RelatedGroup title="Required Bait" links={baitLinks(boss.baitSlugs)} />
      <RelatedGroup
        title="Weapons"
        links={weaponLinks(
          (boss.maxHp ?? 0) >= 10000
            ? ["assault-rifle", "sniper-rifle", "smg"]
            : ["pistol", "shotgun", "smg"],
        )}
      />
      <RelatedGroup title="Related Quests" links={questLinks(questsForFish(boss))} />
      <RelatedGroup
        title="Related Guides"
        links={guideLinks(guidesForFish(boss.slug).map((guide) => guide.slug))}
      />
      <p className="text-sm text-muted">
        <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
          Fish Finder
        </Link>
        {" · "}
        <Link href="/bosses" className="text-teal-deep hover:underline">
          All bosses
        </Link>
      </p>
    </article>
  );
}
