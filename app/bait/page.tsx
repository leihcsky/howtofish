import Link from "next/link";
import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { baitKindLabel, getAllBaits } from "@/lib/data/baits";
import { getFishBySlug } from "@/lib/data/fish";
import { getAllIslands } from "@/lib/data/islands";
import { fishHref } from "@/lib/data/related";
import { formatMoney, uniqueStrings } from "@/lib/format";
import { collectionPageJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const BAIT_TITLE = "How to Fish Game Bait List: All Baits, Lures & Catch Tables";
const BAIT_DESCRIPTION =
  "All bait and lures in the How to Fish game on Steam. See island, cost, and what each bait catches. Search by name or filter by island.";

const BAIT_FAQS = [
  {
    question: "How many baits are in the How to Fish game?",
    answer:
      "This page lists every bait and lure sold in the How to Fish game, including free starter bait and later boss lures. Open a bait for the full catch table. Fish pages show the same table from the other side.",
  },
  {
    question: "What bait should I use on Lighthouse Island?",
    answer:
      "Ham and French Fry are free on Lighthouse Island. Ham is the crab table. French Fry is the early fish table. Hot Dog and Empty Beer Can are the paid crustacean options on the same island, including the Spider Crab bait.",
  },
  {
    question: "What is the difference between bait and a lure?",
    answer:
      "This list marks an entry as a lure if the in-game name includes Lure. Early lighthouse catches use food bait such as Ham and French Fry. Forest Island onward sells Beginner, Standard, Professional, and Scientific lures, plus a boss lure on each of those islands.",
  },
  {
    question: "Which bait catches bosses?",
    answer:
      "Empty Beer Can is the Lighthouse Island crustacean boss bait. Later islands sell Beginner Boss Lure, Standard Boss Lure, Professional Boss Lure, and Scientific Boss Lure. Open a boss page for HP and how to fight.",
  },
  {
    question: "How do I see what a bait can catch?",
    answer:
      "This table lists the fish each bait can pull up. Open the bait for chances. If you already have bait equipped, use the Fish Finder. If you already know the island, use Fish by island.",
  },
];

export const metadata = pageMetadata({
  title: BAIT_TITLE,
  description: BAIT_DESCRIPTION,
  path: "/bait",
  absoluteTitle: true,
});

export default function BaitIndexPage() {
  const baits = getAllBaits();
  const islands = getAllIslands();
  const lureCount = baits.filter((entry) => baitKindLabel(entry) === "Lure").length;
  const shopIslands = islands.filter((island) =>
    baits.some((entry) => entry.island === island.island),
  );

  const rows = baits.map((entry) => {
    const island = islands.find((item) => item.island === entry.island);
    const locationLinks = island
      ? [{ href: `/islands/${island.slug}`, label: island.name }]
      : [];
    const locationNames = locationLinks.map((link) => link.label).join(", ");
    const kind = baitKindLabel(entry);
    const catchLinks = entry.relatedFish.flatMap((slug) => {
      const fish = getFishBySlug(slug);
      return fish ? [{ href: fishHref(fish), label: fish.name }] : [];
    });
    const catchNames = catchLinks.map((link) => link.label).join(", ");
    return {
      id: entry.id,
      href: `/bait/${entry.slug}`,
      title: entry.name,
      searchText: [
        entry.name,
        entry.nameZh,
        entry.description,
        kind,
        locationNames,
        catchNames,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      values: {
        kind,
        location: locationNames,
        cost: entry.cost == null ? "" : formatMoney(entry.cost),
        catches: catchNames,
      },
      valueLinks: {
        location: locationLinks,
        catches: catchLinks,
      },
    };
  });

  return (
    <div className="space-y-10">
      <JsonLd
        data={collectionPageJsonLd({
          name: BAIT_TITLE,
          description: BAIT_DESCRIPTION,
          path: "/bait",
          items: baits.map((entry) => ({ name: entry.name, path: `/bait/${entry.slug}` })),
        })}
      />
      <JsonLd data={faqPageJsonLd(BAIT_FAQS)} />

      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Bait", path: "/bait" },
        ]}
        title="All bait in the How to Fish game"
        description={`A complete bait list of ${baits.length} baits and lures, with island, cost, and catch table.`}
        actions={
          <p className="text-sm">
            <Link href="/fish" className="text-teal-deep hover:underline">
              Fish list
            </Link>
            {" · "}
            <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
              Fish Finder
            </Link>
            {" · "}
            <Link href="/fish/locations" className="text-teal-deep hover:underline">
              Fish by island
            </Link>
          </p>
        }
      />

      <section className="max-w-3xl space-y-3 text-muted">
        <p>
          This is the How to Fish game bait list — every lure and bait in the Steam game, not
          real-world tackle advice. Search a name, filter by island, or open a bait to see the full
          catch chance table.
        </p>
        <p>
          {baits.length} entries are listed, including {lureCount} lures. Shop bait is sold across{" "}
          {shopIslands.length} islands:{" "}
          {shopIslands.map((island, index) => (
            <span key={island.slug}>
              {index > 0 ? ", " : null}
              <Link href={`/islands/${island.slug}`} className="text-teal-deep hover:underline">
                {island.name}
              </Link>
            </span>
          ))}
          . Early lighthouse catches use Ham and French Fry. Later islands need the local lure, and
          each of those islands also sells a boss lure.
        </p>
        <p>
          Open a bait for cost, island, and the loot table. Fish pages show the same catch from the
          other direction. Boss bait such as Empty Beer Can and the boss lures belong with the
          boss list for HP and how to fight.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Complete bait list</h2>
        <p className="mt-2 max-w-3xl text-muted">
          {baits.length} baits and lures. Columns show kind, island, cost, and what you can catch.
          Click a name for catch chance. Click an island for bait sold there.
        </p>
        <div className="mt-4">
          <EntityBrowser
            rows={rows}
            columns={[
              { id: "title", label: "Bait" },
              { id: "kind", label: "Kind" },
              { id: "location", label: "Island" },
              { id: "cost", label: "Cost" },
              { id: "catches", label: "Catches" },
            ]}
            filters={[
              {
                id: "kind",
                label: "Kind",
                allLabel: "All kinds",
                options: uniqueStrings(baits.map((entry) => baitKindLabel(entry))),
              },
              {
                id: "location",
                label: "Island",
                allLabel: "All islands",
                options: uniqueStrings(rows.map((row) => row.values.location)),
              },
            ]}
            searchPlaceholder="Search the bait list..."
            emptyLabel="No bait matches those filters."
          />
        </div>
      </section>

      <section className="max-w-3xl">
        <h2 className="text-2xl font-semibold">Find a catch another way</h2>
        <p className="mt-2 text-muted">
          If you already know the fish name, open the fish list. If you already know the island,
          use Fish by island. If you already have bait equipped, the Fish Finder filters this same
          set of catch tables.
        </p>
        <p className="mt-3 text-sm">
          <Link href="/fish" className="text-teal-deep hover:underline">
            Fish list
          </Link>
          {" · "}
          <Link href="/fish/locations" className="text-teal-deep hover:underline">
            Fish by island
          </Link>
          {" · "}
          <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
            Fish Finder
          </Link>
          {" · "}
          <Link href="/bosses" className="text-teal-deep hover:underline">
            Bosses
          </Link>
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">How to Fish game bait list FAQ</h2>
        <dl className="mt-4 space-y-4">
          {BAIT_FAQS.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-line bg-paper px-5 py-4">
              <dt className="font-semibold">{faq.question}</dt>
              <dd className="mt-2 text-muted">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
