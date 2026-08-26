import Link from "next/link";
import { EntityBrowser } from "@/components/ui/EntityBrowser";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { getFishBySlug } from "@/lib/data/fish";
import { getAllWeapons, getWeaponBySlug, weaponKindLabel } from "@/lib/data/weapons";
import { formatHp, formatMoney, uniqueStrings } from "@/lib/format";
import { collectionPageJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const WEAPONS_TITLE = "What Gun to Buy in the How to Fish Game: Pistol to Assault Rifle";
const WEAPONS_DESCRIPTION =
  "Buy a pistol before boat cosmetics in the How to Fish game. Match gun cost to boss HP: Pistol for Spider Crab, SMG for Pufferfish, Sniper or Assault Rifle for the volcanic whale.";

const WEAPON_USE: Record<string, string> = {
  pistol: "First gun. Spider Crab and Giant Piranha.",
  shotgun: "25 pellets, still an early-boss gun.",
  smg: "1200 RPM. Albatross and Pufferfish.",
  "sniper-rifle": "Late fight. Cheaper than the Assault Rifle.",
  "assault-rifle": "857 RPM, $20,000. Mutated whale range.",
  knife: "Melee ladder 16→120. Slow on high HP.",
  "brass-knuckles": "Melee ladder 5→60. Not a boss gun.",
  "crab-fishing-rod": "Hooks crabs. Does not kill Spider Crab.",
  dynamite: "Explosive. No boss HP match in the listed stats.",
};

const WEAPONS_FAQS = [
  {
    question: "What gun should I buy first in the How to Fish game?",
    answer:
      "The Pistol is $50. That covers Spider Crab (750 HP) and Giant Piranha (2,500 HP). Buy it before boat cosmetics. The Crab-Fishing Rod hooks Spider Crab; it does not finish the fight.",
  },
  {
    question: "Is the Shotgun better than the Pistol?",
    answer:
      "The Shotgun is $150 and fires 25 pellets. It is still an early-boss gun, not a Pufferfish gun. If you only have cash for one firearm, the Pistol is the first buy.",
  },
  {
    question: "When do I need the SMG?",
    answer:
      "Albatross is 7,800 HP and Pufferfish is 18,000 HP. The SMG is $650 and 1,200 RPM. A starter pistol is slow on those fights. Buy the SMG before you dump money into Knife upgrades.",
  },
  {
    question: "Assault Rifle or Sniper Rifle for the volcanic whale?",
    answer:
      "The Mutated Bowhead Whale is 38,000 HP. The Sniper Rifle is $3,800 at 60 RPM. The Assault Rifle is $20,000 at 857 RPM. Both are late guns. The sniper is the cheaper door into that HP range; the rifle is the expensive full-auto option. There is no DPS calculator in the listed stats.",
  },
  {
    question: "Should I upgrade the Knife for bosses?",
    answer:
      "Knife goes 16→120 on a listed upgrade ladder, and Brass Knuckles go 5→60. Those ladders cost tens of thousands at the top. Firearms still win on Pufferfish and the mutated whale. Upgrade melee if you like it, not as a substitute for a gun.",
  },
];

export const metadata = pageMetadata({
  title: WEAPONS_TITLE,
  description: WEAPONS_DESCRIPTION,
  path: "/weapons",
  absoluteTitle: true,
});

function money(weaponSlug: string): string {
  const weapon = getWeaponBySlug(weaponSlug);
  return weapon?.cost == null ? "" : formatMoney(weapon.cost);
}

export default function WeaponsIndexPage() {
  const weapons = getAllWeapons();
  const spider = getFishBySlug("spidercrab");
  const piranha = getFishBySlug("giant-piranha");
  const puffer = getFishBySlug("pufferfish");
  const albatross = getFishBySlug("albatross");
  const whale = getFishBySlug("mutated-bowhead-whale");
  const knife = getWeaponBySlug("knife");
  const knifeTop = knife?.damageUpgrades?.at(-1);
  const rifle = getWeaponBySlug("assault-rifle");
  const firearmCount = weapons.filter((entry) => entry.class === "Weapon").length;

  const buys = [
    {
      href: "/weapons/pistol",
      name: "Pistol",
      cost: money("pistol"),
      note: `First firearm. ${spider?.name ?? "Spider Crab"} is ${formatHp(spider?.maxHp) || "750"} HP. ${piranha?.name ?? "Giant Piranha"} is ${formatHp(piranha?.maxHp) || "2,500"} HP.`,
      bossHref: "/bosses/spidercrab",
      bossLabel: "Spider Crab",
    },
    {
      href: "/weapons/smg",
      name: "SMG",
      cost: money("smg"),
      note: `1,200 RPM. ${albatross?.name ?? "Albatross"} is ${formatHp(albatross?.maxHp) || "7,800"} HP. ${puffer?.name ?? "Pufferfish"} is ${formatHp(puffer?.maxHp) || "18,000"} HP.`,
      bossHref: "/bosses/pufferfish",
      bossLabel: "Pufferfish",
    },
    {
      href: "/weapons/sniper-rifle",
      name: "Sniper Rifle",
      cost: money("sniper-rifle"),
      note: `Cheaper late gun than the Assault Rifle (${money("assault-rifle")}, 857 RPM). ${whale?.name ?? "Mutated Bowhead Whale"} is ${formatHp(whale?.maxHp) || "38,000"} HP.`,
      bossHref: "/bosses/mutated-bowhead-whale",
      bossLabel: "Mutated Bowhead Whale",
    },
  ];

  const rows = weapons.map((entry) => {
    const kind = weaponKindLabel(entry);
    const use = WEAPON_USE[entry.slug] ?? kind;
    return {
      id: entry.id,
      href: `/weapons/${entry.slug}`,
      title: entry.name,
      searchText: [entry.name, entry.nameZh, kind, entry.class, use].filter(Boolean).join(" ").toLowerCase(),
      values: {
        kind,
        cost: entry.cost == null ? "" : formatMoney(entry.cost),
        rpm: entry.rpm == null ? "" : String(entry.rpm),
        use,
      },
    };
  });

  return (
    <div className="space-y-10">
      <JsonLd
        data={collectionPageJsonLd({
          name: WEAPONS_TITLE,
          description: WEAPONS_DESCRIPTION,
          path: "/weapons",
          items: weapons.map((entry) => ({ name: entry.name, path: `/weapons/${entry.slug}` })),
        })}
      />
      <JsonLd data={faqPageJsonLd(WEAPONS_FAQS)} />

      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Weapons", path: "/weapons" },
        ]}
        title="What gun to buy in the How to Fish game"
        description="Match shop cost to boss HP. A pistol lands the lighthouse crab. An SMG is the desert jump. Do not spend the Assault Rifle budget on boat paint."
        actions={
          <p className="text-sm">
            <Link href="/guides/best-weapons-for-bosses" className="text-teal-deep hover:underline">
              Weapons for bosses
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
          Bosses in the How to Fish game are a catch, then a fight. The bait table gets you the
          spawn. HP is why you need a gun. {firearmCount} firearms are in the shop, plus melee,{" "}
          <Link href="/weapons/dynamite" className="text-teal-deep hover:underline">
            Dynamite
          </Link>
          , and the{" "}
          <Link href="/weapons/crab-fishing-rod" className="text-teal-deep hover:underline">
            Crab-Fishing Rod
          </Link>
          .
        </p>
        <p>
          There is no damage-per-second formula in the listed stats. Use cost, RPM, pellet count,
          and the HP on each boss page. Knife and Brass Knuckles have upgrade ladders; they still
          lose to a firearm on Pufferfish and the mutated whale.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Buy this for the fight you are stuck on</h2>
        <p className="mt-2 max-w-3xl text-muted">
          Three shop jumps cover most of the route. Open a gun for RPM and cost, or a boss for HP.
        </p>
        <ul className="mt-4 space-y-3">
          {buys.map((item) => (
            <li key={item.href} className="rounded-2xl border border-line bg-paper px-5 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={item.href} className="font-semibold text-teal-deep hover:underline">
                  {item.name}
                </Link>
                <span className="text-sm text-muted">{item.cost}</span>
              </div>
              <p className="mt-1 text-muted">{item.note}</p>
              <p className="mt-2 text-sm">
                <Link href={item.bossHref} className="text-teal-deep hover:underline">
                  {item.bossLabel}
                </Link>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="max-w-3xl">
        <h2 className="text-2xl font-semibold">The rod is not the gun</h2>
        <p className="mt-2 text-muted">
          <Link href="/weapons/crab-fishing-rod" className="text-teal-deep hover:underline">
            Crab-Fishing Rod
          </Link>{" "}
          is {money("crab-fishing-rod")}. Use it with{" "}
          <Link href="/bait/empty-beer-can" className="text-teal-deep hover:underline">
            Empty Beer Can
          </Link>{" "}
          to hook{" "}
          <Link href="/bosses/spidercrab" className="text-teal-deep hover:underline">
            Spider Crab
          </Link>
          . Then shoot. Ham and the crab rod will not delete 750 HP.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Shop prices</h2>
        <p className="mt-2 max-w-3xl text-muted">
          {weapons.length} items. Filter by firearm, melee, explosive, or crab rod. Click a name for
          the full stat block.
        </p>
        <div className="mt-4">
          <EntityBrowser
            rows={rows}
            columns={[
              { id: "title", label: "Item" },
              { id: "kind", label: "Kind" },
              { id: "cost", label: "Cost", sort: false },
              { id: "rpm", label: "RPM", sort: false },
              { id: "use", label: "Use for", sort: false },
            ]}
            filters={[
              {
                id: "kind",
                label: "Kind",
                allLabel: "Guns, melee, rod…",
                options: uniqueStrings(rows.map((row) => row.values.kind)),
              },
            ]}
            searchPlaceholder="Search a gun or rod..."
            emptyLabel="No weapons match those filters."
          />
        </div>
      </section>

      <section className="max-w-3xl">
        <h2 className="text-2xl font-semibold">Melee ladders</h2>
        <p className="mt-2 text-muted">
          <Link href="/weapons/knife" className="text-teal-deep hover:underline">
            Knife
          </Link>{" "}
          starts at 16 damage and lists steps up to 120.{" "}
          <Link href="/weapons/brass-knuckles" className="text-teal-deep hover:underline">
            Brass Knuckles
          </Link>{" "}
          go 5→60. The top Knife step is listed at{" "}
          {knifeTop?.cost != null ? formatMoney(knifeTop.cost) : "$28,750"} —{" "}
          {rifle?.cost != null ? `more than the Assault Rifle (${formatMoney(rifle.cost)})` : "more than the Assault Rifle"}
          . If you want
          the step list, see{" "}
          <Link href="/guides/how-to-upgrade-weapons" className="text-teal-deep hover:underline">
            Knife and Brass Knuckle upgrade costs
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Before you buy boat paint</h2>
        <dl className="mt-4 space-y-4">
          {WEAPONS_FAQS.map((faq) => (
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
