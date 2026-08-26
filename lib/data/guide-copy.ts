import type { Guide } from "@/types/game";
import { getBaitBySlug } from "@/lib/data/baits";
import { getFishBySlug } from "@/lib/data/fish";
import { getWeaponBySlug } from "@/lib/data/weapons";
import { formatChance, formatHp, formatMoney } from "@/lib/format";

export const GUIDES_TITLE = "How to Fish Game Guides: Boat Key, Leeches, Trophies & Money";
export const GUIDES_DESCRIPTION =
  "How to get the boat, find leeches, unlock the next island, and make money in the How to Fish game. Keep fins and skeletons until the NPC takes them.";

export const GUIDE_CATEGORY_LABELS: Record<string, string> = {
  Progression: "The boat and the next island",
  Fishing: "Leeches, Goldfish, and Sunfish",
  Boss: "Pufferfish, Giant Piranha, and the whale",
  Weapons: "What gun to buy",
  Money: "Making money",
};

export const GUIDES_FAQS = [
  {
    question: "How do I get the boat in the How to Fish game?",
    answer:
      "The wrecked boat on Lighthouse Island is not a shop purchase. Bait the Crab-Fishing Rod with Empty Beer Can, pull Spider Crab, and hand in the trophy. Then talk to the lighthouse keeper and Melvin and check the wreck.",
  },
  {
    question: "Where do I find leeches?",
    answer:
      "On Forest Island, not on lighthouse Ham or French Fry. The Forest bait quest wants three. Hand them in for Leech Bait, which is the Giant Piranha catch.",
  },
  {
    question: "Why won’t Desert Island unlock?",
    answer:
      "Keep the Giant Piranha Skeleton. Killing the boss is not enough if you sold the trophy. Hand the skeleton in on Forest Island, then sail and buy Standard Lure on Desert Island.",
  },
  {
    question: "What bait do I use for Pufferfish?",
    answer:
      "Carrot, bought on Desert Island. Standard Lure will not hook it. Keep Pufferfish Fin after the fight or the next island can stay locked.",
  },
  {
    question: "Should I sell fins and skeletons?",
    answer:
      "Not until the NPC takes them. Selling Spider Crab’s trophy, the Giant Piranha Skeleton, Pufferfish Fin, or Whale Fin can block the next island even if you already won the fight.",
  },
];

export type GuideWalkthrough = {
  need?: string[];
  steps?: string[];
  mistakes?: string[];
  next?: string;
};

function hp(slug: string, fallback: string): string {
  return formatHp(getFishBySlug(slug)?.maxHp) || fallback;
}

function sell(slug: string): string {
  const value = getFishBySlug(slug)?.sellPrice;
  return value == null ? "" : formatMoney(value);
}

function gun(slug: string, fallback: string): string {
  const weapon = getWeaponBySlug(slug);
  if (!weapon) return fallback;
  const price = weapon.cost == null ? "" : ` (${formatMoney(weapon.cost)})`;
  return `${weapon.name}${price}`;
}

function bait(slug: string, fallback: string): string {
  const entry = getBaitBySlug(slug);
  if (!entry) return fallback;
  if (entry.cost == null) return entry.name;
  if (entry.cost === 0) return `${entry.name} (free)`;
  return `${entry.name} (${formatMoney(entry.cost)})`;
}

function listedChance(fishSlug: string, baitInternal: string): string {
  const row = getFishBySlug(fishSlug)?.caughtWith.find((entry) => entry.bait === baitInternal);
  return row?.chance != null ? formatChance(row.chance) : "";
}

function meleeRange(slug: string): string {
  const upgrades = getWeaponBySlug(slug)?.damageUpgrades;
  if (!upgrades?.length) return "";
  const last = upgrades[upgrades.length - 1];
  return `${upgrades[0].damage}→${last.damage} (last step ${formatMoney(last.cost)})`;
}

