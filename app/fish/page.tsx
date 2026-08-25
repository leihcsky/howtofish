import Link from "next/link";
import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCatalogFish } from "@/lib/data/fish";
import { getAllIslands } from "@/lib/data/islands";
import { uniqueStrings } from "@/lib/format";
import { collectionPageJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const FISH_TITLE = "How to Fish Game Fish List: All Fish, Locations & Bait";
const FISH_DESCRIPTION =
  "All fish in the How to Fish game on Steam. Browse the complete fish list with island, bait, and sell price. Search by name or filter by location.";

const FISH_FAQS = [
  {
    question: "How many fish are in the How to Fish game?",
    answer:
      "This page lists every catchable fish in the How to Fish game except bosses and mini-bosses. Open a fish to see its catch table. Bosses such as Spider Crab and Pufferfish are on the boss list, not in this fish list.",
  },
  {
    question: "Where can I find all fish in How to Fish?",
    answer:
      "Use this fish list to search by name, class, or island. Open a fish for bait and catch chance. If you already know the island, use Fish by island. If you already have a bait, use the Fish Finder.",
  },
  {
    question: "Are bosses included in this fish list?",
    answer:
      "No. Mini-bosses and island bosses have their own pages under Bosses, with HP, bait, and beat guides. This list is for regular catches.",
  },
  {
    question: "How do I find a fish if I only know the bait or island?",
    answer:
      "Filter this table by location, or go to Fish by island to see each island’s catches. The Fish Finder lets you pick both an island and a bait, then shows what can show up.",
  },
];

export const metadata = pageMetadata({
  title: FISH_TITLE,
  description: FISH_DESCRIPTION,
  path: "/fish",
  absoluteTitle: true,
});

export default function FishIndexPage() {
  const fish = getCatalogFish();
  const islands = getAllIslands();
  const islandNames = islands.map((island) => island.name).join(", ");

  const rows = fish.map((entry) => {
    const locationLinks = entry.locations.flatMap((slug) => {
      const island = islands.find((item) => item.slug === slug);
      return island ? [{ href: `/islands/${island.slug}`, label: island.name }] : [];
    });
    const locationNames = locationLinks.map((link) => link.label).join(", ");
    return {
      id: entry.id,
      href: `/fish/${entry.slug}`,
      title: entry.name,
      searchText: [
        entry.name,
        entry.nameZh,
        entry.class,
        entry.bossType,
        locationNames,
        ...entry.baitNames,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      values: {
        class: entry.class ?? "",
        bait: entry.baitNames.join(", "),
        value: entry.sellPrice == null ? "" : String(entry.sellPrice),
        location: locationNames,
      },
      valueLinks: {
        location: locationLinks,
      },
    };
  });

  return (
    <div className="space-y-10">
      <JsonLd
        data={collectionPageJsonLd({
          name: FISH_TITLE,
          description: FISH_DESCRIPTION,
          path: "/fish",
          items: fish.map((entry) => ({ name: entry.name, path: `/fish/${entry.slug}` })),
        })}
      />
      <JsonLd data={faqPageJsonLd(FISH_FAQS)} />

      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Fish", path: "/fish" },
        ]}
        title="All fish in the How to Fish game"
        description={`A complete fish list of ${fish.length} catchable fish, with island, bait, and sell price.`}
        actions={
          <p className="text-sm">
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
        }
      />

      <section className="max-w-3xl space-y-3 text-muted">
        <p>
          This is the How to Fish game fish list — every regular catch, not a real-world fishing
          guide. Search a name, filter by island, or open a fish to see the full bait table and
          catch chance.
        </p>
        <p>
          Fish are spread across {islands.length} islands: {islandNames}. Early catches on
          Lighthouse Island use Ham and French Fry. Later islands need local lures. Leeches and
          other quest catches are in this list even if they do not show in the in-game journal.
        </p>
        <p>
          Bosses and mini-bosses are not mixed in here. Use the boss list for Spider Crab, Giant
          Piranha, Pufferfish, and the rest.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Complete fish list</h2>
        <p className="mt-2 max-w-3xl text-muted">
          {fish.length} fish. Columns show class, bait, sell price, and location. Click a name for
          catch chance and related guides.
        </p>
        <div className="mt-4">
          <EntityBrowser
            rows={rows}
            columns={[
              { id: "title", label: "Fish" },
              { id: "class", label: "Class" },
              { id: "bait", label: "Bait" },
              { id: "value", label: "Sell price" },
              { id: "location", label: "Location" },
            ]}
            filters={[
              {
                id: "class",
                label: "Class",
                allLabel: "All Classes",
                options: uniqueStrings(fish.map((entry) => entry.class)),
              },
              {
                id: "location",
                label: "Location",
                allLabel: "All Locations",
                options: uniqueStrings(rows.map((row) => row.values.location)),
              },
            ]}
            searchPlaceholder="Search the fish list..."
            emptyLabel="No fish match those filters."
          />
        </div>
      </section>

      <section className="max-w-3xl">
        <h2 className="text-2xl font-semibold">Find a fish another way</h2>
        <p className="mt-2 text-muted">
          If you already know the island, open fish grouped by island. If you already have bait
          equipped, the Fish Finder can filter this same list. Bait pages show the catch table from
          the other direction.
        </p>
        <p className="mt-3 text-sm">
          <Link href="/fish/locations" className="text-teal-deep hover:underline">
            Fish by island
          </Link>
          {" · "}
          <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
            Fish Finder
          </Link>
          {" · "}
          <Link href="/bait" className="text-teal-deep hover:underline">
            Bait
          </Link>
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">How to Fish game fish list FAQ</h2>
        <dl className="mt-4 space-y-4">
          {FISH_FAQS.map((faq) => (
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
