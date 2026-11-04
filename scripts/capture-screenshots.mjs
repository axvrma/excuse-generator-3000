import { chromium } from "@playwright/test";
import { URL } from "node:url";
import process from "node:process";

// Start `npm run preview -- --port 4388` first, or pass another local preview URL.
const base = new URL(process.argv[2] || "http://127.0.0.1:4388/");
const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: "reduce" });
for (const [name, width, height] of [
  ["desktop", 1440, 1000],
  ["mobile", 390, 844],
]) {
  await page.setViewportSize({ width, height });
  await page.goto(base.href);
  await page.evaluate(() => globalThis.document.fonts.ready);
  await page.screenshot({
    path: new URL(`../docs/${name}.png`, import.meta.url).pathname,
    fullPage: true,
  });
}
await page.setViewportSize({ width: 1440, height: 1000 });
await page.goto(base.href);
await page.getByRole("button", { name: "Switch to dark theme" }).click();
await page.evaluate(() => globalThis.document.fonts.ready);
await page.screenshot({
  path: new URL("../docs/dark.png", import.meta.url).pathname,
  fullPage: true,
});
await browser.close();
