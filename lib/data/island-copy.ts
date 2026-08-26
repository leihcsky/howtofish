import type { Island } from "@/types/game";
import { getFishBySlug, isBoss } from "@/lib/data/fish";
import {
  baitsFoundOn,
  bossesFoundOn,
  fishFoundOn,
  unlockQuestFor,
} from "@/lib/data/related";
import { formatHp, formatMoney, joinList } from "@/lib/format";

export type IslandHop = {
  baitSlugs: string[];
  gateSlug?: string;
  note: string;
  arrive: string;
  leave: string;
  keepItemSlugs?: string[];
  guideHref?: string;
  guideLabel?: string;
};

export const ISLAND_HOPS: Record<string, IslandHop> = {
  lighthouse: {
    baitSlugs: ["ham", "french-fry", "empty-beer-can"],
    gateSlug: "spidercrab",
    note: "You start here. Ham and French Fry are free. The boat is locked behind Spider Crab, not behind shop cash.",
    arrive: "Lighthouse Island is the start of the How to Fish game. There is no earlier hop.",
    leave: "Empty Beer Can on the Crab-Fishing Rod pulls Spider Crab. Hand in the trophy, then the wrecked boat opens Forest Island. Do not save money for a second boat in the shop.",
    keepItemSlugs: ["spidercrab-shell"],
    guideHref: "/guides/how-to-get-the-boat-key",
    guideLabel: "Get the boat key",
  },
  "forest-island": {
    baitSlugs: ["beginner-lure", "leech-bait"],
    gateSlug: "giant-piranha",
    note: "Buy Beginner Lure on arrival. Leeches are a Forest catch, not a lighthouse table. Hand them in for Leech Bait, then keep the Giant Piranha skeleton.",
    arrive: "Sail from Lighthouse Island after the boat works. Ham and French Fry do not cover this water.",
    leave: "Leech Bait is 100% Giant Piranha. Keep the skeleton or Desert Island stays locked.",
    keepItemSlugs: ["giantpiranhaskeleton"],
    guideHref: "/guides/how-to-get-the-boat-key",
    guideLabel: "Get the boat, then sail",
  },
  "desert-island": {
    baitSlugs: ["standard-lure", "carrot"],
    gateSlug: "pufferfish",
    note: "Standard Lure is the regular table. Carrot is 100% Pufferfish — Standard Lure will not pull it. Coconut is a different Bing Bong table on the same island.",
    arrive: "Hand in the Giant Piranha skeleton on Forest Island, then sail here. Buy bait locally; lighthouse tables do not follow you.",
    leave: "Carrot hooks Pufferfish. Keep the fin for the hop to Rocks Island.",
    keepItemSlugs: ["pufferfish-fin"],
    guideHref: "/guides/how-to-unlock-island-3",
    guideLabel: "Do not sell the skeleton",
  },
  "rocks-island": {
    baitSlugs: ["professional-lure"],
    gateSlug: "albatross",
    note: "Professional Lure is the shop table. Albatross is a combat fight with no bait. The volcano hop is the Island 4 Seagull unlock quest in the game data.",
    arrive: "Finish Desert Island’s unlock quest, then buy Professional Lure here.",
    leave: "Albatross has no lure table. Volcano Island opens from the Island 4 Seagull quest. Keep Albatross Head until you know the NPC does not need it.",
    keepItemSlugs: ["albatross-head"],
  },
  "volcano-island": {
    baitSlugs: ["scientific-lure", "fish-bucket"],
    gateSlug: "mutated-bowhead-whale",
    note: "Scientific Lure is the regular table. Fish Bucket is 100% Bowhead Whale, the mini-boss. The Mutated Bowhead Whale is the final combat fight and has no lure.",
    arrive: "Finish the Rocks Island seagull unlock quest. Shop bait here is Scientific Lure and Fish Bucket.",
    leave: "This is the last numbered island. Do not confuse Fish Bucket’s Bowhead Whale with the mutated whale combat fight. Keep Whale Fin if the quest asks for it.",
    keepItemSlugs: ["whale-fin"],
    guideHref: "/guides/how-to-beat-volcanic-whale",
    guideLabel: "Beat the volcanic whale",
  },
};

export function getIslandHop(slug: string): IslandHop | undefined {
  return ISLAND_HOPS[slug];
}

export function islandPageTitle(island: Island): string {
  if (island.slug === "lighthouse") return "How to Get the Boat on Lighthouse Island";
  if (island.slug === "volcano-island") return "How to Finish Volcano Island";
  return `How to Unlock ${island.name}`;
}

export function getIslandSummary(island: Island): string {
  const hop = getIslandHop(island.slug);
  const gate = hop?.gateSlug ? getFishBySlug(hop.gateSlug) : undefined;
  const gateLine = gate?.maxHp
    ? ` ${gate.name} is the gate fight at ${formatHp(gate.maxHp)} HP.`
    : "";
  if (hop) {
    return `${islandPageTitle(island)} in the How to Fish game. ${hop.note}${gateLine}`;
  }
  return `${islandPageTitle(island)} in the How to Fish game, including bait, bosses, and the next hop.`;
}

