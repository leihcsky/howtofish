import Link from "next/link";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  GUIDE_CATEGORY_LABELS,
  GUIDES_DESCRIPTION,
  GUIDES_FAQS,
  GUIDES_TITLE,
} from "@/lib/data/guide-copy";
import { getAllGuides, getGuideCategories } from "@/lib/data/guides";
import { collectionPageJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: GUIDES_TITLE,
  description: GUIDES_DESCRIPTION,
  path: "/guides",
  absoluteTitle: true,
});

export default function GuidesIndexPage() {
  const guides = getAllGuides();
  const categories = getGuideCategories();

  return (
    <div className="space-y-10">
      <JsonLd
        data={collectionPageJsonLd({
          name: GUIDES_TITLE,
          description: GUIDES_DESCRIPTION,
          path: "/guides",
          items: guides.map((entry) => ({
            name: entry.title,
            path: `/guides/${entry.slug}`,
          })),
        })}
      />
      <JsonLd data={faqPageJsonLd(GUIDES_FAQS)} />

      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
        ]}
        title="How to Fish game guides"
        description="The boat will not start. Ham stopped working. Desert Island will not unlock. Pick the job you are stuck on."
      />

      <section className="max-w-3xl space-y-3">
        <p className="text-muted">
          Start with the lighthouse boat if you are still on the first island. Forest Island is
          where leeches are. Keep the Giant Piranha Skeleton or Desert Island stays locked. Carrot
          is the Pufferfish bait — not Standard Lure.
        </p>
      </section>

      {categories.map((category) => (
        <section key={category}>
          <h2 className="text-xl font-semibold">{GUIDE_CATEGORY_LABELS[category] ?? category}</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-paper">
            {guides
              .filter((guide) => guide.category === category)
              .map((guide) => (
                <li key={guide.id}>
                  <Link href={`/guides/${guide.slug}`} className="block px-4 py-4 hover:bg-sand/70">
                    <h3 className="font-semibold">{guide.title}</h3>
                    {guide.description ? (
                      <p className="mt-1 text-sm text-muted">{guide.description}</p>
                    ) : null}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}

      <section>
        <h2 className="text-xl font-semibold">Guides FAQ</h2>
        <dl className="mt-4 space-y-4">
          {GUIDES_FAQS.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-line bg-paper px-5 py-4">
              <dt className="font-semibold">{faq.question}</dt>
              <dd className="mt-2 text-muted">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="text-sm text-muted">
        <Link href="/fish" className="text-teal-deep hover:underline">
          Fish list
        </Link>
        {" · "}
        <Link href="/bosses" className="text-teal-deep hover:underline">
          Bosses
        </Link>
        {" · "}
        <Link href="/islands" className="text-teal-deep hover:underline">
          Islands
        </Link>
        {" · "}
        <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
          Fish Finder
        </Link>
      </p>
    </div>
  );
}
