import type { Fish } from "@/types/game";
import { islandNameForSlug } from "@/lib/data/derive";
import { getFishCatchSummary, getFishCatchTable } from "@/lib/data/fish";
import { formatChance, formatHp, formatMoney, joinList } from "@/lib/format";

export function bossKindLabel(bossType?: string): string {
  if (bossType === "mini") return "Mini-boss";
  if (bossType === "boss") return "Island boss";
  return bossType ?? "";
}

export function recommendedWeaponSlugs(hp: number): string[] {
  if (hp >= 15000) return ["assault-rifle", "sniper-rifle", "smg"];
  if (hp >= 6000) return ["smg", "sniper-rifle", "shotgun"];
  return ["pistol", "shotgun", "smg"];
}

const TROPHY: Record<string, { slug: string; note: string }> = {
  spidercrab: {
    slug: "spidercrab-shell",
    note: "Keep the trophy for the lighthouse boat quest. Do not sell it before the hand-in.",
  },
  "giant-piranha": {
    slug: "giantpiranhaskeleton",
    note: "Keep the skeleton or Desert Island stays locked.",
  },
  pufferfish: {
    slug: "pufferfish-fin",
    note: "Keep the fin for the next island quest.",
  },
  albatross: {
    slug: "albatross-head",
    note: "Keep Albatross Head if a quest asks for it.",
  },
  "bowhead-whale": {
    slug: "whale-fin",
    note: "Bowhead Whale is a quest catch. Keep Whale Fin until the volcano NPC takes it.",
  },
  "mutated-bowhead-whale": {
    slug: "whale-fin",
    note: "Keep Whale Fin if the whale quest needs the trophy.",
  },
};

export function trophyForBoss(slug: string): { slug: string; note: string } | undefined {
  return TROPHY[slug];
}

function islandNames(boss: Fish): string[] {
  return boss.locations.map(islandNameForSlug).filter(Boolean);
}

export function getBossSummary(boss: Fish): string {
  const kind = bossKindLabel(boss.bossType).toLowerCase();
  const hp = boss.maxHp != null ? ` ${formatHp(boss.maxHp)} HP.` : "";
  const catchLine = getFishCatchSummary(boss);
  if (catchLine) {
    return `How to beat ${boss.name} in the How to Fish game: ${kind}.${hp} ${catchLine}`;
  }
  const where = islandNames(boss);
  const loc = where.length ? ` on ${joinList(where)}` : "";
  return `How to beat ${boss.name} in the How to Fish game: ${kind} combat encounter${loc}.${hp}`;
}

export function getBossLocationCopy(boss: Fish): string {
  const names = islandNames(boss);
  if (!names.length) return `No island is listed for ${boss.name}.`;
  if (!boss.caughtWith.length) {
    return `${boss.name} is a combat encounter on ${joinList(names)}. There is no bait shop puzzle for this fight.`;
  }
  return `${boss.name} is hooked on ${joinList(names)}. Open the island for other bait and fights on the same water.`;
}