export function getGuideWalkthrough(slug: string): GuideWalkthrough | undefined {
  const spiderHp = hp("spidercrab", "750");
  const piranhaHp = hp("giant-piranha", "2,500");
  const pufferHp = hp("pufferfish", "18,000");
  const whaleHp = hp("mutated-bowhead-whale", "38,000");
  const bowheadHp = hp("bowhead-whale", "20,000");
  const albatrossHp = hp("albatross", "7,800");
  const sunHp = hp("sunfish", "1,500");
  const sunBoss = listedChance("sunfish", "Beginner Boss Lure");
  const sunRare = listedChance("sunfish", "Beginner Lure");
  const goldChance = listedChance("goldfish", "Beginner Lure");

  const bySlug: Record<string, GuideWalkthrough> = {
    "how-to-get-the-boat-key": {
      need: [
        `${gun("crab-fishing-rod", "Crab-Fishing Rod ($3)")} — this hooks the crab, it does not kill it`,
        bait("empty-beer-can", "Empty Beer Can ($8)"),
        `${gun("pistol", "Pistol ($50)")} for the fight (${spiderHp} HP)`,
      ],
      steps: [
        "Talk to the lighthouse keeper and take the bait quest.",
        `Bait the Crab-Fishing Rod with Empty Beer Can. That table is 100% Spider Crab.`,
        `Hook it, then shoot it (${spiderHp} HP).`,
        "Hand in the trophy. Talk to the keeper and Melvin again.",
        "Check the wreck and the board by the cabin. The boat is not in the shop.",
      ],
      mistakes: [
        "Ham or French Fry will not start this fight.",
        "Do not save cash for a second boat. Buy the pistol before boat paint.",
        "Do not sell the trophy before the hand-in.",
      ],
      next: `Sail to Forest Island. Buy ${bait("beginner-lure", "Beginner Lure ($3)")} there — Ham stays on the lighthouse. Leeches are a Forest catch for the next quest.`,
    },
    "how-to-unlock-island-3": {
      need: ["Giant Piranha Skeleton in your inventory"],
      steps: [
        "Hand the skeleton to the Forest Island unlock NPC.",
        "Sail to Desert Island.",
        `Buy ${bait("standard-lure", "Standard Lure ($15)")} on arrival.`,
      ],
      mistakes: [
        "Killing Giant Piranha is not enough if you already sold the trophy.",
        "Selling the fish for cash is fine. The skeleton is the keep.",
      ],
    },
    "how-to-get-island-3-bait": {
      need: [
        "Be on Desert Island. Lighthouse bait does not follow you.",
        `${bait("standard-lure", "Standard Lure ($15)")} — regular Desert table`,
        `${bait("carrot", "Carrot ($100)")} — 100% Pufferfish`,
        `${bait("coconut", "Coconut ($350)")} — 100% Bing Bong`,
        `${bait("standard-boss-lure", "Standard Boss Lure ($280)")} — 100% Blue Shark`,
      ],
      steps: ["Buy the bait you need at the Desert Island shop."],
      mistakes: [
        "Standard Lure will not pull Pufferfish.",
        "Coconut is not the island boss bait.",
      ],
    },
    "how-to-find-leeches": {
      need: ["Forest Island unlocked", "Three leeches for the bait quest"],
      steps: [
        "Catch leeches on Forest Island. They are not on lighthouse Ham or French Fry, and they are not in the in-game journal.",
        "Hand in three. You receive Leech Bait.",
        "Leech Bait is the 100% Giant Piranha table.",
      ],
      mistakes: ["Do not sell leeches before the hand-in."],
    },
    "how-to-find-sunfish": {
      need: [
        "Forest Island",
        `${bait("beginner-boss-lure", "Beginner Boss Lure ($40)")} to farm it`,
        `${bait("beginner-lure", "Beginner Lure ($3)")} if you only need the rare hit`,
      ],
      steps: [
        `Beginner Boss Lure is ${sunBoss || "50%"} Sunfish.`,
        `Beginner Lure is ${sunRare || "1.8%"} Sunfish.`,
        `It is a mini-boss (${sunHp} HP). It does not unlock the next island.`,
      ],
      mistakes: ["Ham will not catch it.", "Do not treat it as the Giant Piranha gate."],
    },
    "where-to-find-goldfish": {
      need: ["Forest Island", bait("beginner-lure", "Beginner Lure ($3)")],
      steps: [
        `Cast Beginner Lure. Listed chance is ${goldChance || "7%"}.`,
        "It does not spawn at the lighthouse.",
      ],
      mistakes: ["Ham and French Fry do not list Goldfish."],
    },
    "how-to-beat-pufferfish": {
      need: [
        "Desert Island unlocked",
        bait("carrot", "Carrot ($100)"),
        `A firearm in ${pufferHp} HP range — ${gun("smg", "SMG ($650)")} or better`,
      ],
      steps: [
        "Buy Carrot on Desert Island. That table is 100% Pufferfish.",
        "Hook it, then kill it. Keep Pufferfish Fin.",
      ],
      mistakes: [
        "Standard Lure will not hook Pufferfish.",
        `${bait("coconut", "Coconut ($350)")} is 100% Bing Bong, a different catch.`,
        "Do not sell the fin before the next island quest.",
      ],
    },
    "how-to-beat-giant-piranha": {
      need: ["Three Forest Island leeches", "Leech Bait after the hand-in", gun("pistol", "Pistol ($50)")],
      steps: [
        "Hand in three leeches to receive Leech Bait.",
        `Bait it. That table is 100% Giant Piranha (${piranhaHp} HP).`,
        "Kill it. Keep the Giant Piranha Skeleton.",
      ],
      mistakes: [
        "Ham will not catch Giant Piranha.",
        "Selling the fish for cash is fine. Selling the skeleton locks Desert Island.",
      ],
    },
    "how-to-beat-volcanic-whale": {
      need: [
        "Volcano Island",
        `${gun("sniper-rifle", "Sniper Rifle ($3,800)")} or ${gun("assault-rifle", "Assault Rifle ($20,000)")}`,
      ],
      steps: [
        `The fight players call the volcanic whale is Mutated Bowhead Whale (${whaleHp} HP). It has no lure table — it is a combat encounter.`,
        `${bait("fish-bucket", "Fish Bucket")} is 100% Bowhead Whale, the mini-boss (${bowheadHp} HP). That is a different catch.`,
        "Keep Whale Fin if the quest asks for it.",
      ],
      mistakes: ["Do not spend Fish Bucket expecting the mutated whale."],
    },
    "best-weapons-for-bosses": {
      need: [`Start with ${gun("pistol", "Pistol ($50)")} before boat cosmetics`],
      steps: [
        `Spider Crab (${spiderHp} HP) and Giant Piranha (${piranhaHp} HP): ${gun("pistol", "Pistol")} or ${gun("shotgun", "Shotgun ($150)")}.`,
        `Albatross (${albatrossHp} HP) and Pufferfish (${pufferHp} HP): ${gun("smg", "SMG ($650)")} or better.`,
        `Mutated Bowhead Whale (${whaleHp} HP): ${gun("sniper-rifle", "Sniper Rifle ($3,800)")} is the cheaper late gun; ${gun("assault-rifle", "Assault Rifle ($20,000)")} is the expensive full-auto option.`,
      ],
      mistakes: [
        "Dynamite has no listed boss HP match.",
        "Knife and Brass Knuckle ladders lose to firearms on high HP.",
      ],
    },
    "how-to-upgrade-weapons": {
      need: [
        `Knife ladder ${meleeRange("knife") || "16→120"}`,
        `Brass Knuckles ladder ${meleeRange("brass-knuckles") || "5→60"}`,
      ],
      steps: [
        "Open those weapon pages for each listed step cost.",
        "Firearms list RPM, pellets, and spread. They have no damage ladder in the shop stats.",
      ],
      mistakes: [
        "There is no DPS formula in the listed stats.",
        `A top melee step can cost more than ${gun("assault-rifle", "the Assault Rifle")}. Firearms still win on Pufferfish and the mutated whale.`,
      ],
    },
    "how-to-make-money-fast": {
      need: [gun("pistol", "Pistol ($50)")],
      steps: [
        `Ham and French Fry are free and pay little.`,
        `${bait("beginner-lure", "Beginner Lure ($3)")} on Forest Island pays more. ${bait("standard-lure", "Standard Lure ($15)")} on Desert Island pays more again.`,
        `Boss baits return four-figure sells: Giant Piranha ${sell("giant-piranha") || "$11,000"}, Pufferfish ${sell("pufferfish") || "$12,000"}.`,
      ],
      mistakes: [
        "Do not sell fins, shells, or skeletons until the NPC takes them.",
        "Do not buy boat paint before the pistol.",
      ],
    },
    "how-fish-multipliers-work": {
      steps: [
        "The fish page sell price is worth at a normal size (weight 1).",
        "The size roll scales that worth. Huge outliers are clamped.",
        "About 1% of catches drip (shiny). Cooking also changes the payout.",
      ],
      mistakes: ["The shop total will not always match the listed sell price."],
    },
  };

  return bySlug[slug];
}

