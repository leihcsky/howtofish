import Link from "next/link";
import { ExtLink } from "@/components/legal/ExtLink";
import { LegalShell } from "@/components/legal/LegalShell";
import { JsonLd } from "@/components/ui/JsonLd";
import { DetailSection } from "@/components/ui/DetailSection";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  GA_MEASUREMENT_ID,
  SITE_CONTACT_EMAIL,
  SITE_NAME,
  SITE_ORIGIN,
  TRACKER_STORAGE_KEY,
  canonicalUrl,
} from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How How to Fish Game collects and uses data: the fish tracker, Google Analytics, cookies, and possible Google ads.",
  path: "/privacy",
});

export default function PrivacyPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy", path: "/privacy" },
  ];

  return (
    <LegalShell
      crumbs={crumbs}
      title="Privacy Policy"
      description={`${SITE_NAME} does not require an account. This page explains what this site and third parties such as Google may collect.`}
      current="/privacy"
    >
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Privacy Policy",
          url: canonicalUrl("/privacy"),
          isPartOf: {
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_ORIGIN,
          },
        }}
      />

      <DetailSection title="Who we are">
        <p>
          {SITE_NAME} is an independent fan website at {SITE_ORIGIN}. Contact:{" "}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} className="text-teal-deep hover:underline">
            {SITE_CONTACT_EMAIL}
          </a>
          . See also{" "}
          <Link href="/about" className="text-teal-deep hover:underline">
            About
          </Link>{" "}
          and{" "}
          <Link href="/contact" className="text-teal-deep hover:underline">
            Contact
          </Link>
          .
        </p>
      </DetailSection>

      <DetailSection title="What we collect">
        <p>We do not ask you to create an account, and we do not run a user database.</p>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li>
            <strong>Fish Tracker.</strong> If you tick fish as collected, those IDs stay in this
            browser under the localStorage key <code>{TRACKER_STORAGE_KEY}</code>. We do not receive
            that list. Clearing site data, switching devices, or using another browser starts at
            zero. The tracker does not sync with Steam.
          </li>
          <li>
            <strong>Search in the address bar.</strong> Search terms can appear in the page URL on
            this device. We do not store a search history on a server of our own.
          </li>
          <li>
            <strong>Hosting and security logs.</strong> The site is served through Cloudflare. Like
            most CDNs, Cloudflare may process IP address, user agent, request URL, and similar
            technical data to deliver pages and reduce abuse. See{" "}
            <ExtLink href="https://www.cloudflare.com/privacypolicy/">
              Cloudflare’s privacy policy
            </ExtLink>
            .
          </li>
        </ul>
      </DetailSection>

      <DetailSection title="Google Analytics">
        <p>
          The live site uses Google Analytics 4 (gtag.js), measurement ID {GA_MEASUREMENT_ID}, to
          count visits and see which pages are used. Google may collect device and browser type,
          approximate location derived from IP address, pages viewed, referrer, and similar usage
          data. Google may use cookies or similar identifiers for this. Analytics runs on the
          published site, not in local development.
        </p>
        <p className="mt-4">
          Google explains this in{" "}
          <ExtLink href="https://policies.google.com/privacy">Google’s privacy policy</ExtLink> and{" "}
          <ExtLink href="https://policies.google.com/technologies/partner-sites">
            How Google uses information from sites that use its services
          </ExtLink>
          . You can also use the{" "}
          <ExtLink href="https://tools.google.com/dlpage/gaoptout">
            Google Analytics opt-out browser add-on
          </ExtLink>{" "}
          where Google still offers it.
        </p>
      </DetailSection>

      <DetailSection title="Advertising">
        <p>
          This site may display ads from Google AdSense or other Google advertising products. We
          do not currently sell a separate subscriber list or share Fish Tracker ticks with
          advertisers.
        </p>
        <p className="mt-4">When ads are shown, the following applies:</p>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li>
            Third party vendors, including Google, use cookies to serve ads based on a user&apos;s
            prior visits to this website or other websites.
          </li>
          <li>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to
            users based on their visit to this site and/or other sites on the Internet.
          </li>
          <li>
            Users may opt out of personalized advertising by visiting{" "}
            <ExtLink href="https://adssettings.google.com/">Google Ads Settings</ExtLink>.
            Alternatively, you can opt out of some third-party vendors&apos; use of cookies for
            personalized advertising at{" "}
            <ExtLink href="https://www.aboutads.info/">www.aboutads.info</ExtLink>.
          </li>
        </ul>
        <p className="mt-4">
          Google describes advertising cookies further in{" "}
          <ExtLink href="https://policies.google.com/technologies/ads">
            How Google uses cookies in advertising
          </ExtLink>
          . Other ad partners that Google or this site may use can also place or read cookies, use
          web beacons, or collect IP addresses and device identifiers to measure ads and, where
          allowed, personalize them. Their own policies apply to that processing.
        </p>
      </DetailSection>

      <DetailSection title="Cookies and similar storage">
        <p>
          Cookies, local storage, pixels, and similar technologies may be set by this site or by
          Google (Analytics and, when ads run, advertising tags). They can remember a visit, measure
          traffic, or help show ads. You can block or delete cookies in your browser. Blocking them
          may stop the Fish Tracker or make ads less relevant; the rest of the guides still load.
        </p>
      </DetailSection>

      <DetailSection title="How this information is used">
        <ul className="list-disc space-y-2 pl-5">
          <li>To serve the pages you request and keep the site available.</li>
          <li>To understand which help pages are useful, via Google Analytics.</li>
          <li>To show ads, if and when Google ads are enabled on a page.</li>
          <li>To answer email you send us, including privacy or copyright mail.</li>
        </ul>
      </DetailSection>

      <DetailSection title="Sharing">
        <p>
          We do not sell personal information. Google and Cloudflare process data as independent
          services when you load this site, under their terms. If you email us, that message sits
          with our email provider so we can reply. We may disclose information if required by law
          or to protect the site against abuse.
        </p>
      </DetailSection>

      <DetailSection title="Retention">
        <p>
          Fish Tracker ticks last until you clear them or this browser&apos;s site data. Analytics
          and ad identifiers follow Google&apos;s retention settings. Emails we receive are kept
          only as long as needed to handle the request.
        </p>
      </DetailSection>

      <DetailSection title="Your choices">
        <ul className="list-disc space-y-2 pl-5">
          <li>Do not use the Fish Tracker if you do not want ticks stored locally.</li>
          <li>Use browser controls to block cookies or clear site data.</li>
          <li>
            Use{" "}
            <ExtLink href="https://adssettings.google.com/">Google Ads Settings</ExtLink> and{" "}
            <ExtLink href="https://www.aboutads.info/">aboutads.info</ExtLink> for personalized ads.
          </li>
          <li>
            Email {SITE_CONTACT_EMAIL} if you want us to delete an email thread you sent. We cannot
            delete Google Analytics or ad records stored by Google, and we cannot see your Fish
            Tracker from our side.
          </li>
        </ul>
      </DetailSection>

      <DetailSection title="Children">
        <p>
          This site is a helper for a Steam game. It is not directed at children under 13, and we
          do not knowingly collect personal information from children. If you believe a child has
          sent us personal information, email {SITE_CONTACT_EMAIL} and we will delete that message.
        </p>
      </DetailSection>

      <DetailSection title="Visitors outside the United States">
        <p>
          The site is hosted on Cloudflare&apos;s network and uses Google services that may process
          data in the United States and other countries. We do not currently show a separate
          consent banner. If you are in the EEA, UK, or Switzerland, you can use browser cookie
          controls and Google&apos;s opt-outs above. Personalized ads in those regions may be
          limited until a certified consent tool is added.
        </p>
      </DetailSection>

      <DetailSection title="Changes">
        <p>
          We may update this policy when the site, analytics, or ads change. The date at the top is
          the latest revision. Continued use after a change means you should read the new text.
        </p>
      </DetailSection>
    </LegalShell>
  );
}
