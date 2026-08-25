import { notFound } from "next/navigation";
import Link from "next/link";
import { CollectButton } from "@/components/tracker/CollectButton";
import { Badge, rarityTone } from "@/components/ui/Badge";
import { DetailSection, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import { DRIP_CHANCE, islandNameForSlug } from "@/lib/data/derive";
import {
  getCatalogFish,
  getFishBySlug,
  getFishCatchSummary,
  getFishCatchTable,
  isBoss,
  type CatchTableRow,
} from "@/lib/data/fish";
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
import { formatMoney, formatWeight, joinList } from "@/lib/format";
import { articleJsonLd, breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getCatalogFish().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/fish/[slug]">) {
  const { slug } = await params;
  const fish = getFishBySlug(slug);
  if (!fish || isBoss(fish)) return {};
  return pageMetadata({
    title: `How to Catch ${fish.name}`,
    description:
      getFishCatchSummary(fish) ||
      `How to catch ${fish.name} in the How to Fish game, including locations and bait.`,
    path: `/fish/${fish.slug}`,
  });
}

function fishNotes(fish: {
  name: string;
  sellPrice?: number | null;
  fullnessToRestore?: number | null;
  hpToRestore?: number | null;
  endangered?: boolean;
  excludeFromJournal?: boolean;
  questItem?: boolean;
}): string | undefined {
  const notes: string[] = [];
  if (fish.sellPrice != null) {
    notes.push(
      `Listed sell price is ${formatMoney(fish.sellPrice)}. Cash scales with the size roll.`,
    );
  }
  notes.push(`About ${Math.round(DRIP_CHANCE * 100)}% of catches drip (shiny).`);
  const food: string[] = [];
  if (fish.fullnessToRestore) food.push(`${fish.fullnessToRestore} fullness`);
  if (fish.hpToRestore) food.push(`${fish.hpToRestore} HP`);
  if (food.length) notes.push(`Eating this restores ${joinList(food)}.`);
  if (fish.endangered) notes.push(`${fish.name} is marked endangered.`);
  if (fish.excludeFromJournal) {
    notes.push(`${fish.name} is not listed in the in-game journal.`);
  }
  if (fish.questItem) notes.push(`Keep ${fish.name} if a quest asks for it.`);
  return notes.join("\n\n") || undefined;
}

function fishFaqs(
  fish: { name: string; locations: string[]; rod?: string },
  catchTable: CatchTableRow[],
  summary?: string,
) {
  const islandNames = fish.locations.map(islandNameForSlug);
  const faqs = [
    {
      question: `How do I catch ${fish.name} in the How to Fish game?`,
      answer:
        summary ||
        `${fish.name} is not caught with bait. It may be a quest catch or a combat encounter.`,
    },
    {
      question: `Where can I find ${fish.name}?`,
      answer: islandNames.length
        ? `${fish.name} is caught on ${joinList(islandNames)}.`
                : `No island is listed for ${fish.name}.`,
    },
  ];
  const baitNames = [...new Set(catchTable.map((row) => row.baitName))];
  if (baitNames.length && catchTable[0]) {
    const best = catchTable.reduce((top, row) => (row.chance > top.chance ? row : top), catchTable[0]);
    faqs.push({
      question: `What bait catches ${fish.name}?`,
      answer: `Use ${joinList(baitNames)}. Best listed chance is ${(best.chance * 100).toFixed(1)}% with ${best.baitName}.${fish.rod ? ` Use the ${fish.rod}.` : ""}`,
    });
  }
  return faqs;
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
              <td className="px-4 py-3">{(row.chance * 100).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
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

  const related = relatedFishFor(fish).filter((entry) => !isBoss(entry));
  const badge = fish.bossType && fish.bossType !== "none" ? fish.bossType : fish.class;
  const catchTable = getFishCatchTable(fish);
  const summary = getFishCatchSummary(fish);
  const islandNames = fish.locations.map(islandNameForSlug);
  const notes = fishNotes(fish);
  const faqs = fishFaqs(fish, catchTable, summary);

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={articleJsonLd({
          title: `How to Catch ${fish.name}`,
          description: summary,
          path: `/fish/${fish.slug}`,
        })}
      />
      <JsonLd data={faqPageJsonLd(faqs)} />
      <PageHeader
        crumbs={crumbs}
        title={fish.name}
        description={
          summary || `How to catch ${fish.name} in the How to Fish game.`
        }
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
          { label: "Sell price", value: fish.sellPrice == null ? undefined : formatMoney(fish.sellPrice) },
          { label: "Weight", value: fish.baseWeight == null ? undefined : formatWeight(fish.baseWeight) },
          { label: "HP", value: fish.maxHp ? fish.maxHp : undefined },
          { label: "Rod", value: fish.rod },
          { label: "Bait", value: fish.baitNames },
        ]}
      />

      <DetailSection title={`How to Catch ${fish.name}`}>
        <Paragraphs
          text={
            summary ||
            `${fish.name} is not caught with bait. It may be a quest catch or a combat encounter.`
          }
        />
      </DetailSection>

      <DetailSection title={`Where to Find ${fish.name}`}>
        <Paragraphs
          text={
            islandNames.length
              ? `${fish.name} is caught on ${joinList(islandNames)}. Open an island for bait sold there and other fish on the same water.`
              : `No island is listed for ${fish.name}.`
          }
        />
      </DetailSection>

      {catchTable.length ? (
        <DetailSection title="Catch table">
          <CatchTable rows={catchTable} />
        </DetailSection>
      ) : null}

      {notes ? (
        <DetailSection title="Sell price, drip, and food">
          <Paragraphs text={notes} />
        </DetailSection>
      ) : null}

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

      <section>
        <h2 className="text-xl font-semibold">{fish.name} FAQ</h2>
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
        <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
          Fish Finder
        </Link>
        {" · "}
        <Link href="/fish" className="text-teal-deep hover:underline">
          Fish list
        </Link>
        {" · "}
        <Link href="/fish/locations" className="text-teal-deep hover:underline">
          Fish by island
        </Link>
      </p>
    </article>
  );
}
