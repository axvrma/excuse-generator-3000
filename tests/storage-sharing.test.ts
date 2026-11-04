import { describe, it, expect, vi } from "vitest";
import { initialExcuse, catalog } from "../src/data/catalog";
import {
  addHistory,
  emptyData,
  readData,
  removeData,
  STORAGE_KEY,
  toggleFavorite,
  writeData,
} from "../src/lib/storage";
import {
  copyText,
  decodeShare,
  shareExcuse,
  shareUrl,
} from "../src/lib/sharing";

describe("local collection", () => {
  it("saves, removes, deduplicates and persists favorites", () => {
    const saved = toggleFavorite(emptyData(), initialExcuse);
    expect(saved.favorites).toHaveLength(1);
    expect(writeData(saved)).toBe(true);
    expect(readData().favorites[0].excuse.id).toBe(initialExcuse.id);
    expect(toggleFavorite(saved, initialExcuse).favorites).toHaveLength(0);
  });
  it("limits history and moves duplicate entries to the front", () => {
    let data = emptyData();
    for (const excuse of catalog.slice(0, 40)) data = addHistory(data, excuse);
    expect(data.history).toHaveLength(30);
    data = addHistory(data, data.history[5].excuse);
    expect(data.history).toHaveLength(30);
    expect(new Set(data.history.map((e) => e.excuse.id)).size).toBe(30);
  });
  it("recovers corrupt storage and unknown schema versions", () => {
    for (const input of ["{oops", "null", "42", '{"version":9}']) {
      localStorage.setItem(STORAGE_KEY, input);
      expect(readData()).toEqual(emptyData());
    }
  });
  it("revalidates entries, deduplicates, and rejects injected text", () => {
    const good = {
      excuse: { ...initialExcuse, text: "<script>bad</script>" },
      createdAt: 1,
      savedAt: 1,
    };
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        favorites: [good, good, { excuse: { id: "fake" }, createdAt: 1 }],
        history: [null],
        online: "true",
        theme: "broken",
      }),
    );
    const data = readData();
    expect(data.favorites).toHaveLength(1);
    expect(data.favorites[0].excuse.text).toBe(initialExcuse.text);
    expect(data.history).toHaveLength(0);
    expect(data.online).toBe(false);
    expect(data.theme).toBe("system");
  });
  it("survives disabled storage and quota errors", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("disabled");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("disabled");
    });
    expect(readData()).toEqual(emptyData());
    expect(writeData(emptyData())).toBe(false);
    expect(removeData()).toBe(false);
  });
});

describe("sharing", () => {
  it("round-trips stable local IDs without raw text or unrelated query data", () => {
    const url = shareUrl(
      initialExcuse,
      "https://example.com/?private=stuff#story",
    );
    expect(url).not.toContain("private");
    expect(url).not.toContain("text=");
    expect(decodeShare(url).excuse).toEqual(initialExcuse);
  });
  it("round-trips safe external text with URL encoding", () => {
    const excuse = {
      ...initialExcuse,
      source: "remote" as const,
      id: "remote.1",
      text: "My keyboard & mouse are negotiating their next coffee break.",
    };
    expect(
      decodeShare(shareUrl(excuse, "https://example.com")).excuse?.text,
    ).toBe(excuse.text);
  });
  it.each([
    "not-a-url",
    "javascript:alert(1)?e=legendary.1",
    "https://example.com/?e=unknown",
    "https://example.com/?e=",
    "https://example.com/?text=%3Cscript%3Ebad%3C/script%3E",
  ])("rejects invalid link %s", (value) => {
    expect(decodeShare(value).invalid).toBe(true);
  });
  it("copies with the native clipboard API", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    expect(await copyText("a useful excuse")).toBe(true);
    expect(writeText).toHaveBeenCalledWith("a useful excuse");
    vi.unstubAllGlobals();
  });
  it("gracefully returns a manual-copy fallback without browser APIs", async () => {
    vi.stubGlobal("navigator", {});
    expect(await copyText("hello")).toBe(false);
    expect(await shareExcuse(initialExcuse)).toBe("manual");
    expect(document.querySelector("textarea")).toBeNull();
    vi.unstubAllGlobals();
  });
  it("does not copy when native share is cancelled", async () => {
    vi.stubGlobal("navigator", {
      share: vi
        .fn()
        .mockRejectedValue(new DOMException("Cancelled", "AbortError")),
    });
    expect(await shareExcuse(initialExcuse)).toBe("cancelled");
    vi.unstubAllGlobals();
  });
  it("falls back to copying a link when native share is unsupported", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    expect(await shareExcuse(initialExcuse)).toBe("copied");
    expect(writeText.mock.calls[0][0]).toContain("?e=");
    vi.unstubAllGlobals();
  });
});

describe("native sharing outcomes", () => {
  it("shares the displayed text and stable link through the native API", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { share });
    expect(await shareExcuse(initialExcuse)).toBe("shared");
    expect(share).toHaveBeenCalledWith(
      expect.objectContaining({
        text: initialExcuse.text,
        url: expect.stringContaining("?e="),
      }),
    );
    vi.unstubAllGlobals();
  });
  it("copies a link after an unexpected native-share failure", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", {
      share: vi.fn().mockRejectedValue(new Error("unsupported destination")),
      clipboard: { writeText },
    });
    expect(await shareExcuse(initialExcuse)).toBe("copied");
    expect(writeText).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
