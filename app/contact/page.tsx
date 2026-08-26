import { ExtLink } from "@/components/legal/ExtLink";
import { LegalShell } from "@/components/legal/LegalShell";
import { JsonLd } from "@/components/ui/JsonLd";
import { DetailSection } from "@/components/ui/DetailSection";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  SITE_CONTACT_EMAIL,
  SITE_NAME,
  SITE_ORIGIN,
  canonicalUrl,
} from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact",
  description: `Email ${SITE_CONTACT_EMAIL} about ${SITE_NAME}: corrections, privacy, or copyright.`,
  path: "/contact",
});

export default function ContactPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <LegalShell
      crumbs={crumbs}
      title="Contact"
      description="Use email. There is no account system and no live chat."
      current="/contact"
    >
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: `Contact ${SITE_NAME}`,
          url: canonicalUrl("/contact"),
          isPartOf: {
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_ORIGIN,
          },
          mainEntity: {
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_ORIGIN,
            email: SITE_CONTACT_EMAIL,
          },
        }}
      />

      <DetailSection title="Email">
        <p>
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} className="text-teal-deep hover:underline">
            {SITE_CONTACT_EMAIL}
          </a>
        </p>
        <p className="mt-4">
          This is the public address for {SITE_NAME}. We read it for game-data corrections, privacy
          requests, and copyright notices. We do not offer phone support or a postal drop box.
        </p>
      </DetailSection>

      <DetailSection title="What to include">
        <ul className="list-disc space-y-1 pl-5">
          <li>The page URL, if the note is about a specific fish, bait, boss, or guide.</li>
          <li>What you think is wrong, and what the game shows on your screen.</li>
          <li>For a privacy request, the email you are writing from and what you want us to do.</li>
          <li>
            For copyright, your contact details, the work you own, and the URL you want reviewed.
          </li>
        </ul>
      </DetailSection>

      <DetailSection title="What we cannot do">
        <p>
          We cannot change your Steam save, reset the in-game journal, or refund a Steam purchase.
          Those go to{" "}
          <ExtLink href="https://store.steampowered.com/">Steam</ExtLink> or Dazed Games. We also
          cannot debug a crash or a multiplayer disconnect from this website.
        </p>
      </DetailSection>
    </LegalShell>
  );
}
