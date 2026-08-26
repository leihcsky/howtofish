import Link from "next/link";
import { CardLink } from "@/components/ui/CardLink";
import { JsonLd } from "@/components/ui/JsonLd";
import { SearchForm } from "@/components/search/SearchForm";
import { getAllBaits } from "@/lib/data/baits";
import { getCatalogFish, getBosses } from "@/lib/data/fish";
import { getAllGuides } from "@/lib/data/guides";
import { getAllIslands } from "@/lib/data/islands";
import { getAllWeapons } from "@/lib/data/weapons";
import { getGameVersion } from "@/lib/data/version";
import { HOME_FAQS } from "@/lib/home-content";
import { faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_TAGLINE } from "@/lib/site";

export const metadata = pageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  const version = getGameVersion();
  const counts = {
    fish: getCatalogFish().length,
    bait: getAllBaits().length,
    bosses: getBosses().length,
    weapons: getAllWeapons().length,
    islands: getAllIslands().length,
  };
  const guides = getAllGuides().slice(0, 6);

  return (
    <div className="space-y-14">
      <JsonLd data={faqPageJsonLd(HOME_FAQS)} />

      <section className="rounded-3xl border border-line bg-paper px-6 py-10 sm:px-10">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-deep">
          Fan help for the Steam game
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          How to Fish game help: look up fish, bait, bosses, and islands
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-muted">{SITE_TAGLINE}</p>
        <p className="mt-4 max-w-3xl text-muted">
          This site is for the How to Fish game on Steam by Dazed Games. Look up where a fish
          lives, which bait to use, how to beat a boss, and what you need before the next island.
          It is not a real-world fishing tutorial, and it is not a Palworld fishing guide.
        </p>
        <div className="mt-6 max-w-xl">
          <SearchForm size="lg" />
        </div>
        <p className="mt-4 text-sm text-muted">Updated {version.lastUpdated}.</p>
      </section>

      <section className="max-w-3xl space-y-3">
        <h2 className="text-2xl font-semibold">What you can do here</h2>
        <p className="text-muted">
          How to Fish is a co-op fishing game: you bait a rod, land a catch, and sometimes fight
          what you pull up. Players usually get stuck on three things — the wrong bait, a boss they
          cannot kill, or an island that will not unlock. This site is built around those problems.
        </p>
        <p className="text-muted">
          The Database lists — fish, bait, bosses, islands, and weapons — are for quick lookup.
          The guides walk through common stuck points such as the boat key, leeches, Island 3 bait,
          Pufferfish, and the volcanic whale. The Fish Finder is for when you already know the
          island or bait and just want the catch list.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">How to Fish game DB</h2>
        <p className="mt-2 max-w-3xl text-muted">
          Start here if you already know the name. Fish pages show location and bait. Bait pages
          show the catch table. Boss pages show HP and how to fight. Island pages show what you
          need before you sail on.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <CardLink
            href="/fish"
            title="Fish"
            description={`${counts.fish} fish — where they live and what bait catches them`}
          />
          <CardLink
            href="/bait"
            title="Bait"
            description={`${counts.bait} baits and lures — what you actually pull up`}
          />
          <CardLink
            href="/bosses"
            title="Bosses"
            description={`${counts.bosses} bosses — location, bait, HP, and how to beat them`}
          />
          <CardLink
            href="/islands"
            title="Islands"
            description={`${counts.islands} islands — what to finish before you sail on`}
          />
          <CardLink
            href="/weapons"
            title="Weapons"
            description={`${counts.weapons} weapons — what to bring to a boss fight`}
          />
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Guides</h2>
        <p className="mt-2 max-w-3xl text-muted">
          Use these when you are stuck on a quest, a boss, or the next island. They are written as
          walkthroughs, not as a copy of every fish page.
        </p>
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-paper">
          {guides.map((guide) => (
            <li key={guide.id}>
              <Link href={`/guides/${guide.slug}`} className="block px-4 py-3 hover:bg-sand/70">
                <span className="font-medium">{guide.title}</span>
                {guide.description ? (
                  <p className="mt-1 text-sm text-muted">{guide.description}</p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/guides" className="mt-3 inline-flex text-teal-deep hover:underline">
          All guides
        </Link>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Find a fish</h2>
        <p className="mt-2 max-w-3xl text-muted">
          If you are already on an island and want to know what a bait can catch, skip the full
          lists and filter. You can also browse every fish grouped by island.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <CardLink
            href="/tools/fish-finder"
            title="Fish Finder"
            description="Choose an island and bait, then see what can show up."
          />
          <CardLink
            href="/fish/locations"
            title="Fish by island"
            description="Every fish listed under the island where you catch it."
          />
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">How to Fish game FAQ</h2>
        <p className="mt-2 max-w-3xl text-muted">
          Quick answers to the questions people bring here from Steam. Open a linked page when you
          need the full list or walkthrough.
        </p>
        <dl className="mt-6 space-y-5">
          {HOME_FAQS.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-line bg-paper px-5 py-4">
              <dt className="text-lg font-semibold">{faq.question}</dt>
              <dd className="mt-2 text-muted">{faq.answer}</dd>
              {faq.links.length ? (
                <dd className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                  {faq.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-teal-deep hover:underline"
                    >
                      {link.label}
                    </Link>
                  ))}
                </dd>
              ) : null}
            </div>
          ))}
        </dl>
      </section>

      <section className="max-w-3xl">
        <h2 className="text-2xl font-semibold">About this site</h2>
        <p className="mt-3 text-muted">
          Fan-made help for the How to Fish game on Steam. Catch chances, prices, and stats come
          from the game itself. We do not invent numbers the game does not have, and we are not
          affiliated with Dazed Games.
        </p>
        <Link href="/about" className="mt-3 inline-flex text-teal-deep hover:underline">
          More about the site
        </Link>
      </section>
    </div>
  );
}
