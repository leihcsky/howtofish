import Link from "next/link";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { TrackerClient } from "@/components/tracker/TrackerClient";
import { getJournalFish } from "@/lib/data/fish";
import { getAllIslands } from "@/lib/data/islands";
import { fishHref } from "@/lib/data/related";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const TRACKER_TITLE = "How to Fish Game Fish Tracker: Check Off Fish You Caught";
const TRACKER_DESCRIPTION =
  "Check off fish you have caught in the How to Fish game. Progress stays in this browser. It does not sync with Steam.";

const TRACKER_FAQS = [
  {
    question: "Does this Fish Tracker sync with the How to Fish game?",
    answer:
      "No. It is a checklist on this website. Ticks do not change your in-game journal, and catching a fish in-game does not tick it here.",
  },
  {
    question: "Where is my tracker progress saved?",
    answer:
      "Only in this browser on this device. Another computer, phone, or a cleared site cache starts at zero.",
  },
  {
    question: "Can I mark a fish collected from its page?",
    answer:
      "Yes. Open a fish or boss and use Mark collected. That is the same list as this tracker.",
  },
  {
    question: "Are bosses on the Fish Tracker?",
    answer:
      "Yes if they are in the in-game journal. Spider Crab and Pufferfish are here. Leeches are not — they are excluded from the journal.",
  },
];

export const metadata = pageMetadata({
  title: TRACKER_TITLE,
  description: TRACKER_DESCRIPTION,
  path: "/tracker",
  absoluteTitle: true,
});

export default function TrackerPage() {
  const islands = getAllIslands();
  const fish = getJournalFish().map((entry) => ({
    id: entry.id,
    slug: entry.slug,
    href: fishHref(entry),
    name: entry.name,
    rarity: entry.bossType && entry.bossType !== "none" ? entry.bossType : entry.class,
    locations: entry.locations.map(
      (slug) => islands.find((island) => island.slug === slug)?.name ?? slug,
    ),
  }));
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Tools", path: "/tools" },
    { name: "Fish Tracker", path: "/tracker" },
  ];

  return (
    <div className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={faqPageJsonLd(TRACKER_FAQS)} />
      <PageHeader
        crumbs={crumbs}
        title="How to Fish game Fish Tracker"
        description="Tick the fish you have already landed. This does not sync with the Steam game. Clearing this browser’s site data clears the ticks."
      />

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

      <TrackerClient fish={fish} />

      <section className="max-w-3xl space-y-3">
        <h2 className="text-xl font-semibold">How to use the Fish Tracker</h2>
        <ol className="list-decimal space-y-2 pl-5 text-muted">
          <li>Tick a fish when you catch it, or search by name first.</li>
          <li>You can also mark it collected on the fish or boss page. Both write to this list.</li>
          <li>Need bait or an island? Open the name. The tracker only stores the tick.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Fish Tracker FAQ</h2>
        <dl className="mt-4 space-y-4">
          {TRACKER_FAQS.map((faq) => (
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