export function getIslandUnlockCopy(island: Island): string {
  const hop = getIslandHop(island.slug);
  const unlock = unlockQuestFor(island);
  const parts: string[] = [];
  if (island.island === 1) {
    parts.push(hop?.arrive ?? `${island.name} is the starting island.`);
  } else if (unlock) {
    parts.push(`${island.name} opens after ${unlock.name}.`);
    if (hop?.arrive) parts.push(hop.arrive);
  } else {
    parts.push(hop?.arrive ?? `No unlock quest is listed for ${island.name}.`);
  }
  if (hop?.leave) parts.push(hop.leave);
  return parts.join("\n\n");
}

export function getIslandShopCopy(island: Island): string {
  const hop = getIslandHop(island.slug);
  const baits = baitsFoundOn(island.slug);
  if (!baits.length) return `No shop bait is listed for ${island.name}.`;
  const names = baits.map((entry) =>
    entry.cost === 0 ? `${entry.name} (free)` : `${entry.name} (${formatMoney(entry.cost ?? 0)})`,
  );
  const extra = hop?.note ?? "";
  return `Shop bait on ${island.name}: ${joinList(names)}. ${extra}`;
}

export function getIslandFightCopy(island: Island): string {
  const bosses = bossesFoundOn(island.slug);
  const islandBosses = bosses.filter((entry) => entry.bossType === "boss");
  const minis = bosses.filter((entry) => entry.bossType === "mini");
  const parts: string[] = [];
  if (islandBosses.length) {
    parts.push(
      `Island boss${islandBosses.length > 1 ? "es" : ""}: ${joinList(
        islandBosses.map((entry) =>
          entry.maxHp ? `${entry.name} (${formatHp(entry.maxHp)} HP)` : entry.name,
        ),
      )}.`,
    );
  }
  if (minis.length) {
    parts.push(
      `Mini-boss${minis.length > 1 ? "es" : ""}: ${joinList(
        minis.map((entry) =>
          entry.maxHp ? `${entry.name} (${formatHp(entry.maxHp)} HP)` : entry.name,
        ),
      )}.`,
    );
  }
  if (!parts.length) return `No bosses are listed on ${island.name}.`;
  const hop = getIslandHop(island.slug);
  if (hop?.gateSlug) {
    const gate = bosses.find((entry) => entry.slug === hop.gateSlug);
    if (gate && !gate.caughtWith.length) {
      parts.push(`${gate.name} is a combat encounter — there is no bait table.`);
    }
  }
  return parts.join(" ");
}

export function getIslandFaqs(island: Island): Array<{ question: string; answer: string }> {
  const unlock = unlockQuestFor(island);
  const fishCount = fishFoundOn(island.slug).filter((entry) => !isBoss(entry)).length;
  const faqs = [
    {
      question:
        island.slug === "lighthouse"
          ? "How do I start on Lighthouse Island in the How to Fish game?"
          : island.slug === "volcano-island"
            ? "How do I finish Volcano Island in the How to Fish game?"
            : `How do I unlock ${island.name} in the How to Fish game?`,
      answer: getIslandUnlockCopy(island).replace(/\n\n/g, " "),
    },
    {
      question: `What bait do I buy on ${island.name}?`,
      answer: getIslandShopCopy(island),
    },
    {
      question: `What bosses are on ${island.name}?`,
      answer: getIslandFightCopy(island),
    },
  ];

  if (island.slug === "lighthouse") {
    faqs.push({
      question: "Can I buy the boat on Lighthouse Island?",
      answer:
        "No. The wrecked boat opens after Spider Crab, not after a shop purchase. Ham and French Fry will not hook that fight — use Empty Beer Can.",
    });
  } else if (island.slug === "forest-island") {
    faqs.push({
      question: "Where do I find leeches?",
      answer:
        "On Forest Island, not on lighthouse Ham or French Fry. Hand in three leeches for Leech Bait, then fight Giant Piranha. Do not sell the leeches first.",
    });
  } else if (island.slug === "desert-island") {
    faqs.push({
      question: "Does Standard Lure catch Pufferfish?",
      answer:
        "No. Carrot is the 100% Pufferfish table. Coconut is 100% Bing Bong. Standard Lure is the regular desert fish table.",
    });
  } else if (island.slug === "rocks-island") {
    faqs.push({
      question: "How do I catch Albatross?",
      answer:
        "You don’t lure it. Albatross is a combat encounter on Rocks Island. Professional Lure is for the regular table and Tuna.",
    });
  } else if (island.slug === "volcano-island") {
    faqs.push({
      question: "Is Bowhead Whale the same as the Mutated Bowhead Whale?",
      answer:
        "No. Fish Bucket is 100% Bowhead Whale, a 20,000 HP mini-boss. The Mutated Bowhead Whale is the 38,000 HP final combat fight with no bait.",
    });
  }

  if (unlock && island.island !== 1) {
    faqs.push({
      question: `Which quest unlocks ${island.name}?`,
      answer: `${unlock.name} is the quest that lists this island as the next hop.`,
    });
  }

  faqs.push({
    question: `How many fish are on ${island.name}?`,
    answer: `${fishCount} regular catches are listed on ${island.name} bait tables, not counting bosses. Open a bait for chances, or use Fish by island to scan the same water.`,
  });

  return faqs;
}
