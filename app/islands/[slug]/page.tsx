import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { DetailSection, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import { bossKindLabel } from "@/lib/data/boss";
import { getFishBySlug, isBoss } from "@/lib/data/fish";
import {
  getIslandFaqs,
  getIslandFightCopy,
  getIslandHop,
  getIslandShopCopy,
  getIslandSummary,
  getIslandUnlockCopy,
  islandPageTitle,
} from "@/lib/data/island-copy";
import { getAllIslands, getIslandBySlug } from "@/lib/data/islands";
import {
  adjacentIslands,
  baitLinks,
  baitsFoundOn,
  bossLinks,
  bossesFoundOn,
  fishFoundOn,
  fishHref,
  fishLinks,
  guideLinks,
  guidesForIsland,
  itemLinks,
  questLinks,
  questsOn,
  unlockQuestFor,
} from "@/lib/data/related";
import { formatHp, formatMoney, joinList } from "@/lib/format";
import { articleJsonLd, breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getAllIslands().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/islands/[slug]">) {
  const { slug } = await params;
  const island = getIslandBySlug(slug);
  if (!island) return {};
  return pageMetadata({
    title: islandPageTitle(island),
    description: getIslandSummary(island),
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

  const hop = getIslandHop(island.slug);
  const unlock = unlockQuestFor(island);
  const { prev, next } = adjacentIslands(island);
  const bosses = bossesFoundOn(island.slug);
  const islandBosses = bosses.filter((entry) => entry.bossType === "boss");
  const minis = bosses.filter((entry) => entry.bossType === "mini");
  const baits = [...baitsFoundOn(island.slug)].sort((a, b) => (a.cost ?? 0) - (b.cost ?? 0));
  const fish = fishFoundOn(island.slug).filter((entry) => !isBoss(entry));
  const quests = questsOn(island.slug);
  const summary = getIslandSummary(island);
  const faqs = getIslandFaqs(island);
  const gate = hop?.gateSlug ? getFishBySlug(hop.gateSlug) : undefined;
  const allIslands = getAllIslands();
  const unlockTitle =
    island.slug === "lighthouse"
      ? "How to get the boat"
      : island.slug === "volcano-island"
        ? "How to finish this island"
        : `How to unlock ${island.name}`;

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={articleJsonLd({
          title: islandPageTitle(island),
          description: summary,
          path: `/islands/${island.slug}`,
        })}
      />
      <JsonLd data={faqPageJsonLd(faqs)} />
      <PageHeader
        crumbs={crumbs}
        title={island.name}
        description={summary}
        actions={
          <Badge>
            Island {island.island} of {allIslands.length}
          </Badge>
        }
      />

      <StatGrid
        stats={[
          { label: "Order", value: `${island.island} / ${allIslands.length}` },
          { label: "Fish listed", value: fish.length },
          { label: "Shop bait", value: baits.length },
          { label: "Bosses", value: bosses.length || undefined },
        ]}
      />

      <DetailSection title={unlockTitle}>
        <Paragraphs text={getIslandUnlockCopy(island)} />
        {hop?.guideHref ? (
          <p className="mt-3">
            <Link href={hop.guideHref} className="text-teal-deep hover:underline">
              {hop.guideLabel ?? "Related guide"}
            </Link>
          </p>
        ) : null}
      </DetailSection>

      <DetailSection title={`What to buy on ${island.name}`}>
        <Paragraphs text={getIslandShopCopy(island)} />
        {baits.length ? (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-paper">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line bg-sand/80 text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Bait</th>
                  <th className="px-4 py-3 font-medium">Cost</th>
                  <th className="px-4 py-3 font-medium">Hooks</th>
                </tr>
              </thead>
              <tbody>
                {baits.map((bait) => {
                  const catchNames = bait.relatedFish.flatMap((fishSlug) => {
                    const entry = getFishBySlug(fishSlug);
                    return entry ? [entry.name] : [];
                  });
                  return (
                    <tr key={bait.slug} className="border-b border-line/70 last:border-0">
                      <td className="px-4 py-3">
                        <Link href={`/bait/${bait.slug}`} className="text-teal-deep hover:underline">
                          {bait.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {bait.cost === 0 ? "Free" : bait.cost == null ? "—" : formatMoney(bait.cost)}
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {catchNames.length ? joinList(catchNames) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </DetailSection>

      <DetailSection title={`Fights on ${island.name}`}>
        <Paragraphs text={getIslandFightCopy(island)} />
        {bosses.length ? (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-paper">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line bg-sand/80 text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Boss</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">HP</th>
                  <th className="px-4 py-3 font-medium">Bait</th>
                </tr>
              </thead>
              <tbody>
                {[...islandBosses, ...minis].map((boss) => (
                  <tr key={boss.slug} className="border-b border-line/70 last:border-0">
                    <td className="px-4 py-3">
                      <Link href={fishHref(boss)} className="text-teal-deep hover:underline">
                        {boss.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{bossKindLabel(boss.bossType)}</td>
                    <td className="px-4 py-3">{formatHp(boss.maxHp) || "—"}</td>
                    <td className="px-4 py-3">
                      {boss.baitNames.length ? boss.baitNames.join(", ") : "Combat encounter"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </DetailSection>

      {hop?.keepItemSlugs?.length ? (
        <DetailSection title="Keep the trophy">
          <Paragraphs
            text={
              gate
                ? `${gate.name} is the usual stall on ${island.name}. Selling the trophy can block the next hop even after the kill.`
                : `Keep the trophy listed below until the NPC on ${island.name} takes it.`
            }
          />
        </DetailSection>
      ) : null}

      <DetailSection title={next ? `Next island: ${next.name}` : "Last numbered island"}>
        {next ? (
          <p>
            When this island’s unlock is done, sail to{" "}
            <Link href={`/islands/${next.slug}`} className="text-teal-deep hover:underline">
              {next.name}
            </Link>
            .
          </p>
        ) : (
          <Paragraphs text={`${island.name} is the last numbered island in the How to Fish game.`} />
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

      <RelatedGroup title="Required quest" links={questLinks(unlock ? [unlock.slug] : [])} />
      {hop?.keepItemSlugs?.length ? (
        <RelatedGroup title="Trophy to keep" links={itemLinks(hop.keepItemSlugs)} />
      ) : null}
      <RelatedGroup title="Bosses" links={bossLinks(bosses.map((entry) => entry.slug))} />
      <RelatedGroup title="Shop bait" links={baitLinks(baits.map((entry) => entry.slug))} />
      <RelatedGroup title="Fish on this water" links={fishLinks(fish.map((entry) => entry.slug))} />
      <RelatedGroup title="Quests here" links={questLinks(quests.map((entry) => entry.slug))} />
      <RelatedGroup
        title="Related guides"
        links={guideLinks(guidesForIsland(island.slug).map((entry) => entry.slug))}
      />

      <section>
        <h2 className="text-xl font-semibold">{island.name} FAQ</h2>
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
        <Link href="/islands" className="text-teal-deep hover:underline">
          All islands
        </Link>
        {" · "}
        <Link href="/fish/locations" className="text-teal-deep hover:underline">
          Fish by island
        </Link>
        {" · "}
        <Link href="/bosses" className="text-teal-deep hover:underline">
          Bosses
        </Link>
      </p>
    </article>
  );
}
