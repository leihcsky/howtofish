import Link from "next/link";
import { JsonLd } from "@/components/ui/JsonLd";
import { DetailSection } from "@/components/ui/DetailSection";
import { LegalShell } from "@/components/legal/LegalShell";
import { getGameVersion } from "@/lib/data/version";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  GAME_NAME,
  SITE_CONTACT_EMAIL,
  SITE_NAME,
  SITE_ORIGIN,
  canonicalUrl,
} from "@/lib/site";

export const metadata = pageMetadata({
  title: "About",
  description:
    "How to Fish Game is an independent fan site for the How to Fish game on Steam. It is not affiliated with Dazed Games.",
  path: "/about",
});

export default function AboutPage() {
  const version = getGameVersion();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ];

  return (
    <LegalShell
      crumbs={crumbs}
      title="About"
      description={`${SITE_NAME} is independent fan-made help for the How to Fish game on Steam.`}
      current="/about"
    >
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: `About ${SITE_NAME}`,
          url: canonicalUrl("/about"),
          isPartOf: {
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_ORIGIN,
          },
        }}
      />

      <DetailSection title="What this site is">
        <p>
          {SITE_NAME} ({SITE_ORIGIN.replace("https://", "")}) is a free English-language helper
          for <strong>{GAME_NAME}</strong>, the co-op fishing game by Dazed Games on Steam. Use it
          when you are stuck: where a fish lives, which bait to use, how to beat a boss, or what
          you need before the next island.
        </p>
        <p className="mt-4">
          It is not official. It is not affiliated with, endorsed by, or paid by Dazed Games. How
          to Fish, related names, and in-game art belong to their owners. This site is also not a
          real-world fishing tutorial and not a Palworld guide.
        </p>
      </DetailSection>

      <DetailSection title="What you can do here">
        <ul className="list-disc space-y-1 pl-5">
          <li>Search and browse fish, bait, bosses, islands, weapons, quests, and trophies.</li>
          <li>Read short guides for common stuck points, such as the boat key or a boss trophy.</li>
          <li>Filter catches with Fish Finder or browse fish grouped by island.</li>
          <li>
            Tick fish you have caught in the{" "}
            <Link href="/tracker" className="text-teal-deep hover:underline">
              Fish Tracker
            </Link>
            . That list stays in this browser. It does not sync with Steam.
          </li>
        </ul>
      </DetailSection>

      <DetailSection title="Where the numbers come from">
        <p>
          Catch chances, prices, HP, and other stats come from the game itself. We do not invent
          DPS or other values the game does not expose. Pages can lag a patch; the data version in
          the footer is what this copy currently reflects (now {version.version}).
        </p>
      </DetailSection>

      <DetailSection title="Who runs it">
        <p>
          An independent fan operator runs this site. There is no company masthead and no player
          accounts. For a correction, a copyright question, or a privacy request, use the{" "}
          <Link href="/contact" className="text-teal-deep hover:underline">
            contact page
          </Link>{" "}
          or email{" "}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} className="text-teal-deep hover:underline">
            {SITE_CONTACT_EMAIL}
          </a>
          .
        </p>
      </DetailSection>
    </LegalShell>
  );
}
