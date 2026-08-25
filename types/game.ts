export type DataSource =
  | "game-data"
  | "manual"
  | "community"
  | "official"
  | "unknown";

export interface EntityMeta {
  source?: DataSource;
  verified?: boolean;
  gameVersion?: string;
}

export interface CatchEntry {
  bait: string;
  chance: number;
  weight: number;
}

export interface Fish {
  id: string;
  gameId: number;
  slug: string;
  internalName: string;
  name: string;
  nameZh?: string;
  locKey?: string;
  class?: string;
  cost?: number | null;
  sellPrice?: number | null;
  baseWeight?: number | null;
  maxHp?: number | null;
  bossHpMultiplier?: number | null;
  fullnessToRestore?: number | null;
  hpToRestore?: number | null;
  endangered?: boolean;
  excludeFromJournal?: boolean;
  bossType?: string;
  bossTimeInSeconds?: number | null;
  ignoreDeathByWater?: boolean;
  questItem?: boolean;
  caughtWith: CatchEntry[];
  locations: string[];
  baitNames: string[];
  baitSlugs: string[];
  rod?: string;
}

export interface LootEntry {
  fishable?: string;
  fish?: string;
  fishSlug?: string;
  gameId?: number;
  weight?: number;
  chance?: number;
}

export interface Bait {
  id: string;
  slug: string;
  internalName: string;
  name: string;
  nameZh?: string;
  description?: string;
  descriptionZh?: string;
  cost?: number | null;
  lostOnBaitChance?: number | null;
  catchTimeMin?: number | null;
  catchTimeMax?: number | null;
  requireReeling?: boolean;
  island?: number | null;
  lootTable: LootEntry[];
  locations: string[];
  relatedFish: string[];
}

export interface Item {
  id: string;
  gameId?: number | null;
  slug: string;
  internalName?: string;
  name: string;
  nameZh?: string;
  description?: string;
  category?: string;
  cost?: number | null;
  sellPrice?: number | null;
  questItem?: boolean;
  usage?: string;
  locations: string[];
  relatedFish: string[];
  relatedItems?: string[];
  relatedQuests?: string[];
  kind: "item" | "bait";
}

export interface DamageUpgrade {
  damage: number;
  cost: number;
}

export interface Weapon {
  id: string;
  gameId: number;
  slug: string;
  internalName: string;
  name: string;
  nameZh?: string;
  class?: string;
  cost?: number | null;
  sellPrice?: number | null;
  fullAuto?: boolean | null;
  canAds?: boolean | null;
  timeBetweenShots?: number | null;
  rpm?: number | null;
  projSpeed?: number | null;
  spread?: number | null;
  projectileCountPerShot?: number | null;
  recoilKnockback?: number | null;
  projectileForce?: number | null;
  range?: number | null;
  hitRadius?: number | null;
  meleeForce?: number | null;
  damageUpgrades?: DamageUpgrade[] | null;
  baseDamage?: number | null;
}

export interface Quest {
  id: string;
  slug: string;
  internalName: string;
  name: string;
  type?: string;
  totalItems?: number | null;
  onlyCreatures?: boolean;
  islandToUnlock?: number | null;
  questItems: string[];
  baitToReceivePathId?: number | null;
  location?: string;
  locations: string[];
  relatedFish: string[];
  relatedItems: string[];
}

export interface Island {
  id: string;
  island: number;
  slug: string;
  name: string;
  description?: string;
}

export interface Upgrade {
  id: string;
  slug: string;
  name: string;
  description?: string;
  category?: string;
  cost?: number | null;
  effect?: string;
  requirements?: string[];
}

export interface Guide extends EntityMeta {
  id: string;
  slug: string;
  title: string;
  description?: string;
  body?: string;
  category?: string;
  relatedFish?: string[];
  relatedItems?: string[];
  relatedQuests?: string[];
  relatedIslands?: string[];
  updatedAt?: string;
}

export interface GameVersion {
  game: string;
  version: string;
  lastUpdated: string;
}

export type SearchEntityType =
  | "fish"
  | "bait"
  | "boss"
  | "item"
  | "weapon"
  | "quest"
  | "island"
  | "guide";

export interface SearchHit {
  type: SearchEntityType;
  id: string;
  slug: string;
  name: string;
  href: string;
  description?: string;
}

export interface TrackerState {
  collectedFish: string[];
}
