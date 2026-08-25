import type { Weapon } from "@/types/game";
import { getFishBySlug } from "@/lib/data/fish";
import { getWeaponBySlug, weaponKindLabel } from "@/lib/data/weapons";
import { formatHp, formatMoney, joinList } from "@/lib/format";

const BOSS_SLUGS: Record<string, string[]> = {
  pistol: ["spidercrab", "giant-piranha"],
  shotgun: ["spidercrab", "giant-piranha"],
  smg: ["albatross", "pufferfish"],
  "sniper-rifle": ["pufferfish", "mutated-bowhead-whale"],
  "assault-rifle": ["mutated-bowhead-whale", "pufferfish"],
  "crab-fishing-rod": ["spidercrab"],
};

function bossLine(slug: string): string {
  const boss = getFishBySlug(slug);
  if (!boss) return slug;
  return boss.maxHp ? `${boss.name} (${formatHp(boss.maxHp)} HP)` : boss.name;
}

function costLine(weapon: Weapon): string {
  if (weapon.cost == null) return "";
  const sell =
    weapon.sellPrice == null ? "" : ` It sells for ${formatMoney(weapon.sellPrice)}.`;
  return `${weapon.name} costs ${formatMoney(weapon.cost)}.${sell}`;
}

export function bossesForWeapon(slug: string): string[] {
  return BOSS_SLUGS[slug] ?? [];
}

export function weaponPageTitle(weapon: Weapon): string {
  if (weapon.slug === "crab-fishing-rod") return "How to Use the Crab-Fishing Rod";
  if (weapon.slug === "dynamite") return "How to Use Dynamite";
  if (weapon.slug === "knife" || weapon.slug === "brass-knuckles") {
    return `How to Upgrade the ${weapon.name}`;
  }
  return `How to Use the ${weapon.name}`;
}

export function getWeaponSummary(weapon: Weapon): string {
  const kind = weaponKindLabel(weapon).toLowerCase();
  const cost = weapon.cost == null ? "" : ` ${formatMoney(weapon.cost)}.`;
  if (weapon.slug === "dynamite") {
    return `How to use Dynamite in the How to Fish game: a ${weapon.cost == null ? "" : `${formatMoney(weapon.cost)} `}explosive with no listed RPM or boss HP. Buy a Pistol if you need to finish Spider Crab.`;
  }
  if (weapon.slug === "crab-fishing-rod") {
    return `How to use the Crab-Fishing Rod in the How to Fish game.${cost} It hooks crabs with Empty Beer Can or Ham. It does not kill Spider Crab.`;
  }
  if (weapon.damageUpgrades?.length) {
    const from = weapon.damageUpgrades[0].damage;
    const to = weapon.damageUpgrades[weapon.damageUpgrades.length - 1].damage;
    return `How to upgrade the ${weapon.name} in the How to Fish game: ${kind}.${cost} Damage ladder ${from}→${to}. Firearms still win on high-HP bosses.`;
  }
  const rpm = weapon.rpm ? ` ${weapon.rpm.toLocaleString("en-US")} RPM.` : "";
  const pellets =
    weapon.projectileCountPerShot && weapon.projectileCountPerShot > 1
      ? ` ${weapon.projectileCountPerShot} pellets.`
      : "";
  const bosses = bossesForWeapon(weapon.slug).map(bossLine);
  const fight = bosses.length ? ` Use it into ${joinList(bosses)}.` : "";
  return `How to use the ${weapon.name} in the How to Fish game: ${kind}.${cost}${rpm}${pellets}${fight}`;
}

