"use client";

import { useFishTracker } from "@/components/tracker/useFishTracker";

export function CollectButton({ fishId, name }: { fishId: string; name: string }) {
  const { ready, isCollected, toggle } = useFishTracker();
  const collected = ready && isCollected(fishId);

  return (
    <button
      type="button"
      onClick={() => toggle(fishId)}
      className={`rounded-xl px-4 py-2 text-sm font-medium ${
        collected
          ? "border border-teal bg-teal/10 text-teal-deep"
          : "bg-teal text-white hover:bg-teal-deep"
      }`}
    >
      {collected ? `Collected: ${name}` : `Mark ${name} collected`}
    </button>
  );
}
