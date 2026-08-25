import { notFound } from "next/navigation";
import Link from "next/link";
import { CollectButton } from "@/components/tracker/CollectButton";
import { Badge, rarityTone } from "@/components/ui/Badge";
import { BulletList, DetailSection, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import {
  bossKindLabel,
  getBossFaqs,
  getBossHowTo,
  getBossLocationCopy,
  getBossSummary,
  recommendedWeaponSlugs,
  trophyForBoss,
} from "@/lib/data/boss";
import { getBosses, getFishBySlug, getFishCatchTable, isBoss } from "@/lib/data/fish";
import { getWeaponBySlug } from "@/lib/data/weapons";
import {
  baitLinks,
  fishLinks,
  guideLinks,
  guidesForFish,
  islandLinks,
  itemLinks,
  questLinks,
  questsForFish,
  relatedFishFor,
  weaponLinks,
} from "@/lib/data/related";
import { formatChance, formatHp, formatMoney } from "@/lib/format";
import { articleJsonLd, breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import type { CatchTableRow } from "@/lib/data/fish";

export function generateStaticParams() {
  return getBosses().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/bosses/[slug]">) {
  const { slug } = await params;
  const boss = getFishBySlug(slug);
  if (!boss || !isBoss(boss)) return {};
  return pageMetadata({
    title: `How to Beat ${boss.name}`,
    description: getBossSummary(boss),
    path: `/bosses/${boss.slug}`,
  });
}

function CatchTable({ rows }: { rows: CatchTableRow[] }) {
  if (!rows.length) return null;

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line bg-sand/80 text-muted">
          <tr>
            <th className="px-4 py-3 font-medium">Bait</th>
            <th className="px-4 py-3 font-medium">Island</th>
            <th className="px-4 py-3 font-medium">Chance</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={`${row.baitName}-${row.islandSlug ?? "none"}`}
              className="border-b border-line/70 last:border-0"
            >
              <td className="px-4 py-3">
                {row.baitSlug ? (
                  <Link href={`/bait/${row.baitSlug}`} className="text-teal-deep hover:underline">
                    {row.baitName}
                  </Link>
                ) : (
                  row.baitName
                )}
              </td>
              <td className="px-4 py-3">
                {row.islandSlug ? (
                  <Link href={`/islands/${row.islandSlug}`} className="text-teal-deep hover:underline">
                    {row.islandName ?? row.islandSlug}
                  </Link>
                ) : (
                  (row.islandName ?? "—")
                )}
              </td>
              <td className="px-4 py-3">{formatChance(row.chance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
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

  const kind = bossKindLabel(boss.bossType);
  const summary = getBossSummary(boss);
  const howTo = getBossHowTo(boss);
  const catchTable = getFishCatchTable(boss);
  const faqs = getBossFaqs(boss);
  const trophy = trophyForBoss(boss.slug);
  const weaponSlugs = recommendedWeaponSlugs(boss.maxHp ?? 0);
  const weaponNames = weaponSlugs
    .map(getWeaponBySlug)
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
    .map((entry) => entry.name);
  const relatedSlugs = [
    ...(boss.slug === "bowhead-whale" ? ["mutated-bowhead-whale"] : []),
    ...(boss.slug === "mutated-bowhead-whale" ? ["bowhead-whale"] : []),
    ...relatedFishFor(boss, 8)
      .filter(isBoss)
      .map((entry) => entry.slug),
  ].filter((entrySlug, index, all) => entrySlug !== boss.slug && all.indexOf(entrySlug) === index);

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={articleJsonLd({
          title: `How to Beat ${boss.name}`,
          description: summary,
          path: `/bosses/${boss.slug}`,
        })}
      />
      <JsonLd data={faqPageJsonLd(faqs)} />
      <PageHeader
        crumbs={crumbs}
        title={boss.name}
        description={summary}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {kind ? <Badge tone={rarityTone(boss.bossType)}>{kind}</Badge> : null}
            <CollectButton fishId={boss.id} name={boss.name} />
          </div>
        }
      />
      <StatGrid
        stats={[
          { label: "Type", value: kind },
          { label: "HP", value: boss.maxHp == null ? undefined : formatHp(boss.maxHp) },
          { label: "Sell price", value: boss.sellPrice == null ? undefined : formatMoney(boss.sellPrice) },
          {
            label: "Fight timer",
            value: boss.bossTimeInSeconds == null ? undefined : `${boss.bossTimeInSeconds}s`,
          },
          { label: "Bait", value: boss.baitNames.length ? boss.baitNames : "Combat encounter" },
          { label: "Rod", value: boss.rod },
        ]}
      />

      <DetailSection title={`How to Beat ${boss.name}`}>
        <Paragraphs text={howTo} />
      </DetailSection>

      <DetailSection title={`Where to Find ${boss.name}`}>
        <Paragraphs text={getBossLocationCopy(boss)} />
      </DetailSection>

      {catchTable.length ? (
        <DetailSection title="Catch table">
          <CatchTable rows={catchTable} />
        </DetailSection>
      ) : (
        <DetailSection title="Catch table">
          <Paragraphs text={`${boss.name} has no bait table. This is a combat encounter.`} />
        </DetailSection>
      )}

      <DetailSection title="Recommended weapons">
        <Paragraphs
          text={
            (boss.maxHp ?? 0) >= 15000
              ? `${boss.name} is a high-HP fight. Match the gun to ${formatHp(boss.maxHp)} HP.`
              : (boss.maxHp ?? 0) >= 6000
                ? `${formatHp(boss.maxHp)} HP is slow on a starter pistol.`
                : `${formatHp(boss.maxHp)} HP is in pistol or shotgun range.`
          }
        />
        <BulletList items={weaponNames} />
      </DetailSection>

      {trophy ? (
        <DetailSection title="Trophy">
          <Paragraphs text={trophy.note} />
        </DetailSection>
      ) : null}

      <RelatedGroup title="Found On" links={islandLinks(boss.locations)} />
      <RelatedGroup title="Required Bait" links={baitLinks(boss.baitSlugs)} />
      {trophy ? <RelatedGroup title="Trophy" links={itemLinks([trophy.slug])} /> : null}
      <RelatedGroup title="Weapons" links={weaponLinks(weaponSlugs)} />
      <RelatedGroup title="Related Quests" links={questLinks(questsForFish(boss))} />
      <RelatedGroup
        title="Related Guides"
        links={guideLinks(guidesForFish(boss.slug).map((guide) => guide.slug))}
      />
      <RelatedGroup
        title="Other bosses here"
        links={fishLinks(relatedSlugs)}
      />

      <section>
        <h2 className="text-xl font-semibold">{boss.name} FAQ</h2>
        <dl className="mt-4 space-y-4">
          {faqs.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-line bg-paper px-5 py-4">
              <dt className="font-semibold">{faq.question}</dt>
              <dd className="mt-2 text-muted">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="text-sm text-muted">
        <Link href="/bosses" className="text-teal-deep hover:underline">
          All bosses
        </Link>
        {" · "}
        <Link href="/guides/best-weapons-for-bosses" className="text-teal-deep hover:underline">
          Weapons for bosses
        </Link>
        {" · "}
        <Link href="/weapons" className="text-teal-deep hover:underline">
          Weapons
        </Link>
      </p>
    </article>
  );
}
