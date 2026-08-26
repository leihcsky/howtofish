export type HomeFaq = {
  question: string;
  answer: string;
  links: { href: string; label: string }[];
};

export const HOME_FAQS: HomeFaq[] = [
  {
    question: "What is this How to Fish game website?",
    answer:
      "This is fan-made help for the How to Fish game on Steam by Dazed Games. The Database menu is a How to Fish game DB for fish, bait, bosses, islands, and weapons. You can also read short guides when you get stuck, and use a fish finder to see what a bait can catch on each island. It is not an official wiki.",
    links: [{ href: "/about", label: "About the site" }],
  },
  {
    question: "Is this for real-world fishing or Palworld?",
    answer:
      "No. How to Fish is a co-op fishing game on Steam. This site is only for that game. It is not a real-world fishing tutorial, and it is not a Palworld fishing guide.",
    links: [{ href: "/about", label: "About the site" }],
  },
  {
    question: "How do I find a fish and the right bait?",
    answer:
      "Open the fish list to see where a fish lives and which bait catches it. Open the bait list to see each lure’s catch table. If you already know the island or bait, use the Fish Finder to filter the list, or browse fish grouped by island.",
    links: [
      { href: "/fish", label: "Fish" },
      { href: "/bait", label: "Bait" },
      { href: "/tools/fish-finder", label: "Fish Finder" },
      { href: "/fish/locations", label: "Fish by island" },
    ],
  },
  {
    question: "How do I beat bosses in the How to Fish game?",
    answer:
      "Each boss page lists location, bait, HP, and related guides. Common stuck points include Spider Crab for the boat, Giant Piranha on Forest Island, Pufferfish on Desert Island, and the volcanic whale at the end. Bring a bought firearm for high-HP bosses, and keep quest trophies until the NPC takes them.",
    links: [
      { href: "/bosses", label: "Bosses" },
      { href: "/guides/how-to-beat-pufferfish", label: "Pufferfish Fin" },
      { href: "/guides/best-weapons-for-bosses", label: "Weapons for bosses" },
    ],
  },
  {
    question: "How do I unlock the next island?",
    answer:
      "Islands open in order. Finish the lighthouse bait quest to use the boat and reach Forest Island. Keep the Giant Piranha skeleton to unlock Desert Island. Each island page lists the unlock quest, bait sold there, and bosses. Do not sell quest trophies before the hand-in.",
    links: [
      { href: "/islands", label: "Islands" },
      { href: "/guides/how-to-get-the-boat-key", label: "Boat key" },
      { href: "/guides/how-to-unlock-island-3", label: "Giant Piranha Skeleton" },
    ],
  },
  {
    question: "Where do I find leeches in the How to Fish game?",
    answer:
      "Leeches are a Forest Island catch used for a bait quest. They are not on the lighthouse Ham or French Fry tables. After you hand in the leeches, you get Leech Bait, which is the Giant Piranha catch. Do not sell leeches before the quest takes them.",
    links: [{ href: "/guides/how-to-find-leeches", label: "Find leeches" }],
  },
  {
    question: "How do I make money faster?",
    answer:
      "Sell price scales with the fish and its size roll. Early Ham and French Fry catches pay little. Later islands and boss baits pay much more, but quest trophies such as fins and skeletons should stay in your inventory until the NPC accepts them. A cheap pistol is usually a better first buy than boat cosmetics.",
    links: [
      { href: "/guides/how-to-make-money-fast", label: "Make money" },
      { href: "/guides/how-fish-multipliers-work", label: "Fish multipliers" },
    ],
  },
];
