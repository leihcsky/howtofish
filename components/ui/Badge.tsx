export function Badge({
  children,
  tone = "teal",
}: {
  children: string;
  tone?: "teal" | "sun" | "coral" | "muted";
}) {
  const tones = {
    teal: "bg-teal/12 text-teal-deep",
    sun: "bg-sun/25 text-ink",
    coral: "bg-coral/15 text-coral",
    muted: "bg-line/60 text-muted",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function rarityTone(rarity?: string) {
  const value = rarity?.toLowerCase();
  if (value === "boss" || value === "mini" || value === "mini-boss" || value === "rare") {
    return "coral" as const;
  }
  if (value === "uncommon") return "sun" as const;
  return "teal" as const;
}