export function getGuideSummary(guide: Guide): string {
  const fromPage: Record<string, string> = {
    "how-to-get-the-boat-key":
      "How to get the boat in the How to Fish game: Empty Beer Can on the Crab-Fishing Rod, then Spider Crab. The shop does not sell a second boat.",
    "how-to-unlock-island-3":
      "Desert Island stays locked if you sell the Giant Piranha Skeleton. Hand it in on Forest Island, then sail.",
    "how-to-get-island-3-bait":
      "How to get Island 3 bait in the How to Fish game: Standard Lure, Carrot for Pufferfish, Coconut for Bing Bong. Buy them on Desert Island.",
    "how-to-find-leeches":
      "How to find leeches in the How to Fish game: Forest Island only. Hand in three for Leech Bait. Do not sell them first.",
    "how-to-find-sunfish":
      "How to catch Sunfish in the How to Fish game: Forest Island. Beginner Boss Lure is the farm table; Beginner Lure is a rare hit.",
    "where-to-find-goldfish":
      "Where to find Goldfish in the How to Fish game: Forest Island on Beginner Lure. It is not on lighthouse Ham or French Fry.",
    "how-to-beat-pufferfish":
      "How to get Pufferfish Fin in the How to Fish game: Carrot on Desert Island is 100% Pufferfish. Keep the fin. Standard Lure will not hook it.",
    "how-to-beat-giant-piranha":
      "How to get Leech Bait in the How to Fish game: catch three Forest Island leeches, hand them in, then hook Giant Piranha. Keep the skeleton.",
    "how-to-beat-volcanic-whale":
      "How to beat the volcanic whale in the How to Fish game: the Mutated Bowhead Whale is a Volcano Island fight, not a lure catch. Keep Whale Fin.",
    "best-weapons-for-bosses":
      "Match gun cost to boss HP in the How to Fish game. A pistol covers early bosses. Pufferfish and the mutated whale need a bought firearm.",
    "how-to-upgrade-weapons":
      "Knife and Brass Knuckles have listed damage ladders in the How to Fish game. Firearms still win on high-HP bosses. There is no DPS formula.",
    "how-to-make-money-fast":
      "How to make money in the How to Fish game: later islands and boss baits pay more than Ham. Do not sell quest trophies. Buy a pistol first.",
    "how-fish-multipliers-work":
      "How fish multipliers work in the How to Fish game: listed sell price is worth at weight 1. Size, drip, and cook change the cash you actually get.",
  };
  return fromPage[guide.slug] ?? `${guide.title} in the How to Fish game.`;
}

