import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { getAllGuides, getGuideBySlug } from "@/lib/data/guides";
import { fishLinks, islandLinks, itemLinks, questLinks } from "@/lib/data/related";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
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
    description:
      guide.description
        ? `${guide.description} How to Fish game guide.`
        : `${guide.title} — How to Fish game guide.`,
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

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={articleJsonLd({
          title: guide.title,
          description: guide.description,
          path: `/guides/${guide.slug}`,
          dateModified: guide.updatedAt,
        })}
      />
      <PageHeader
        crumbs={crumbs}
        title={guide.title}
        description={guide.description}
        actions={guide.category ? <Badge>{guide.category}</Badge> : null}
      />
      <Paragraphs text={guide.body} />
      <RelatedGroup title="Related Fish" links={fishLinks(guide.relatedFish)} />
      <RelatedGroup title="Related bait & trophies" links={itemLinks(guide.relatedItems)} />
      <RelatedGroup title="Related Quests" links={questLinks(guide.relatedQuests)} />
      <RelatedGroup title="Related Islands" links={islandLinks(guide.relatedIslands)} />
      <p className="text-sm text-muted">
        Looking for another catch?{" "}
        <Link href="/tools/fish-finder" className="text-teal-deep hover:underline">
          Use the Fish Finder
        </Link>
        .
      </p>
    </article>
  );
}
