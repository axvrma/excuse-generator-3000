import { describe, expect, it, vi } from "vitest";
import { catalog, initialExcuse } from "../src/data/catalog";
import { generateExcuse, randomIndex } from "../src/features/generator/engine";
import { generateOnline, parseRemote } from "../src/features/generator/remote";
import { categories, tones, type Category, type Tone } from "../src/types";

describe("curated engine", () => {
  it("has 4,800 unique, stable catalog IDs and texts", () => {
    expect(catalog).toHaveLength(4800);
    expect(new Set(catalog.map((e) => e.id)).size).toBe(catalog.length);
    expect(new Set(catalog.map((e) => e.text)).size).toBe(catalog.length);
  });
  for (const category of categories)
    for (const tone of tones) {
      it(`honors ${category} / ${tone}`, () => {
        const result = generateExcuse(category, tone);
        expect(result.tone).toBe(tone);
        if (category !== "random") expect(result.category).toBe(category);
        expect(result.source).toBe("local");
      });
    }
  it("avoids the previous result even with a deterministic picker", () => {
    const first = generateExcuse(
      "work",
      "ridiculous",
      undefined,
      catalog,
      () => 0,
    );
    expect(
      generateExcuse("work", "ridiculous", first.id, catalog, () => 0).id,
    ).not.toBe(first.id);
  });
  it("handles a singleton, missing combination, and empty catalog", () => {
    expect(
      generateExcuse("family", "believable", initialExcuse.id, [initialExcuse]),
    ).toBe(initialExcuse);
    expect(generateExcuse("work", "ridiculous", undefined, [])).toBe(
      initialExcuse,
    );
  });
  it("normalizes unexpected inputs and invalid random output", () => {
    expect(generateExcuse("oops" as Category, "oops" as Tone).tone).toBe(
      "ridiculous",
    );
    expect(
      generateExcuse("work", "ridiculous", undefined, catalog, () => NaN),
    ).toBeDefined();
    expect(randomIndex(0)).toBe(0);
    for (let i = 0; i < 50; i++) expect(randomIndex(5)).toBeLessThan(5);
  });
});

describe("legacy API boundary", () => {
  it("validates a safe response without claiming category support", () => {
    expect(
      parseRemote([{ excuse: "My keyboard has requested a little time off." }]),
    ).toMatchObject({ category: "random", source: "remote" });
  });
  it.each([
    null,
    [],
    {},
    [{ excuse: 3 }],
    [{ excuse: "hi" }],
    [{ excuse: "<img src=x onerror=alert(1)>" }],
    [{ excuse: "I was delayed by a hospital emergency." }],
  ])("rejects malformed or unsuitable response %j", (value) => {
    expect(parseRemote(value)).toBeNull();
  });
  it("never requests when disabled or offline", async () => {
    const fetcher = vi.fn();
    expect((await generateOnline(false, undefined, 100, fetcher)).source).toBe(
      "local",
    );
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    expect((await generateOnline(true, undefined, 100, fetcher)).source).toBe(
      "local",
    );
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("falls back for network failure, non-OK response, and invalid JSON shape", async () => {
    const failures = [
      vi.fn().mockRejectedValue(new Error("offline")),
      vi.fn().mockResolvedValue({ ok: false }),
      vi
        .fn()
        .mockResolvedValue({ ok: true, json: async () => ({ bad: true }) }),
    ];
    for (const fetcher of failures)
      expect((await generateOnline(true, undefined, 100, fetcher)).source).toBe(
        "local",
      );
  });
  it("times out even when a fetch implementation ignores abort", async () => {
    vi.useFakeTimers();
    const fetcher = vi.fn().mockImplementation(() => new Promise(() => {}));
    const result = generateOnline(true, undefined, 50, fetcher);
    await vi.advanceTimersByTimeAsync(51);
    expect((await result).source).toBe("local");
    expect(fetcher.mock.calls[0][1].signal.aborted).toBe(true);
  });
  it("accepts safe remote text and prevents immediate remote repeats", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { excuse: "My keyboard has requested a little time off." },
      ],
    });
    const first = await generateOnline(true, undefined, 100, fetcher);
    expect(first.source).toBe("remote");
    expect((await generateOnline(true, first.id, 100, fetcher)).source).toBe(
      "local",
    );
  });
});

it("uses standard random selection when crypto is unavailable", () => {
  vi.stubGlobal("crypto", undefined);
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  expect(randomIndex(10)).toBe(5);
  vi.unstubAllGlobals();
});
