import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { DetailSection, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import {
  baitKindLabel,
  formatLostOnCatch,
  getAllBaits,
  getBaitBySlug,
  getBaitCatchTable,
  getBaitSummary,
  getBaitUsageNotes,
  type BaitCatchRow,
} from "@/lib/data/baits";
import { getFishBySlug } from "@/lib/data/fish";
import { getIslandByNumber } from "@/lib/data/islands";
import {
  baitLinks,
  baitsFoundOn,
  fishHref,
  fishLinks,
  guideLinks,
  guidesForBait,
  islandLinks,
} from "@/lib/data/related";
import { formatChance, formatMoney, joinList } from "@/lib/format";
import { articleJsonLd, breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getAllBaits().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/bait/[slug]">) {
  const { slug } = await params;
  const bait = getBaitBySlug(slug);
  if (!bait) return {};
  return pageMetadata({
    title: `How to Use ${bait.name}`,
    description: getBaitSummary(bait),
    path: `/bait/${bait.slug}`,
  });
}

function baitFaqs(
  bait: { name: string; island?: number | null },
  catchTable: BaitCatchRow[],
  summary: string,
) {
  const island = bait.island ? getIslandByNumber(bait.island)?.name : undefined;
  const names = [...new Set(catchTable.map((row) => row.fishName))];
  const withChance = catchTable.filter((row) => row.chance != null);
  const best = withChance[0]
    ? withChance.reduce((top, row) => ((row.chance ?? 0) > (top.chance ?? 0) ? row : top), withChance[0])
    : undefined;
  const faqs = [
    {
      question: `How do I use ${bait.name} in the How to Fish game?`,
      answer: summary,
    },
    {
      question: `Where can I buy ${bait.name}?`,
      answer: island
        ? `${bait.name} is sold on ${island}.`
        : `${bait.name} has no shop island.`,
    },
  ];
  if (names.length) {
    faqs.push({
      question: `What does ${bait.name} catch?`,
      answer: `${joinList(names)}.${
        best?.chance != null ? ` Best listed chance is ${formatChance(best.chance)} ${best.fishName}.` : ""
      }`,
    });
  }
  return faqs;
}

function CatchTable({ rows }: { rows: BaitCatchRow[] }) {
  if (!rows.length) return null;

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line bg-sand/80 text-muted">
          <tr>
            <th className="px-4 py-3 font-medium">Catch</th>
            <th className="px-4 py-3 font-medium">Chance</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const fish = row.fishSlug ? getFishBySlug(row.fishSlug) : undefined;
            const href = fish ? fishHref(fish) : undefined;
            return (
              <tr key={`${row.fishSlug ?? row.fishName}`} className="border-b border-line/70 last:border-0">
                <td className="px-4 py-3">
                  {href ? (
                    <Link href={href} className="text-teal-deep hover:underline">
                      {row.fishName}
                    </Link>
                  ) : (
                    row.fishName
                  )}
                </td>
                <td className="px-4 py-3">{row.chance == null ? "—" : formatChance(row.chance)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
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

  const island = bait.island ? getIslandByNumber(bait.island) : undefined;
  const summary = getBaitSummary(bait);
  const catchTable = getBaitCatchTable(bait);
  const faqs = baitFaqs(bait, catchTable, summary);
  const sameIsland = bait.locations[0]
    ? baitsFoundOn(bait.locations[0])
        .filter((entry) => entry.slug !== bait.slug)
        .map((entry) => entry.slug)
    : [];

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={articleJsonLd({
          title: `How to Use ${bait.name}`,
          description: summary,
          path: `/bait/${bait.slug}`,
        })}
      />
      <JsonLd data={faqPageJsonLd(faqs)} />
      <PageHeader
        crumbs={crumbs}
        title={bait.name}
        description={summary}
        actions={<Badge>{baitKindLabel(bait)}</Badge>}
      />
      <StatGrid
        stats={[
          { label: "Kind", value: baitKindLabel(bait) },
          { label: "Cost", value: bait.cost == null ? undefined : formatMoney(bait.cost) },
          { label: "Island", value: island?.name },
          { label: "Lost on catch", value: formatLostOnCatch(bait.lostOnBaitChance) },
          {
            label: "Bite time",
            value:
              bait.catchTimeMin != null && bait.catchTimeMax != null
                ? `${bait.catchTimeMin}–${bait.catchTimeMax}s`
                : undefined,
          },
          {
            label: "Requires reeling",
            value: bait.requireReeling == null ? undefined : bait.requireReeling ? "Yes" : "No",
          },
        ]}
      />

      <DetailSection title={`How to Use ${bait.name}`}>
        <Paragraphs text={getBaitUsageNotes(bait)} />
      </DetailSection>

      <DetailSection title={`Where to Buy ${bait.name}`}>
        <Paragraphs
          text={
            island
              ? `${bait.name} is sold on ${island.name}. Open the island for other bait and fish on the same water.`
              : `${bait.name} has no shop island.`
          }
        />
      </DetailSection>

      {catchTable.length ? (
        <DetailSection title="Catch table">
          <CatchTable rows={catchTable} />
        </DetailSection>
      ) : null}

      <RelatedGroup title="Found On" links={islandLinks(bait.locations)} />
      <RelatedGroup title="Fish caught" links={fishLinks(bait.relatedFish)} />
      <RelatedGroup title="Other bait on this island" links={baitLinks(sameIsland)} />
      <RelatedGroup
        title="Related Guides"
        links={guideLinks(guidesForBait(bait.slug).map((guide) => guide.slug))}
      />

      <section>
        <h2 className="text-xl font-semibold">{bait.name} FAQ</h2>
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
        <Link href="/bait" className="text-teal-deep hover:underline">
          Bait list
        </Link>
        {" · "}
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