export function getGuideFaqs(guide: Guide): Array<{ question: string; answer: string }> {
  const spiderHp = hp("spidercrab", "750");
  const piranhaHp = hp("giant-piranha", "2,500");
  const pufferHp = hp("pufferfish", "18,000");
  const whaleHp = hp("mutated-bowhead-whale", "38,000");
  const pistol = gun("pistol", "Pistol ($50)");

  const bySlug: Record<string, Array<{ question: string; answer: string }>> = {
    "how-to-get-the-boat-key": [
      {
        question: "Can I buy a boat in the shop?",
        answer: "No. The wrecked boat opens after Spider Crab. Save pistol money, not a second boat.",
      },
      {
        question: "What bait pulls Spider Crab?",
        answer: `Empty Beer Can on the Crab-Fishing Rod. Ham and French Fry will not start that fight. Spider Crab is ${spiderHp} HP.`,
      },
    ],
    "how-to-unlock-island-3": [
      {
        question: "Can I sell the Giant Piranha after I kill it?",
        answer: `Selling the catch is fine. Keep the skeleton. The fight is ${piranhaHp} HP.`,
      },
    ],
    "how-to-get-island-3-bait": [
      {
        question: "Does Standard Lure catch Pufferfish?",
        answer: "No. Carrot is the 100% Pufferfish table.",
      },
    ],
    "how-to-find-leeches": [
      {
        question: "Are leeches on the lighthouse?",
        answer: "No. They are a Forest Island catch. Ham and French Fry do not list them.",
      },
    ],
    "how-to-find-sunfish": [
      {
        question: "Does Sunfish unlock the next island?",
        answer: `No. It is a Forest Island mini-boss at ${hp("sunfish", "1,500")} HP. Giant Piranha is the gate.`,
      },
    ],
    "where-to-find-goldfish": [
      {
        question: "Is Goldfish on the lighthouse?",
        answer: "No. Unlock Forest Island and cast Beginner Lure.",
      },
    ],
    "how-to-beat-pufferfish": [
      {
        question: "What gun do I need for Pufferfish?",
        answer: `${pufferHp} HP. A starter pistol is slow. Bring an SMG or better. Keep the fin.`,
      },
    ],
    "how-to-beat-giant-piranha": [
      {
        question: "What do I keep after Giant Piranha?",
        answer: `The skeleton. Desert Island stays locked without it. The fight is ${piranhaHp} HP.`,
      },
    ],
    "how-to-beat-volcanic-whale": [
      {
        question: "Is Fish Bucket the mutated whale?",
        answer: `No. Fish Bucket is Bowhead Whale, the mini-boss. The mutated whale is ${whaleHp} HP with no lure.`,
      },
    ],
    "best-weapons-for-bosses": [
      {
        question: "Is Dynamite a boss gun?",
        answer: `No. Listed stats do not map it to a boss HP. Buy ${pistol} first if you are stuck on Spider Crab.`,
      },
    ],
    "how-to-upgrade-weapons": [
      {
        question: "Do firearms have a damage ladder?",
        answer: "No. Only Knife and Brass Knuckles list a damage step with a cost.",
      },
    ],
    "how-to-make-money-fast": [
      {
        question: "Should I buy boat paint first?",
        answer: `No. ${pistol} is the first buy so you can finish Spider Crab and later high-pay bosses.`,
      },
    ],
    "how-fish-multipliers-work": [
      {
        question: "Why is my sell price different from the fish page?",
        answer: "The listed price is worth at weight 1. Size, drip, and cook change what the shop pays.",
      },
    ],
  };

  return bySlug[guide.slug] ?? [];
}

export function guideFooterLinks(slug: string): Array<{ href: string; label: string }> {
  if (slug === "how-to-get-the-boat-key") {
    return [
      { href: "/islands/lighthouse", label: "Lighthouse Island" },
      { href: "/bosses/spidercrab", label: "Spider Crab" },
      { href: "/islands/forest-island", label: "Forest Island" },
    ];
  }
  if (slug.startsWith("how-to-beat") || slug === "best-weapons-for-bosses") {
    return [
      { href: "/bosses", label: "Bosses" },
      { href: "/weapons", label: "What gun to buy" },
    ];
  }
  if (slug.includes("island") || slug.includes("leech")) {
    return [
      { href: "/islands", label: "Unlock islands" },
      { href: "/bait", label: "Bait list" },
    ];
  }
  if (slug.includes("weapon") || slug.includes("upgrade")) {
    return [{ href: "/weapons", label: "What gun to buy" }];
  }
  if (slug.includes("money") || slug.includes("multiplier")) {
    return [{ href: "/fish", label: "Fish list" }];
  }
  return [
    { href: "/fish", label: "Fish list" },
    { href: "/bosses", label: "Bosses" },
  ];
}
