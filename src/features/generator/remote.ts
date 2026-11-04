import { generateExcuse } from "./engine";
import type { Excuse } from "../../types";

export const REMOTE_URL = "https://excuser-three.vercel.app/v1/excuse/funny";
// The legacy endpoint provides unfiltered "funny" results, never category/tone controls.
// Keep shared/saved content curated by accepting only safe plain sentences at this boundary.
const unsuitable =
  /\b(die[ds]?|dead|death|funeral|cancer|hospital|illness|emergency|suicid\w*|kill\w*|murder\w*|blood|sex\w*|porn\w*|fuck\w*|shit\w*|bitch\w*|bastard\w*|rape\w*|bomb\w*|police|stole|rob\w*|strangers|following|covid|sick|pregnan\w*|accident|terror\w*|racis\w*|slur\w*)\b/i;
export function parseRemote(value: unknown): Excuse | null {
  if (
    !Array.isArray(value) ||
    !value.length ||
    typeof value[0] !== "object" ||
    value[0] === null
  )
    return null;
  const { excuse } = value[0] as { excuse?: unknown };
  if (typeof excuse !== "string") return null;
  const text = excuse.trim();
  // Reject control characters as well as HTML-like input at the external boundary.
  if (
    text.length < 12 ||
    text.length > 350 ||
    /[<>]/.test(text) ||
    Array.from(text).some(
      (char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127,
    ) ||
    unsuitable.test(text)
  )
    return null;
  return {
    id: `remote.${encodeURIComponent(text)}`,
    text,
    category: "random",
    tone: "ridiculous",
    source: "remote",
  };
}

export async function generateOnline(
  enabled: boolean,
  previousId?: string,
  timeoutMs = 2500,
  fetcher: typeof fetch = fetch,
): Promise<Excuse> {
  const fallback = () => generateExcuse("random", "ridiculous", previousId);
  if (!enabled || globalThis.navigator?.onLine === false) return fallback();
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const request = async () => {
      const response = await fetcher(REMOTE_URL, {
        signal: controller.signal,
        credentials: "omit",
        referrerPolicy: "no-referrer",
      });
      if (!response.ok) return fallback();
      const parsed = parseRemote(await response.json());
      return parsed && parsed.id !== previousId ? parsed : fallback();
    };
    const deadline = new Promise<Excuse>((resolve) => {
      timer = setTimeout(() => {
        controller.abort();
        resolve(fallback());
      }, timeoutMs);
    });
    return await Promise.race([request(), deadline]);
  } catch {
    return fallback();
  } finally {
    clearTimeout(timer);
  }
}
