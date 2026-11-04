import { catalog, initialExcuse } from "../../data/catalog";
import {
  categories,
  tones,
  type Category,
  type Excuse,
  type Tone,
} from "../../types";

export function randomIndex(length: number): number {
  if (!Number.isSafeInteger(length) || length < 1 || length > 0x100000000)
    return 0;
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    const data = new Uint32Array(1);
    const limit = 0x100000000 - (0x100000000 % length);
    do {
      crypto.getRandomValues(data);
    } while (data[0] >= limit);
    return data[0] % length;
  }
  return Math.floor(Math.random() * length);
}

export function generateExcuse(
  category: Category,
  tone: Tone,
  previousId?: string,
  entries: readonly Excuse[] = catalog,
  choose: (length: number) => number = randomIndex,
): Excuse {
  const safeCategory = categories.includes(category) ? category : "random";
  const safeTone = tones.includes(tone) ? tone : "ridiculous";
  let pool = entries.filter(
    (e) =>
      (safeCategory === "random" || e.category === safeCategory) &&
      e.tone === safeTone,
  );
  if (!pool.length)
    pool = entries.filter(
      (e) => safeCategory === "random" || e.category === safeCategory,
    );
  if (!pool.length) pool = [...entries];
  if (!pool.length) return initialExcuse;
  const alternatives = pool.filter((e) => e.id !== previousId);
  if (alternatives.length) pool = alternatives;
  const index = Math.abs(Math.floor(choose(pool.length))) % pool.length;
  return pool[Number.isFinite(index) ? index : 0];
}
