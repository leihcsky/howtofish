"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { TRACKER_STORAGE_KEY } from "@/lib/site";
import type { TrackerState } from "@/types/game";

const TRACKER_EVENT = "how-to-fish-tracker-change";
const EMPTY = JSON.stringify({ collectedFish: [] } satisfies TrackerState);

function parse(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as TrackerState;
    return Array.isArray(parsed.collectedFish)
      ? parsed.collectedFish.filter((id) => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(TRACKER_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(TRACKER_EVENT, onStoreChange);
  };
}

function getSnapshot() {
  return localStorage.getItem(TRACKER_STORAGE_KEY) ?? EMPTY;
}

function getServerSnapshot() {
  return EMPTY;
}

export function useFishTracker() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const collected = useMemo(() => parse(raw), [raw]);

  const persist = useCallback((next: string[]) => {
    localStorage.setItem(
      TRACKER_STORAGE_KEY,
      JSON.stringify({ collectedFish: next } satisfies TrackerState),
    );
    window.dispatchEvent(new Event(TRACKER_EVENT));
  }, []);

  const toggle = useCallback(
    (id: string) => {
      persist(
        collected.includes(id)
          ? collected.filter((entry) => entry !== id)
          : [...collected, id],
      );
    },
    [collected, persist],
  );

  const isCollected = useCallback(
    (id: string) => collected.includes(id),
    [collected],
  );

  return { collected, ready: true, toggle, isCollected };
}
