import { byId } from "../data/catalog";
import { parseRemote } from "../features/generator/remote";
import type { Excuse, HistoryEntry, LocalData, SavedFavorite } from "../types";

export const STORAGE_KEY = "eg3000:v1";
export const emptyData = (): LocalData => ({
  version: 1,
  favorites: [],
  history: [],
  theme: "system",
  online: false,
});
export function validateExcuse(value: unknown): Excuse | null {
  if (!value || typeof value !== "object") return null;
  const e = value as Partial<Excuse>;
  if (typeof e.id === "string" && byId.has(e.id)) return byId.get(e.id)!;
  if (e.source === "remote") return parseRemote([{ excuse: e.text }]);
  return null;
}
function validateEntries(
  value: unknown,
  favorites: boolean,
): (HistoryEntry | SavedFavorite)[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value.slice(0, 100).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const excuse = validateExcuse(item.excuse);
    if (
      !excuse ||
      seen.has(excuse.id) ||
      !Number.isFinite(item.createdAt) ||
      item.createdAt < 0
    )
      return [];
    if (favorites && (!Number.isFinite(item.savedAt) || item.savedAt < 0))
      return [];
    seen.add(excuse.id);
    return [
      {
        excuse,
        createdAt: item.createdAt,
        ...(favorites ? { savedAt: item.savedAt } : {}),
      },
    ];
  });
}
export function readData(): LocalData {
  try {
    const raw: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "null",
    );
    if (
      !raw ||
      typeof raw !== "object" ||
      !("version" in raw) ||
      raw.version !== 1
    )
      return emptyData();
    const data = raw as Partial<LocalData>;
    return {
      version: 1,
      favorites: validateEntries(data.favorites, true) as SavedFavorite[],
      history: validateEntries(data.history, false),
      theme:
        data.theme === "dark" || data.theme === "light" ? data.theme : "system",
      online: data.online === true,
    };
  } catch {
    return emptyData();
  }
}
export function writeData(data: LocalData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
export function removeData(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
export function addHistory(data: LocalData, excuse: Excuse): LocalData {
  return {
    ...data,
    history: [
      { excuse, createdAt: Date.now() },
      ...data.history.filter((e) => e.excuse.id !== excuse.id),
    ].slice(0, 30),
  };
}
export function toggleFavorite(data: LocalData, excuse: Excuse): LocalData {
  if (data.favorites.some((e) => e.excuse.id === excuse.id))
    return {
      ...data,
      favorites: data.favorites.filter((e) => e.excuse.id !== excuse.id),
    };
  return {
    ...data,
    favorites: [
      { excuse, createdAt: Date.now(), savedAt: Date.now() },
      ...data.favorites,
    ].slice(0, 100),
  };
}