export function getBossHowTo(boss: Fish): string {
  const parts: string[] = [];
  const kind = bossKindLabel(boss.bossType).toLowerCase();
  const hp = formatHp(boss.maxHp);
  const names = islandNames(boss);
  const table = getFishCatchTable(boss);

  if (!table.length) {
    parts.push(
      `${boss.name} is a ${kind} you fight${names.length ? ` on ${joinList(names)}` : ""}, not a lure catch.${hp ? ` It has ${hp} HP.` : ""}`,
    );
  } else {
    const baits = [...new Set(table.map((row) => row.baitName))];
    const best = table.reduce((top, row) => (row.chance > top.chance ? row : top), table[0]);
    parts.push(
      `Hook ${boss.name} with ${joinList(baits)}${names.length ? ` on ${joinList(names)}` : ""}, then fight.${hp ? ` ${hp} HP.` : ""} Best listed chance is ${formatChance(best.chance)} with ${best.baitName}.`,
    );
    if (table.length > 1) {
      const ranked = [...table].sort((a, b) => b.chance - a.chance);
      const extra = ranked
        .slice(1)
        .map((row) => `${row.baitName} is ${formatChance(row.chance)}`)
        .join(". ");
      parts.push(`${ranked[0].baitName} is the high-chance table. ${extra}.`);
    }
    if (boss.rod) parts.push(`Use the ${boss.rod}.`);
  }

  if (boss.bossTimeInSeconds) {
    parts.push(`The listed fight timer is ${boss.bossTimeInSeconds} seconds.`);
  }

  const hpNum = boss.maxHp ?? 0;
  if (hpNum >= 15000) {
    parts.push(
      `${boss.name} has enough HP that melee is a bad idea. Bring a bought firearm — Assault Rifle or Sniper Rifle is the late-game match.`,
    );
  } else if (hpNum >= 6000) {
    parts.push(`At ${hp} HP, a cheap pistol is slow. An SMG or better is the usual buy.`);
  } else if (hpNum > 0) {
    parts.push(`At ${hp} HP, a pistol or shotgun is enough. Buy the gun before boat cosmetics.`);
  }

  if (boss.slug === "bowhead-whale") {
    parts.push(
      "Fish Bucket is a 100% Bowhead Whale table. This mini-boss is not the Mutated Bowhead Whale — that is the volcano final fight, and it has no bait.",
    );
  }
  if (boss.slug === "mutated-bowhead-whale") {
    parts.push(
      "Fish Bucket hooks the regular Bowhead Whale (mini-boss), not this fight. The mutated whale is combat-only.",
    );
  }
  if (boss.slug === "spidercrab") {
    parts.push("This is the lighthouse boat fight. Empty Beer Can on the Crab-Fishing Rod, then kill it and take the trophy back.");
  }
  if (boss.slug === "pufferfish") {
    parts.push("Carrot is the bait. Standard Lure will not pull Pufferfish.");
  }
  if (boss.slug === "giant-piranha") {
    parts.push("Leech Bait comes from the Forest Island leech quest. That table is 100% Giant Piranha.");
  }

  const trophy = trophyForBoss(boss.slug);
  if (trophy) {
    parts.push(trophy.note);
  } else if (boss.questItem) {
    parts.push(`${boss.name} is marked as a quest catch. Do not sell it until you know the NPC does not need it.`);
  }

  if (boss.sellPrice != null) {
    parts.push(`Listed sell price is ${formatMoney(boss.sellPrice)} after the fight.`);
  }

  return parts.join("\n\n");
}

export function getBossFaqs(boss: Fish): Array<{ question: string; answer: string }> {
  const summary = getBossSummary(boss);
  const names = islandNames(boss);
  const table = getFishCatchTable(boss);
  const baits = [...new Set(table.map((row) => row.baitName))];
  const hp = formatHp(boss.maxHp);
  const faqs = [
    {
      question: `How do I beat ${boss.name} in the How to Fish game?`,
      answer: summary,
    },
    {
      question: `Where do I find ${boss.name}?`,
      answer: getBossLocationCopy(boss),
    },
  ];

  if (table.length) {
    faqs.push({
      question: `What bait hooks ${boss.name}?`,
      answer: `Use ${joinList(baits)}.${
        table[0] ? ` Best listed chance is ${formatChance(table.reduce((top, row) => (row.chance > top.chance ? row : top), table[0]).chance)}.` : ""
      }`,
    });
  } else {
    faqs.push({
      question: `Is ${boss.name} caught with bait?`,
      answer: `No. ${boss.name} has no bait table.${names.length ? ` Fight it on ${joinList(names)}.` : ""}`,
    });
  }

  if (boss.maxHp) {
    const gunHint =
      boss.maxHp >= 15000
        ? "Assault Rifle or Sniper Rifle"
        : boss.maxHp >= 6000
          ? "SMG or better"
          : "a pistol or shotgun";
    faqs.push({
      question: `What gun do I need for ${boss.name}?`,
      answer: `${boss.name} has ${hp} HP. ${gunHint} is the usual match. Open the weapons list for cost and RPM.`,
    });
  }

  if (boss.slug === "bowhead-whale") {
    faqs.push({
      question: "Is Bowhead Whale the same as the Mutated Bowhead Whale?",
      answer:
        "No. Bowhead Whale is the Fish Bucket mini-boss (20,000 HP). Mutated Bowhead Whale is the volcano final fight (38,000 HP) with no bait table.",
    });
  }
  if (boss.slug === "mutated-bowhead-whale") {
    faqs.push({
      question: "Can I hook the Mutated Bowhead Whale with Fish Bucket?",
      answer:
        "No. Fish Bucket is 100% the regular Bowhead Whale mini-boss. The mutated whale is a combat encounter.",
    });
  }

  const trophy = trophyForBoss(boss.slug);
  if (trophy) {
    faqs.push({
      question: `Should I sell ${boss.name}?`,
      answer: trophy.note,
    });
  }

  return faqs;
}
