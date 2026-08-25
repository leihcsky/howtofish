import Link from "next/link";
import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { bossKindLabel } from "@/lib/data/boss";
import { getBosses } from "@/lib/data/fish";
import { getAllIslands } from "@/lib/data/islands";
import { baitLinks } from "@/lib/data/related";
import { formatHp, uniqueStrings } from "@/lib/format";
import { collectionPageJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import type { Fish } from "@/types/game";

const BOSS_TITLE = "How to Beat Bosses in the How to Fish Game: HP, Bait & Islands";
const BOSS_DESCRIPTION =
  "Beat Spider Crab, Giant Piranha, Pufferfish, and the volcanic whale in the How to Fish game. See HP, the bait that hooks each fight, and which trophies to keep.";

const BOSS_FAQS = [
  {
    question: "Do you catch bosses or fight them in the How to Fish game?",
    answer:
      "Most island bosses are hooked with a specific bait, then fought. HP in the table is the fight, not the fishing minigame. Spider Crab, Giant Piranha, and Pufferfish work that way. Albatross and the Mutated Bowhead Whale have no bait table — they are combat encounters.",
  },
  {
    question: "Which bait do I need for Spider Crab, Giant Piranha, and Pufferfish?",
    answer:
      "Empty Beer Can for Spider Crab on Lighthouse Island. Leech Bait for Giant Piranha on Forest Island, after you hand in leeches. Carrot for Pufferfish on Desert Island. Standard Lure will not pull Pufferfish.",
  },
  {
    question: "Should I sell a boss after I kill it?",
    answer:
      "Selling the catch is fine. Keep the trophy the NPC wants — Spider Crab’s body for the boat, Giant Piranha Skeleton for Desert Island, Pufferfish Fin for the next island, Whale Fin at the volcano. Selling the trophy can block the unlock.",
  },
  {
    question: "What is a mini-boss in How to Fish?",
    answer:
      "Mini-bosses are high-HP catches that do not gate the boat the way island bosses do. A boss lure makes them much more likely. Sunfish is about half the Beginner Boss Lure table, and a rare hit on ordinary Beginner Lure.",
  },
  {
    question: "What gun do I need for bosses?",
    answer:
      "Spider Crab (750 HP) and Giant Piranha (2,500 HP) are fine on a cheap pistol or shotgun. Pufferfish (18,000 HP) and the Mutated Bowhead Whale (38,000 HP) need a bought firearm. Match the gun to the HP on each boss page.",
  },
];

export const metadata = pageMetadata({
  title: BOSS_TITLE,
  description: BOSS_DESCRIPTION,
  path: "/bosses",
  absoluteTitle: true,
});

export default function BossesIndexPage() {
  const bosses = getBosses();
  const islands = getAllIslands();
  const bySlug = new Map(bosses.map((entry) => [entry.slug, entry]));
  const miniCount = bosses.filter((entry) => entry.bossType === "mini").length;
  const islandBossCount = bosses.filter((entry) => entry.bossType === "boss").length;

  const rows = bosses.map((entry) => {
    const locationLinks = entry.locations.flatMap((slug) => {
      const island = islands.find((item) => item.slug === slug);
      return island ? [{ href: `/islands/${island.slug}`, label: island.name }] : [];
    });
    const locationNames = locationLinks.map((link) => link.label).join(", ");
    const bait = baitLinks(entry.baitSlugs);
    const kind = bossKindLabel(entry.bossType);
    return {
      id: entry.id,
      href: `/bosses/${entry.slug}`,
      title: entry.name,
      searchText: [
        entry.name,
        entry.nameZh,
        kind,
        entry.bossType,
        locationNames,
        ...entry.baitNames,
        entry.caughtWith.length ? "" : "combat",
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      values: {
        type: kind,
        hp: formatHp(entry.maxHp),
        bait: bait.map((link) => link.label).join(", ") || "Combat encounter",
        location: locationNames,
      },
      valueLinks: {
        bait,
        location: locationLinks,
      },
    };
  });

  const stuck: Array<{ boss?: Fish; href: string; label: string; note: string }> = [
    {
      boss: bySlug.get("spidercrab"),
      href: "/bosses/spidercrab",
      label: "Spider Crab",
      note: "Empty Beer Can on Lighthouse Island. 750 HP. This is the boat-key fight — bring the body back, do not sell the trophy first.",
    },
    {
      boss: bySlug.get("giant-piranha"),
      href: "/bosses/giant-piranha",
      label: "Giant Piranha",
      note: "Leech Bait on Forest Island after the leech quest. Keep the skeleton or Desert Island stays locked.",
    },
    {
      boss: bySlug.get("pufferfish"),
      href: "/bosses/pufferfish",
      label: "Pufferfish",
      note: "Carrot on Desert Island, not Standard Lure. 18,000 HP. Keep the fin.",
    },
    {
      boss: bySlug.get("albatross"),
      href: "/bosses/albatross",
      label: "Albatross",
      note: "Rocks Island combat. There is no bait table — you fight it, you do not lure it.",
    },
    {
      boss: bySlug.get("mutated-bowhead-whale"),
      href: "/bosses/mutated-bowhead-whale",
      label: "Mutated Bowhead Whale",
      note: "Volcano Island final fight, 38,000 HP. Fish Bucket is a different catch (Bowhead Whale). This one is not a lure puzzle.",
    },
  ];

  return (
    <div className="space-y-10">
      <JsonLd
        data={collectionPageJsonLd({
          name: BOSS_TITLE,
          description: BOSS_DESCRIPTION,
          path: "/bosses",
          items: bosses.map((entry) => ({ name: entry.name, path: `/bosses/${entry.slug}` })),
        })}
      />
      <JsonLd data={faqPageJsonLd(BOSS_FAQS)} />

      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Bosses", path: "/bosses" },
        ]}
        title="How to beat bosses in the How to Fish game"
        description="Bait that actually hooks the fight, HP so you know which gun to buy, and which trophies to keep."
        actions={
          <p className="text-sm">
            <Link href="/guides/best-weapons-for-bosses" className="text-teal-deep hover:underline">
              Weapons for bosses
            </Link>
            {" · "}
            <Link href="/weapons" className="text-teal-deep hover:underline">
              Weapons
            </Link>
          </p>
        }
      />

      <section className="max-w-3xl space-y-3 text-muted">
        <p>
          A boss in the How to Fish game is usually two steps: the right bait, then a fight. Once
          you have Empty Beer Can, Leech Bait, or Carrot, the catch table is typically 100%. The
          stall is HP — Spider Crab is {formatHp(bySlug.get("spidercrab")?.maxHp) || "750"},
          Pufferfish is {formatHp(bySlug.get("pufferfish")?.maxHp) || "18,000"}, and the mutated
          whale is {formatHp(bySlug.get("mutated-bowhead-whale")?.maxHp) || "38,000"}.
        </p>
        <p>
          This page lists {bosses.length} fights: {islandBossCount} island bosses and {miniCount}{" "}
          mini-bosses. Mini-bosses can still show up on a normal lure (Sunfish on Beginner Lure is
          the early example). Island bosses need their own bait, except Albatross and the Mutated
          Bowhead Whale, which are combat-only.
        </p>
      </section>

      <section className="max-w-3xl">
        <h2 className="text-2xl font-semibold">If you are stuck on an island</h2>
        <p className="mt-2 text-muted">
          These are the fights that gate the boat and the later islands. Open one for bait, HP, and
          the related guide.
        </p>
        <ul className="mt-4 space-y-3">
          {stuck.map((item) => (
            <li key={item.href} className="rounded-2xl border border-line bg-paper px-5 py-4">
              <Link href={item.href} className="font-semibold text-teal-deep hover:underline">
                {item.label}
              </Link>
              {item.boss?.maxHp ? (
                <span className="ml-2 text-sm text-muted">{formatHp(item.boss.maxHp)} HP</span>
              ) : null}
              <p className="mt-1 text-muted">{item.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">HP and bait for every boss</h2>
        <p className="mt-2 max-w-3xl text-muted">
          Filter by mini-boss vs island boss, or by island. Bait names and islands are links. Combat
          encounters show no lure.
        </p>
        <div className="mt-4">
          <EntityBrowser
            rows={rows}
            columns={[
              { id: "title", label: "Boss" },
              { id: "type", label: "Type" },
              { id: "hp", label: "HP", sort: false },
              { id: "bait", label: "Bait" },
              { id: "location", label: "Island" },
            ]}
            filters={[
              {
                id: "type",
                label: "Type",
                allLabel: "Mini-boss or island boss",
                options: uniqueStrings(rows.map((row) => row.values.type)),
              },
              {
                id: "location",
                label: "Island",
                allLabel: "All islands",
                options: uniqueStrings(rows.map((row) => row.values.location)),
              },
            ]}
            searchPlaceholder="Search a boss, bait, or island..."
            emptyLabel="No bosses match those filters."
          />
        </div>
      </section>

      <section className="max-w-3xl">
        <h2 className="text-2xl font-semibold">Guns vs HP</h2>
        <p className="mt-2 text-muted">
          A pistol covers the lighthouse crab. Do not walk into Pufferfish or the volcanic whale
          with melee. Buy the gun before boat cosmetics — the{" "}
          <Link href="/guides/best-weapons-for-bosses" className="text-teal-deep hover:underline">
            weapons-for-bosses guide
          </Link>{" "}
          maps cost to HP, and the{" "}
          <Link href="/weapons" className="text-teal-deep hover:underline">
            weapons list
          </Link>{" "}
          has the numbers.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Before you sell the trophy</h2>
        <dl className="mt-4 space-y-4">
          {BOSS_FAQS.map((faq) => (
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
