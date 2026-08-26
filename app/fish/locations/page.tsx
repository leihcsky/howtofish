import Link from "next/link";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAllIslands } from "@/lib/data/islands";
import { isBoss } from "@/lib/data/fish";
import { baitsFoundOn, bossesFoundOn, fishFoundOn } from "@/lib/data/related";
import { breadcrumbJsonLd, collectionPageJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const LOCATIONS_TITLE = "How to Fish Game Fish by Island: What to Catch on Each Island";
const LOCATIONS_DESCRIPTION =
  "See what you can catch on each island in the How to Fish game. Fish, bosses, and the bait sold there. Open a name for the catch table.";

const LOCATIONS_FAQS = [
  {
    question: "What can I catch on Lighthouse Island?",
    answer:
      "Ham and French Fry are the free tables. Empty Beer Can hooks Spider Crab. Goldfish and leeches are not here — those are Forest Island.",
  },
  {
    question: "Why doesn’t Ham work after I leave the lighthouse?",
    answer:
      "Each island sells its own lure. Forest Island uses Beginner Lure. Desert Island uses Standard Lure. Scroll to the island you are on and use the bait listed there.",
  },
  {
    question: "Where do I find Goldfish?",
    answer:
      "Forest Island on Beginner Lure. It does not spawn at the lighthouse. Open Goldfish for the listed chance.",
  },
  {
    question: "Are bosses on this page?",
    answer:
      "Yes. Each island lists its bosses under the fish. Open a boss for HP and bait. The mutated whale has no lure table.",
  },
  {
    question: "I already have bait on the rod. How do I filter?",
    answer:
      "Use the Fish Finder and pick both the island and the bait. This page is the full catch list for each island.",
  },
];

export const metadata = pageMetadata({
  title: LOCATIONS_TITLE,
  description: LOCATIONS_DESCRIPTION,
  path: "/fish/locations",
  absoluteTitle: true,
});

export default function FishLocationsPage() {
  const islands = getAllIslands();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Fish", path: "/fish" },
    { name: "Fish by island", path: "/fish/locations" },
  ];

  return (
    <div className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={collectionPageJsonLd({
          name: LOCATIONS_TITLE,
          description: LOCATIONS_DESCRIPTION,
          path: "/fish/locations",
          items: islands.map((island) => ({
            name: island.name,
            path: `/islands/${island.slug}`,
          })),
        })}
      />
      <JsonLd data={faqPageJsonLd(LOCATIONS_FAQS)} />

      <PageHeader
        crumbs={crumbs}
        title="Fish by island in the How to Fish game"
        description="You are on an island and need the local catch list. Ham stayed on the lighthouse. Scroll to the island you are standing on."
      />

      <p className="text-sm">
        <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
          Fish Finder
        </Link>
        {" · "}
        <Link href="/fish" className="text-teal-deep hover:underline">
          Fish list
        </Link>
        {" · "}
        <Link href="/bait" className="text-teal-deep hover:underline">
          Bait
        </Link>
        {" · "}
        <Link href="/islands" className="text-teal-deep hover:underline">
          Unlock islands
        </Link>
      </p>

      <nav aria-label="Islands" className="flex flex-wrap gap-2 text-sm">
        {islands.map((island) => (
          <a
            key={island.slug}
            href={`#${island.slug}`}
            className="rounded-full border border-line bg-paper px-3 py-1 hover:border-teal hover:text-teal-deep"
          >
            {island.name}
          </a>
        ))}
      </nav>

      <div className="space-y-8">
        {islands.map((island) => {
          const fish = fishFoundOn(island.slug).filter((entry) => !isBoss(entry));
          const bosses = bossesFoundOn(island.slug);
          const baits = baitsFoundOn(island.slug);
          return (
            <section
              key={island.slug}
              id={island.slug}
              className="scroll-mt-24 rounded-2xl border border-line bg-paper p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-semibold">
                  <Link href={`/islands/${island.slug}`} className="hover:text-teal-deep">
                    {island.name}
                  </Link>
                </h2>
                <p className="text-sm text-muted">
                  Island {island.island} of {islands.length}
                </p>
              </div>
              <p className="mt-3 text-sm font-medium text-muted">Fish</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {fish.map((entry) => (
                  <li key={entry.slug}>
                    <Link
                      href={`/fish/${entry.slug}`}
                      className="rounded-full border border-line px-3 py-1 text-sm hover:border-teal"
                    >
                      {entry.name}
                    </Link>
                  </li>
                ))}
              </ul>
              {bosses.length ? (
                <>
                  <p className="mt-4 text-sm font-medium text-muted">Bosses</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {bosses.map((entry) => (
                      <li key={entry.slug}>
                        <Link
                          href={`/bosses/${entry.slug}`}
                          className="rounded-full border border-line px-3 py-1 text-sm hover:border-teal"
                        >
                          {entry.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              {baits.length ? (
                <>
                  <p className="mt-4 text-sm font-medium text-muted">Bait sold here</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {baits.map((entry) => (
                      <li key={entry.slug}>
                        <Link
                          href={`/bait/${entry.slug}`}
                          className="rounded-full border border-line px-3 py-1 text-sm hover:border-teal"
                        >
                          {entry.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </section>
          );
        })}
      </div>

      <section>
        <h2 className="text-xl font-semibold">Fish by island FAQ</h2>
        <dl className="mt-4 space-y-4">
          {LOCATIONS_FAQS.map((faq) => (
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