export function getWeaponHowTo(weapon: Weapon): string {
  const parts: string[] = [costLine(weapon)].filter(Boolean);
  const kind = weaponKindLabel(weapon);

  if (weapon.slug === "dynamite") {
    parts.push(
      "Dynamite is listed as an explosive. The shop entry has no RPM, no damage ladder, and no boss HP match. It is not the gun for Spider Crab, Pufferfish, or the mutated whale.",
    );
    parts.push(
      `If you need to finish a fight, buy the Pistol (${formatMoney(getWeaponBySlug("pistol")?.cost ?? 50)}) first. Dynamite is cheaper than a firearm; it is not a substitute for one.`,
    );
    return parts.join("\n\n");
  }

  if (weapon.slug === "crab-fishing-rod") {
    const crabHp = formatHp(getFishBySlug("spidercrab")?.maxHp) || "750";
    parts.push(
      `This is a crab rod, not a gun. Bait it with Empty Beer Can to hook Spider Crab, or with Ham for the lighthouse crab table. After the catch, shoot the crab. The rod does not delete ${crabHp} HP.`,
    );
    parts.push(
      `A Pistol is ${formatMoney(getWeaponBySlug("pistol")?.cost ?? 50)}. Buy the gun before boat cosmetics.`,
    );
    return parts.join("\n\n");
  }

  if (weapon.damageUpgrades?.length) {
    const from = weapon.damageUpgrades[0];
    const to = weapon.damageUpgrades[weapon.damageUpgrades.length - 1];
    parts.push(
      `${weapon.name} is melee. Listed damage starts at ${from.damage} and steps up to ${to.damage}. The last listed step costs ${formatMoney(to.cost)}.`,
    );
    const rifle = getWeaponBySlug("assault-rifle");
    if (rifle?.cost != null && to.cost > rifle.cost) {
      parts.push(
        `That top step is more than the Assault Rifle (${formatMoney(rifle.cost)}). Firearms still win on Pufferfish and the mutated whale. Upgrade ${weapon.name} if you like melee, not as a substitute for a gun.`,
      );
    } else {
      parts.push(
        `Firearms still win on high-HP bosses. Upgrade ${weapon.name} if you like melee, not as a substitute for a gun.`,
      );
    }
    if (weapon.range != null) {
      parts.push(`Listed melee range is ${weapon.range}.`);
    }
    return parts.join("\n\n");
  }

  const gunBits: string[] = [];
  if (weapon.rpm) gunBits.push(`${weapon.rpm.toLocaleString("en-US")} RPM`);
  if (weapon.fullAuto === true) gunBits.push("full auto");
  if (weapon.fullAuto === false) gunBits.push("semi-auto");
  if (weapon.projectileCountPerShot && weapon.projectileCountPerShot > 1) {
    gunBits.push(`${weapon.projectileCountPerShot} pellets`);
  }
  if (weapon.spread) gunBits.push(`spread ${weapon.spread}`);
  if (gunBits.length) parts.push(`${weapon.name} is a ${kind.toLowerCase()}: ${gunBits.join(", ")}.`);

  const bosses = bossesForWeapon(weapon.slug);
  if (bosses.length) {
    parts.push(
      `Match it to ${joinList(bosses.map(bossLine))}. There is no DPS calculator in the listed stats — use cost, RPM, and boss HP.`,
    );
  }

  if (weapon.slug === "pistol") {
    parts.push("This is the first firearm. Buy it before boat paint. The Crab-Fishing Rod hooks Spider Crab; the pistol finishes the fight.");
  }
  if (weapon.slug === "shotgun") {
    parts.push("Still an early-boss gun. It is not the Pufferfish answer. If you only have cash for one firearm, the Pistol is the first buy.");
  }
  if (weapon.slug === "smg") {
    parts.push("A starter pistol is slow on Albatross and Pufferfish. Buy the SMG before you dump money into Knife upgrades.");
  }
  if (weapon.slug === "sniper-rifle") {
    const rifle = getWeaponBySlug("assault-rifle");
    parts.push(
      `The cheaper late gun. The Assault Rifle is ${rifle?.cost == null ? "$20000" : formatMoney(rifle.cost)} at ${rifle?.rpm ?? 857} RPM. Both are in mutated-whale HP range. The sniper is the cheaper door in.`,
    );
  }
  if (weapon.slug === "assault-rifle") {
    const sniper = getWeaponBySlug("sniper-rifle");
    parts.push(
      `The expensive full-auto late gun. The Sniper Rifle is ${sniper?.cost == null ? "$3800" : formatMoney(sniper.cost)} at ${sniper?.rpm ?? 60} RPM. Do not spend this budget on boat cosmetics.`,
    );
  }

  return parts.join("\n\n");
}

