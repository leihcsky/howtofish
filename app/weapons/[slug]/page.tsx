import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { DetailSection, Paragraphs } from "@/components/ui/DetailSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import {
  bossesForWeapon,
  getWeaponFaqs,
  getWeaponHowTo,
  getWeaponSummary,
  relatedBaitSlugs,
  relatedGuideSlugs,
  relatedWeaponSlugs,
  weaponPageTitle,
} from "@/lib/data/weapon-copy";
import { getAllWeapons, getWeaponBySlug, weaponKindLabel } from "@/lib/data/weapons";
import { baitLinks, bossLinks, guideLinks, guidesForItem, weaponLinks } from "@/lib/data/related";
import { formatMoney } from "@/lib/format";
import { articleJsonLd, breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getAllWeapons().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/weapons/[slug]">) {
  const { slug } = await params;
  const weapon = getWeaponBySlug(slug);
  if (!weapon) return {};
  return pageMetadata({
    title: weaponPageTitle(weapon),
    description: getWeaponSummary(weapon),
    path: `/weapons/${weapon.slug}`,
  });
}

export default async function WeaponDetailPage({ params }: PageProps<"/weapons/[slug]">) {
  const { slug } = await params;
  const weapon = getWeaponBySlug(slug);
  if (!weapon) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Weapons", path: "/weapons" },
    { name: weapon.name, path: `/weapons/${weapon.slug}` },
  ];

  const kind = weaponKindLabel(weapon);
  const summary = getWeaponSummary(weapon);
  const howTo = getWeaponHowTo(weapon);
  const faqs = getWeaponFaqs(weapon);
  const upgrades = weapon.damageUpgrades ?? [];
  const howTitle = weaponPageTitle(weapon);
  const guideSlugs = [
    ...guidesForItem(weapon.slug).map((guide) => guide.slug),
    ...relatedGuideSlugs(weapon),
  ].filter((guideSlug, index, list) => list.indexOf(guideSlug) === index);

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={articleJsonLd({
          title: weaponPageTitle(weapon),
          description: summary,
          path: `/weapons/${weapon.slug}`,
        })}
      />
      <JsonLd data={faqPageJsonLd(faqs)} />
      <PageHeader
        crumbs={crumbs}
        title={weapon.name}
        description={summary}
        actions={kind ? <Badge>{kind}</Badge> : null}
      />

      <StatGrid
        stats={[
          { label: "Kind", value: kind },
          { label: "Cost", value: weapon.cost == null ? undefined : formatMoney(weapon.cost) },
          {
            label: "Sell price",
            value: weapon.sellPrice == null ? undefined : formatMoney(weapon.sellPrice),
          },
          { label: "Base damage", value: weapon.baseDamage },
          {
            label: "Damage path",
            value: upgrades.length ? `${upgrades[0].damage} → ${upgrades[upgrades.length - 1].damage}` : undefined,
          },
          { label: "RPM", value: weapon.rpm ? weapon.rpm.toLocaleString("en-US") : undefined },
          {
            label: "Pellets",
            value:
              weapon.projectileCountPerShot && weapon.projectileCountPerShot > 1
                ? weapon.projectileCountPerShot
                : undefined,
          },
          { label: "Spread", value: weapon.spread || undefined },
          {
            label: "Full auto",
            value: weapon.fullAuto == null ? undefined : weapon.fullAuto ? "Yes" : "No",
          },
          { label: "Range", value: weapon.range },
        ]}
      />

      <DetailSection title={howTitle}>
        <Paragraphs text={howTo} />
      </DetailSection>

      {upgrades.length ? (
        <DetailSection title={`${weapon.name} upgrade ladder`}>
          <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line bg-sand/80 text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Damage</th>
                  <th className="px-4 py-3 font-medium">Step cost</th>
                </tr>
              </thead>
              <tbody>
                {upgrades.map((step) => (
                  <tr key={`${step.damage}-${step.cost}`} className="border-b border-line/70 last:border-0">
                    <td className="px-4 py-3">{step.damage}</td>
                    <td className="px-4 py-3">{step.cost === 0 ? "Included" : formatMoney(step.cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DetailSection>
      ) : null}

      <RelatedGroup title="Bosses this is for" links={bossLinks(bossesForWeapon(weapon.slug))} />
      <RelatedGroup title="Bait for this rod" links={baitLinks(relatedBaitSlugs(weapon))} />
      <RelatedGroup title="Related weapons" links={weaponLinks(relatedWeaponSlugs(weapon))} />
      <RelatedGroup title="Related guides" links={guideLinks(guideSlugs)} />

      <section>
        <h2 className="text-xl font-semibold">{`${weapon.name} FAQ`}</h2>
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
        <Link href="/weapons" className="text-teal-deep hover:underline">
          What gun to buy
        </Link>
        {" · "}
        <Link href="/guides/best-weapons-for-bosses" className="text-teal-deep hover:underline">
          Weapons for bosses
        </Link>
        {" · "}
        <Link href="/bosses" className="text-teal-deep hover:underline">
          Bosses
        </Link>
      </p>
    </article>
  );
}
