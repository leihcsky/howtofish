import Link from "next/link";
import { ExtLink } from "@/components/legal/ExtLink";
import { LegalShell } from "@/components/legal/LegalShell";
import { JsonLd } from "@/components/ui/JsonLd";
import { DetailSection } from "@/components/ui/DetailSection";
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
  title: "Terms of Service",
  description:
    "Terms for using How to Fish Game, an unofficial fan site for the How to Fish game on Steam.",
  path: "/terms",
});

export default function TermsPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Terms", path: "/terms" },
  ];

  return (
    <LegalShell
      crumbs={crumbs}
      title="Terms of Service"
      description={`These terms apply when you use ${SITE_NAME} at ${SITE_ORIGIN.replace("https://", "")}.`}
      current="/terms"
    >
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Terms of Service",
          url: canonicalUrl("/terms"),
          isPartOf: {
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_ORIGIN,
          },
        }}
      />

      <DetailSection title="Agreement">
        <p>
          By using this website you agree to these terms and to the{" "}
          <Link href="/privacy" className="text-teal-deep hover:underline">
            Privacy Policy
          </Link>
          . If you do not agree, do not use the site.
        </p>
      </DetailSection>

      <DetailSection title="Unofficial fan site">
        <p>
          {SITE_NAME} is independent help for {GAME_NAME} on Steam. It is not an official product
          of Dazed Games. How to Fish, Steam, and other marks belong to their owners. Use of those
          names is for identification only. Nothing here is an endorsement, partnership, or license
          from the developer, publisher, or Valve.
        </p>
      </DetailSection>

      <DetailSection title="What the site provides">
        <p>
          We publish game data, short guides, and browser tools such as the Fish Tracker. Content
          is for personal, non-commercial use as a player reference. Stats and walkthroughs can be
          incomplete or out of date after a patch. Play the game for the real rules. We do not
          promise that a listed bait, HP value, or unlock step will work on your save.
        </p>
      </DetailSection>

      <DetailSection title="No Steam account link">
        <p>
          This site does not log you into Steam and does not read or write your in-game journal.
          Tracker ticks exist only in your browser. We are not responsible for lost ticks, a
          cleared cache, or a mismatch with what you have caught in the game.
        </p>
      </DetailSection>

      <DetailSection title="Acceptable use">
        <ul className="list-disc space-y-2 pl-5">
          <li>Do not attack, scrape in a way that harms availability, or overload the site.</li>
          <li>Do not use the site to distribute malware or to impersonate Dazed Games or us.</li>
          <li>
            Do not copy large parts of the original writing here and republish it as your own
            without permission. Game names and extracted stat tables remain subject to the rights
            of their owners.
          </li>
        </ul>
      </DetailSection>

      <DetailSection title="Intellectual property">
        <p>
          Original page copy, layout, and selection of help text on this site are provided by the
          site operator. In-game names, items, and numbers come from {GAME_NAME}. If you believe
          material here infringes your copyright, email{" "}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} className="text-teal-deep hover:underline">
            {SITE_CONTACT_EMAIL}
          </a>{" "}
          with the URL and a description of the work. We will review and, where appropriate, remove
          or correct the page.
        </p>
      </DetailSection>

      <DetailSection title="Third-party services">
        <p>
          Pages may load Google Analytics, and may later load Google ads. Cloudflare delivers the
          site. Those companies have their own terms. Steam store pages we link are operated by
          Valve. Example:{" "}
          <ExtLink href="https://store.steampowered.com/">store.steampowered.com</ExtLink>.
        </p>
      </DetailSection>

      <DetailSection title="Disclaimer">
        <p>
          The site is provided “as is.” To the fullest extent the law allows, we disclaim warranties
          of accuracy, fitness for a particular purpose, and non-infringement. Game progress, Steam
          purchases, and multiplayer issues are between you and Steam or the developer.
        </p>
      </DetailSection>

      <DetailSection title="Limitation of liability">
        <p>
          To the fullest extent the law allows, the operator of {SITE_NAME} is not liable for lost
          profits, lost data, or indirect or consequential damages arising from use of the site,
          including a wrong bait or island tip. If a court finds a limitation unenforceable, our
          liability for a claim about this site is limited to zero, because use of the site is
          free.
        </p>
      </DetailSection>

      <DetailSection title="Changes">
        <p>
          We may change these terms, the pages, or the tools. The date at the top is the latest
          revision. Continued use after a change is acceptance of the new terms.
        </p>
      </DetailSection>

      <DetailSection title="Contact">
        <p>
          Questions about these terms:{" "}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} className="text-teal-deep hover:underline">
            {SITE_CONTACT_EMAIL}
          </a>
          . More detail is on the{" "}
          <Link href="/contact" className="text-teal-deep hover:underline">
            contact page
          </Link>
          .
        </p>
      </DetailSection>
    </LegalShell>
  );
}
