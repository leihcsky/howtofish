import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { BulletList, DetailSection, NumberedList, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { getGuideFaqs, getGuideSummary, getGuideWalkthrough, guideFooterLinks } from "@/lib/data/guide-copy";
import { getAllGuides, getGuideBySlug } from "@/lib/data/guides";
import { baitLinks, fishLinks, islandLinks, itemLinks, weaponLinks } from "@/lib/data/related";
import { articleJsonLd, breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getAllGuides().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.title,
    description: getGuideSummary(guide),
    path: `/guides/${guide.slug}`,
  });
}

export default async function GuideDetailPage({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
    { name: guide.title, path: `/guides/${guide.slug}` },
  ];
  const summary = getGuideSummary(guide);
  const faqs = getGuideFaqs(guide);
  const walk = getGuideWalkthrough(guide.slug);
  const more = guideFooterLinks(guide.slug);

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={articleJsonLd({
          title: guide.title,
          description: summary,
          path: `/guides/${guide.slug}`,
          dateModified: guide.updatedAt,
        })}
      />
      {faqs.length ? <JsonLd data={faqPageJsonLd(faqs)} /> : null}
      <PageHeader
        crumbs={crumbs}
        title={guide.title}
        description={summary}
        actions={guide.category ? <Badge>{guide.category}</Badge> : null}
      />
      {walk ? (
        <>
          {walk.need?.length ? (
            <DetailSection title="What you need">
              <BulletList items={walk.need} />
            </DetailSection>
          ) : null}
          {walk.steps?.length ? (
            <DetailSection title="Do this">
              <NumberedList items={walk.steps} />
            </DetailSection>
          ) : null}
          {walk.mistakes?.length ? (
            <DetailSection title="If it still fails">
              <BulletList items={walk.mistakes} />
            </DetailSection>
          ) : null}
          {walk.next ? (
            <DetailSection title="After that">
              <p>{walk.next}</p>
            </DetailSection>
          ) : null}
        </>
      ) : (
        <Paragraphs text={guide.body} />
      )}
      <RelatedGroup title="Related fish and bosses" links={fishLinks(guide.relatedFish)} />
      <RelatedGroup
        title="Related bait and gear"
        links={[
          ...baitLinks(guide.relatedItems),
          ...itemLinks(guide.relatedItems),
          ...weaponLinks(guide.relatedItems),
        ]}
      />
      <RelatedGroup title="Related islands" links={islandLinks(guide.relatedIslands)} />

      {faqs.length ? (
        <section>
          <h2 className="text-xl font-semibold">{`${guide.title} FAQ`}</h2>
          <dl className="mt-4 space-y-4">
            {faqs.map((faq) => (
              <div key={faq.question} className="rounded-2xl border border-line bg-paper px-5 py-4">
                <dt className="font-semibold">{faq.question}</dt>
                <dd className="mt-2 text-muted">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <p className="text-sm text-muted">
        <Link href="/guides" className="text-teal-deep hover:underline">
          All guides
        </Link>
        {more.map((link) => (
          <span key={link.href}>
            {" · "}
            <Link href={link.href} className="text-teal-deep hover:underline">
              {link.label}
            </Link>
          </span>
        ))}
      </p>
    </article>
  );
}
