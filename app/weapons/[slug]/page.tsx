import { notFound } from "next/navigation";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { RelatedGroup } from "@/components/ui/RelatedGroup";
import { StatGrid } from "@/components/ui/StatGrid";
import { getAllWeapons, getWeaponBySlug } from "@/lib/data/weapons";
import { guideLinks, guidesForItem } from "@/lib/data/related";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return getAllWeapons().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/weapons/[slug]">) {
  const { slug } = await params;
  const weapon = getWeaponBySlug(slug);
  if (!weapon) return {};
  return pageMetadata({
    title: weapon.name,
    description: `${weapon.name} weapon stats for the How to Fish game.`,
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

  const upgradePath = weapon.damageUpgrades?.length
    ? `${weapon.damageUpgrades[0].damage} → ${weapon.damageUpgrades[weapon.damageUpgrades.length - 1].damage}`
    : undefined;

  return (
    <article className="space-y-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHeader crumbs={crumbs} title={weapon.name} description={weapon.nameZh} />
      <StatGrid
        stats={[
          { label: "Class", value: weapon.class },
          { label: "Cost", value: weapon.cost },
          { label: "Sell price", value: weapon.sellPrice },
          { label: "Base damage", value: weapon.baseDamage },
          { label: "Damage path", value: upgradePath },
          { label: "RPM", value: weapon.rpm },
          { label: "Pellets", value: weapon.projectileCountPerShot },
          { label: "Spread", value: weapon.spread },
          { label: "Projectile speed", value: weapon.projSpeed },
          { label: "Full auto", value: weapon.fullAuto == null ? undefined : weapon.fullAuto ? "Yes" : "No" },
          { label: "Range", value: weapon.range },
        ]}
      />
      <RelatedGroup
        title="Related Guides"
        links={guideLinks(guidesForItem(weapon.slug).map((guide) => guide.slug))}
      />
    </article>
  );
}