export function getWeaponFaqs(weapon: Weapon): Array<{ question: string; answer: string }> {
  const summary = getWeaponSummary(weapon);
  const faqs = [
    {
      question: weapon.damageUpgrades?.length
        ? `How do I upgrade ${weapon.name} in the How to Fish game?`
        : `How do I use ${weapon.name} in the How to Fish game?`,
      answer: summary,
    },
  ];

  if (weapon.cost != null) {
    faqs.push({
      question: `How much does ${weapon.name} cost?`,
      answer: costLine(weapon),
    });
  }

  if (weapon.slug === "dynamite") {
    faqs.push({
      question: "Is Dynamite good for bosses?",
      answer:
        "The listed stats do not map Dynamite to a boss HP. Spider Crab, Pufferfish, and the mutated whale are firearm fights. Buy a Pistol first if you are stuck on the lighthouse crab.",
    });
    faqs.push({
      question: "Should I buy Dynamite instead of a Pistol?",
      answer: `Dynamite is ${formatMoney(weapon.cost ?? 25)}. The Pistol is ${formatMoney(getWeaponBySlug("pistol")?.cost ?? 50)}. The cheaper item is not the one that finishes Spider Crab.`,
    });
  } else if (weapon.slug === "crab-fishing-rod") {
    const crabHp = formatHp(getFishBySlug("spidercrab")?.maxHp) || "750";
    faqs.push({
      question: "Does the Crab-Fishing Rod kill Spider Crab?",
      answer: `No. It hooks the crab with Empty Beer Can. You still need a gun for ${crabHp} HP. Ham uses this rod too, on the regular crab table.`,
    });
  } else if (weapon.slug === "pistol") {
    faqs.push({
      question: "Is the Pistol enough for Pufferfish?",
      answer: `Pufferfish is ${formatHp(getFishBySlug("pufferfish")?.maxHp) || "18,000"} HP. The Pistol is the first gun for Spider Crab and Giant Piranha. Bring an SMG or better for the desert boss.`,
    });
  } else if (weapon.slug === "shotgun") {
    faqs.push({
      question: "Is the Shotgun better than the Pistol?",
      answer:
        "The Shotgun is still an early-boss gun. It fires 25 pellets and is not the Pufferfish answer. If you only have cash for one firearm, buy the Pistol first.",
    });
  } else if (weapon.slug === "smg") {
    faqs.push({
      question: "When do I buy the SMG in the How to Fish game?",
      answer:
        "Buy the SMG when Albatross or Pufferfish HP makes the starter pistol feel slow. Do that before you dump money into Knife upgrades.",
    });
  } else if (weapon.slug === "assault-rifle" || weapon.slug === "sniper-rifle") {
    faqs.push({
      question: "Assault Rifle or Sniper Rifle?",
      answer:
        "Both are late guns for mutated-whale HP. The Sniper Rifle is the cheaper shop door. The Assault Rifle is full auto and much more expensive. There is no DPS formula in the listed stats.",
    });
  } else if (weapon.damageUpgrades?.length) {
    const from = weapon.damageUpgrades[0].damage;
    const to = weapon.damageUpgrades[weapon.damageUpgrades.length - 1].damage;
    faqs.push({
      question: `Should I upgrade ${weapon.name} for bosses?`,
      answer: `The listed ladder is ${from}→${to}. Firearms still win on Pufferfish and the mutated whale. Upgrade ${weapon.name} if you like melee, not as a substitute for a gun.`,
    });
  }

  const bosses = bossesForWeapon(weapon.slug);
  if (bosses.length && weapon.class === "Weapon") {
    faqs.push({
      question: `Which bosses is ${weapon.name} for?`,
      answer: `Use it into ${joinList(bosses.map(bossLine))}. Open a boss page for bait and HP.`,
    });
  }

  return faqs;
}

export function relatedBaitSlugs(weapon: Weapon): string[] {
  if (weapon.slug === "crab-fishing-rod") return ["empty-beer-can", "ham"];
  return [];
}

export function relatedGuideSlugs(weapon: Weapon): string[] {
  if (weapon.slug === "dynamite" || weapon.class === "Weapon") {
    return ["best-weapons-for-bosses"];
  }
  if (weapon.slug === "knife" || weapon.slug === "brass-knuckles") {
    return ["how-to-upgrade-weapons", "best-weapons-for-bosses"];
  }
  if (weapon.slug === "crab-fishing-rod") {
    return ["how-to-get-the-boat-key"];
  }
  return [];
}

export function relatedWeaponSlugs(weapon: Weapon): string[] {
  if (weapon.slug === "crab-fishing-rod") return ["pistol", "shotgun"];
  if (weapon.slug === "dynamite") return ["pistol", "shotgun"];
  if (weapon.slug === "knife") return ["brass-knuckles", "pistol"];
  if (weapon.slug === "brass-knuckles") return ["knife", "pistol"];
  if (weapon.slug === "pistol") return ["shotgun", "smg", "crab-fishing-rod"];
  if (weapon.slug === "shotgun") return ["pistol", "smg"];
  if (weapon.slug === "smg") return ["pistol", "sniper-rifle"];
  if (weapon.slug === "sniper-rifle") return ["smg", "assault-rifle"];
  if (weapon.slug === "assault-rifle") return ["sniper-rifle", "smg"];
  return [];
}
