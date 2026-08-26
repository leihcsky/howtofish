import Link from "next/link";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAllBaits } from "@/lib/data/baits";
import { getJournalFish } from "@/lib/data/fish";
import { getAllIslands } from "@/lib/data/islands";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { FishFinder } from "./FishFinder";

const FINDER_TITLE = "How to Fish Game Fish Finder: Catch by Island & Bait";
const FINDER_DESCRIPTION =
  "Pick an island and bait in the How to Fish game to see what you can catch. Open a result for the catch table, HP, or sell price.";

const FINDER_FAQS = [
  {
    question: "How do I see what I can catch with this bait?",
    answer:
      "Choose the island you are on and the bait on the rod. The list is what that pair can pull up in the How to Fish game.",
  },
  {
    question: "Why doesn’t Ham work on Forest Island?",
    answer:
      "Ham is a Lighthouse Island table. On Forest Island pick Beginner Lure. Each later island sells its own lure.",
  },
  {
    question: "Are bosses in the Fish Finder?",
    answer:
      "Yes if they have a bait. Spider Crab shows with Empty Beer Can. The mutated whale has no lure, so a bait filter will not list it.",
  },
  {
    question: "Why can’t I find leeches here?",
    answer:
      "Leeches are not in the in-game journal, so they are not in this filter. They are a Forest Island catch for the bait quest. Open the leeches guide.",
  },
  {
    question: "Where are the catch chances?",
    answer:
      "This page is a filter. Open a fish, boss, or bait page from a result for the listed chance and sell price.",
  },
];

export const metadata = pageMetadata({
  title: FINDER_TITLE,
  description: FINDER_DESCRIPTION,
  path: "/tools/fish-finder",
  absoluteTitle: true,
});

export default function FishFinderPage() {
  const fish = getJournalFish().map((entry) => ({
    slug: entry.slug,
    name: entry.name,
    nameZh: entry.nameZh,
    sellPrice: entry.sellPrice,
    locations: entry.locations,
    baitNames: entry.baitNames,
    baitSlugs: entry.baitSlugs,
    class: entry.class,
    bossType: entry.bossType,
  }));
  const islands = getAllIslands().map((entry) => ({ slug: entry.slug, name: entry.name }));
  const baits = getAllBaits().map((entry) => ({ slug: entry.slug, name: entry.name }));
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Tools", path: "/tools" },
    { name: "Fish Finder", path: "/tools/fish-finder" },
  ];

  return (
    <div className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={faqPageJsonLd(FINDER_FAQS)} />
      <PageHeader
        crumbs={crumbs}
        title="How to Fish game Fish Finder"
        description="Already on an island with bait on the rod? Pick both. The list is what that pair can catch."
      />

      <p className="text-sm">
        <Link href="/fish" className="text-teal-deep hover:underline">
          Fish list
        </Link>
        {" · "}
        <Link href="/bait" className="text-teal-deep hover:underline">
          Bait
        </Link>
        {" · "}
        <Link href="/fish/locations" className="text-teal-deep hover:underline">
          Fish by island
        </Link>
        {" · "}
        <Link href="/guides/how-to-find-leeches" className="text-teal-deep hover:underline">
          Find leeches
        </Link>
      </p>

      <FishFinder fish={fish} islands={islands} baits={baits} />

      <section className="max-w-3xl space-y-3">
        <h2 className="text-xl font-semibold">How to use the Fish Finder</h2>
        <ol className="list-decimal space-y-2 pl-5 text-muted">
          <li>Choose the island you are standing on.</li>
          <li>Choose the bait on the rod. Leave bait on All if you only know the island.</li>
          <li>Open a name for the catch table, or a boss for HP and the gun to bring.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Fish Finder FAQ</h2>
        <dl className="mt-4 space-y-4">
          {FINDER_FAQS.map((faq) => (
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
