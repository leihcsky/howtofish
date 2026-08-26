export const GAME_NAME = "How to Fish";
export const SITE_NAME = "How to Fish Game";
export const SITE_SHORT_NAME = "How to Fish Game";
export const HOME_TITLE =
  "How to Fish Game Help: Fish, Bait, Bosses & Islands";
export const HOME_DESCRIPTION =
  "Search the How to Fish game DB for fish, bait, bosses, and islands on Steam. See what to catch, beat bosses, and unlock the next island.";
export const SITE_TAGLINE =
  "Search the How to Fish game DB for what you're stuck on, or browse fish, bait, bosses, islands, and guides.";
export const SITE_ORIGIN = "https://howtofishgamehelper.org";
export const SITE_DESCRIPTION = HOME_DESCRIPTION;
export const GA_MEASUREMENT_ID = "G-D9SLMZEWDB";
export const SITE_CONTACT_EMAIL = "hello@howtofishgamehelper.org";
export const LEGAL_EFFECTIVE_DATE = "26 August 2026";
export const LEGAL_NAV = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

export function getSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_ORIGIN;
  return raw.replace(/\/+$/, "");
}

/** Absolute canonical URL. Homepage has no trailing slash; other paths have none either. */
export function canonicalUrl(path = "/"): string {
  const origin = getSiteUrl();
  if (!path || path === "/") return origin;
  const normalized = `/${path.replace(/^\/+|\/+$/g, "")}`;
  return `${origin}${normalized}`;
}

export const NAV = {
  database: [
    { href: "/fish", label: "Fish" },
    { href: "/bait", label: "Bait" },
    { href: "/bosses", label: "Bosses" },
    { href: "/islands", label: "Islands" },
    { href: "/weapons", label: "Weapons" },
    { href: "/quests", label: "Quests" },
    { href: "/items", label: "Trophies" },
  ],
  tools: [
    { href: "/tools/fish-finder", label: "Fish Finder" },
    { href: "/fish/locations", label: "Fish by island" },
    { href: "/tracker", label: "Tracker" },
  ],
} as const;

export const TRACKER_STORAGE_KEY = "how-to-fish-tracker";
