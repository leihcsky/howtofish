export const GAME_NAME = "How to Fish";
export const SITE_NAME = "How to Fish Game";
export const SITE_SHORT_NAME = "How to Fish Game";
export const HOME_TITLE =
  "How to Fish Game Help: Fish, Bait, Bosses & Islands";
export const HOME_DESCRIPTION =
  "Look up fish, bait, bosses, and islands in the How to Fish game on Steam. See what to catch, how to beat bosses, and how to unlock the next island.";
export const SITE_TAGLINE =
  "Search for what you're stuck on, or browse fish, bait, bosses, islands, and guides.";
export const SITE_DESCRIPTION = HOME_DESCRIPTION;

export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export const NAV = {
  database: [
    { href: "/fish", label: "Fish" },
    { href: "/bait", label: "Bait" },
    { href: "/bosses", label: "Bosses" },
    { href: "/islands", label: "Islands" },
    { href: "/weapons", label: "Weapons" },
  ],
  tools: [
    { href: "/tools/fish-finder", label: "Fish Finder" },
  ],
  extra: [
    { href: "/guides", label: "Guides" },
    { href: "/quests", label: "Quests" },
    { href: "/items", label: "Items" },
    { href: "/tracker", label: "Tracker" },
    { href: "/about", label: "About" },
  ],
} as const;

export const TRACKER_STORAGE_KEY = "how-to-fish-tracker";
