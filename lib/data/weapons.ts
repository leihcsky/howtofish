import type { DamageUpgrade, Weapon } from "@/types/game";
import rawWeapons from "@/data/weapons.json";
import { asRecord, optBool, optNum, optStr, str } from "@/lib/data/normalize";

function damageUpgrade(input: unknown): DamageUpgrade | undefined {
  const row = asRecord(input);
  const damage = optNum(row.damage);
  const cost = optNum(row.cost);
  if (damage == null || cost == null) return undefined;
  return { damage, cost };
}

export function normalizeWeapon(input: unknown): Weapon {
  const row = asRecord(input);
  const slug = str(row.slug);
  const upgrades = Array.isArray(row.damageUpgrades)
    ? row.damageUpgrades
        .map(damageUpgrade)
        .filter((entry): entry is DamageUpgrade => Boolean(entry))
    : null;
  return {
    id: slug,
    gameId: optNum(row.gameId) ?? 0,
    slug,
    internalName: str(row.internalName, slug),
    name: str(row.name, "Unknown weapon"),
    nameZh: optStr(row.nameZh),
    class: optStr(row.class),
    cost: optNum(row.cost),
    sellPrice: optNum(row.sellPrice),
    fullAuto: optBool(row.fullAuto),
    canAds: optBool(row.canAds),
    timeBetweenShots: optNum(row.timeBetweenShots),
    rpm: optNum(row.rpm),
    projSpeed: optNum(row.projSpeed),
    spread: optNum(row.spread),
    projectileCountPerShot: optNum(row.projectileCountPerShot),
    recoilKnockback: optNum(row.recoilKnockback),
    projectileForce: optNum(row.projectileForce),
    range: optNum(row.range),
    hitRadius: optNum(row.hitRadius),
    meleeForce: optNum(row.meleeForce),
    damageUpgrades: upgrades && upgrades.length ? upgrades : null,
    baseDamage: optNum(row.baseDamage),
  };
}

const weapons = (Array.isArray(rawWeapons) ? rawWeapons : [])
  .map(normalizeWeapon)
  .filter((entry) => entry.slug);

export function getAllWeapons(): Weapon[] {
  return weapons;
}

export function getWeaponBySlug(slug: string): Weapon | undefined {
  return weapons.find((entry) => entry.slug === slug);
}

export function getWeaponById(id: string): Weapon | undefined {
  return weapons.find((entry) => entry.id === id);
}

export function weaponKindLabel(weapon: Weapon): string {
  if (weapon.class === "Weapon") return "Firearm";
  if (weapon.class === "FishingRodCrab") return "Crab rod";
  return weapon.class ?? "";
}
