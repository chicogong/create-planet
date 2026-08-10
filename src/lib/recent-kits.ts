import type { AgeGroup, Interest, KitFormat, LearningKit } from "@/lib/learning-kit";

export const RECENT_KITS_KEY = "aimake_printable_kits_v1";
const MAX_RECENT_KITS = 12;
const listeners = new Set<() => void>();

export type SavedKit = {
  id: string;
  title: string;
  ageGroup: AgeGroup;
  format: KitFormat;
  interest: Interest;
  createdAt: number;
};

function isSavedKit(value: unknown): value is SavedKit {
  if (!value || typeof value !== "object") return false;
  const kit = value as Partial<SavedKit>;
  return Boolean(
    typeof kit.id === "string" &&
      typeof kit.title === "string" &&
      typeof kit.ageGroup === "string" &&
      typeof kit.format === "string" &&
      typeof kit.interest === "string" &&
      typeof kit.createdAt === "number",
  );
}

export function getRecentKitsSnapshot() {
  if (typeof window === "undefined") return "[]";
  try {
    return localStorage.getItem(RECENT_KITS_KEY) || "[]";
  } catch {
    return "[]";
  }
}

export function parseRecentKits(snapshot: string): SavedKit[] {
  try {
    const value = JSON.parse(snapshot) as unknown;
    return Array.isArray(value) ? value.filter(isSavedKit).slice(0, MAX_RECENT_KITS) : [];
  } catch {
    return [];
  }
}

export function subscribeToRecentKits(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === RECENT_KITS_KEY) listener();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function saveRecentKit(kit: LearningKit) {
  try {
    const current = parseRecentKits(getRecentKitsSnapshot());
    const saved: SavedKit = {
      id: crypto.randomUUID(),
      title: kit.title,
      ageGroup: kit.ageGroup,
      format: kit.format,
      interest: kit.interest,
      createdAt: Date.now(),
    };
    localStorage.setItem(
      RECENT_KITS_KEY,
      JSON.stringify([saved, ...current.filter((item) => item.title !== saved.title)].slice(0, MAX_RECENT_KITS)),
    );
    listeners.forEach((listener) => listener());
    return saved;
  } catch {
    return null;
  }
}

export function deleteRecentKit(id: string) {
  try {
    const current = parseRecentKits(getRecentKitsSnapshot());
    localStorage.setItem(RECENT_KITS_KEY, JSON.stringify(current.filter((item) => item.id !== id)));
    listeners.forEach((listener) => listener());
  } catch {
    // The product remains usable when browser storage is unavailable.
  }
}
