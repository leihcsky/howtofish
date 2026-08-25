import Link from "next/link";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { ISLAND_HOPS } from "@/lib/data/island-copy";
import { getAllIslands } from "@/lib/data/islands";
import {
  adjacentIslands,
  baitsFoundOn,
  bossesFoundOn,
  unlockQuestFor,
} from "@/lib/data/related";
import { collectionPageJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import type { Island } from "@/types/game";

const ISLAND_TITLE = "How to Unlock Islands in the How to Fish Game: Boat, Order & Quests";
const ISLAND_DESCRIPTION =
  "Islands in the How to Fish game open in order. Get the boat on Lighthouse Island, keep the Giant Piranha skeleton for Desert Island, and buy each island’s local lure. Do not sell quest trophies before the hand-in.";

const ISLAND_FAQS = [
  {
    question: "How do I unlock the next island in the How to Fish game?",
    answer:
      "Islands open in order, not by paying the shop. Finish the lighthouse bait quest and unlock the boat to reach Forest Island. Keep the Giant Piranha skeleton to unlock Desert Island. Desert’s island quest opens Rocks Island. The Rocks seagull quest opens Volcano Island.",
  },
  {
    question: "How do I get the boat on Lighthouse Island?",
    answer:
      "The wrecked boat is not a shop purchase. Bait the Crab-Fishing Rod with Empty Beer Can, pull Spider Crab, kill it, and hand the trophy in. After the lighthouse keeper and Melvin, check the wreck. Ham and French Fry will not start that fight.",
  },
  {
    question: "Why doesn’t Ham work after I leave the lighthouse?",
    answer:
      "Each later island sells its own lure. Forest Island uses Beginner Lure. Desert Island uses Standard Lure, plus Carrot for Pufferfish. Rocks Island uses Professional Lure. Volcano Island uses Scientific Lure. Free lighthouse bait stays on Lighthouse Island tables.",
  },
  {
    question: "Which trophies should I keep?",
    answer:
      "Keep Spider Crab’s trophy until the boat quest takes it. Keep the Giant Piranha skeleton or Desert Island stays locked. Keep Pufferfish Fin for the next hop from Desert. Keep Whale Fin at the volcano. Selling the trophy can block the unlock even if you already killed the boss.",
  },
  {
    question: "How many islands are in the How to Fish game?",
    answer:
      "Five, in this order: Lighthouse Island, Forest Island, Desert Island, Rocks Island, and Volcano Island. The mutated whale on Volcano Island is the last numbered fight, not a sixth island.",
  },
];

export const metadata = pageMetadata({
  title: ISLAND_TITLE,
  description: ISLAND_DESCRIPTION,
  path: "/islands",
  absoluteTitle: true,
});

function baitLabel(slug: string, island: Island) {
  const bait = baitsFoundOn(island.slug).find((entry) => entry.slug === slug);
  return bait ? { href: `/bait/${bait.slug}`, label: bait.name } : null;
}

export default function IslandsIndexPage() {
  const islands = getAllIslands();

  const rows = islands.map((island) => {
    const hop = ISLAND_HOPS[island.slug];
    const unlock = unlockQuestFor(island);
    const { next } = adjacentIslands(island);
    const gate = hop?.gateSlug ? bossesFoundOn(island.slug).find((entry) => entry.slug === hop.gateSlug) : undefined;
    const baitLinks = (hop?.baitSlugs ?? [])
      .map((slug) => baitLabel(slug, island))
      .filter((link): link is { href: string; label: string } => Boolean(link));
    return { island, hop, unlock, next, gate, baitLinks };
  });

  return (
    <div className="space-y-10">
      <JsonLd
        data={collectionPageJsonLd({
          name: ISLAND_TITLE,
          description: ISLAND_DESCRIPTION,
          path: "/islands",
          items: islands.map((entry) => ({ name: entry.name, path: `/islands/${entry.slug}` })),
        })}
      />
      <JsonLd data={faqPageJsonLd(ISLAND_FAQS)} />

      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Islands", path: "/islands" },
        ]}
        title="How to unlock islands in the How to Fish game"
        description="Five islands, in order. The boat is a quest, each hop has a local lure, and selling the wrong trophy can stop you sailing."
        actions={
          <p className="text-sm">
            <Link href="/fish/locations" className="text-teal-deep hover:underline">
              Fish by island
            </Link>
            {" · "}
            <Link href="/bosses" className="text-teal-deep hover:underline">
              Bosses
            </Link>
          </p>
        }
      />

      <section className="max-w-3xl space-y-3 text-muted">
        <p>
          You cannot skip ahead. Lighthouse Island is the start. Forest Island opens after the
          lighthouse boat works. Desert Island wants the Giant Piranha skeleton. Rocks Island and
          Volcano Island follow the later unlock quests, not a second boat in the shop.
        </p>
        <p>
          Ham and French Fry are the free lighthouse tables. After you hop, buy the lure sold on
          that island or the catch tables will not match. If you are looking up a fish name rather
          than a locked boat, use Fish by island.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Sail this order</h2>
        <p className="mt-2 max-w-3xl text-muted">
          Each card is one hop: how you arrive, what to buy, and the fight that usually stalls
          people.
        </p>
        <ol className="mt-4 space-y-4">
          {rows.map(({ island, hop, unlock, next, gate, baitLinks }, index) => (
            <li key={island.slug} className="rounded-2xl border border-line bg-paper px-5 py-5">
              <p className="text-sm text-muted">
                {index + 1} of {islands.length}
              </p>
              <h3 className="mt-1 text-xl font-semibold">
                <Link href={`/islands/${island.slug}`} className="text-teal-deep hover:underline">
                  {island.name}
                </Link>
              </h3>
              {hop ? <p className="mt-2 text-muted">{hop.note}</p> : null}
              <p className="mt-3 text-sm">
                {unlock ? (
                  <>
                    Opens after{" "}
                    <Link href={`/quests/${unlock.slug}`} className="text-teal-deep hover:underline">
                      {unlock.name}
                    </Link>
                    .
                  </>
                ) : (
                  "Starting island — no unlock quest."
                )}
                {next ? (
                  <>
                    {" "}
                    Next:{" "}
                    <Link href={`/islands/${next.slug}`} className="text-teal-deep hover:underline">
                      {next.name}
                    </Link>
                    .
                  </>
                ) : (
                  " Last numbered island."
                )}
              </p>
              {baitLinks.length ? (
                <p className="mt-2 text-sm">
                  Buy{" "}
                  {baitLinks.map((link, baitIndex) => (
                    <span key={link.href}>
                      {baitIndex > 0 ? " · " : null}
                      <Link href={link.href} className="text-teal-deep hover:underline">
                        {link.label}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
              {gate ? (
                <p className="mt-2 text-sm">
                  Gate fight:{" "}
                  <Link href={`/bosses/${gate.slug}`} className="text-teal-deep hover:underline">
                    {gate.name}
                  </Link>
                  {gate.maxHp ? ` · ${gate.maxHp.toLocaleString("en-US")} HP` : ""}
                </p>
              ) : null}
              {hop?.guideHref ? (
                <p className="mt-3 text-sm">
                  <Link href={hop.guideHref} className="text-teal-deep hover:underline">
                    {hop.guideLabel ?? "Guide"}
                  </Link>
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Unlocks, bait, and gate fights</h2>
        <p className="mt-2 max-w-3xl text-muted">
          Same five islands as a scan table. Open a name for the full bait list and fish on that
          water.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line bg-sand/80 text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Island</th>
                <th className="px-4 py-3 font-medium">Opens after</th>
                <th className="px-4 py-3 font-medium">Buy</th>
                <th className="px-4 py-3 font-medium">Gate fight</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ island, unlock, baitLinks, gate }) => (
                <tr key={island.slug} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-3">
                    <Link
                      href={`/islands/${island.slug}`}
                      className="font-medium text-teal-deep underline decoration-teal/40 underline-offset-2 hover:decoration-teal"
                    >
                      {island.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {unlock ? (
                      <Link href={`/quests/${unlock.slug}`} className="text-teal-deep hover:underline">
                        {unlock.name}
                      </Link>
                    ) : (
                      "Start"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {baitLinks.length
                      ? baitLinks.map((link, index) => (
                          <span key={link.href}>
                            {index > 0 ? <span className="text-muted">, </span> : null}
                            <Link href={link.href} className="text-teal-deep hover:underline">
                              {link.label}
                            </Link>
                          </span>
                        ))
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {gate ? (
                      <Link href={`/bosses/${gate.slug}`} className="text-teal-deep hover:underline">
                        {gate.name}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="max-w-3xl">
        <h2 className="text-2xl font-semibold">Do not sell these yet</h2>
        <p className="mt-2 text-muted">
          Killing the boss is not the same as finishing the hop. The NPC still needs the trophy.
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
          <li>
            <Link href="/items/spidercrab-shell" className="text-teal-deep hover:underline">
              Spider Crab Shell
            </Link>{" "}
            — boat on Lighthouse Island
          </li>
          <li>
            <Link href="/items/giantpiranhaskeleton" className="text-teal-deep hover:underline">
              Giant Piranha Skeleton
            </Link>{" "}
            — unlocks Desert Island
          </li>
          <li>
            <Link href="/items/pufferfish-fin" className="text-teal-deep hover:underline">
              Pufferfish Fin
            </Link>{" "}
            — Desert hop onward
          </li>
          <li>
            <Link href="/items/whale-fin" className="text-teal-deep hover:underline">
              Whale Fin
            </Link>{" "}
            — volcano whale quest
          </li>
        </ul>
        <p className="mt-4 text-sm">
          Need the catch tables instead of the route?{" "}
          <Link href="/fish/locations" className="text-teal-deep hover:underline">
            Fish by island
          </Link>
          {" · "}
          <Link href="/bait" className="text-teal-deep hover:underline">
            Bait list
          </Link>
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">If the boat still will not start</h2>
        <dl className="mt-4 space-y-4">
          {ISLAND_FAQS.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-line bg-paper px-5 py-4">
              <dt className="font-semibold">{faq.question}</dt>
              <dd className="mt-2 text-muted">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
