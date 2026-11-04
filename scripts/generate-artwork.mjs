// Reproducible, first-party SVG to PNG conversion. Run after `npx playwright install chromium`.
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { URL } from "node:url";
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const [source, target, width, height] of [
  ["og.svg", "og.png", 1200, 630],
  ["favicon.svg", "apple-touch-icon.png", 180, 180],
  ["favicon.svg", "icon-192.png", 192, 192],
  ["favicon.svg", "icon-512.png", 512, 512],
]) {
  await page.setViewportSize({ width, height });
  const svg = await readFile(
    new URL(`../public/${source}`, import.meta.url),
    "utf8",
  );
  await page.setContent(
    `<style>html,body{margin:0}svg{display:block;width:${width}px;height:${height}px}</style>${svg}`,
  );
  await page.screenshot({
    path: new URL(`../public/${target}`, import.meta.url).pathname,
    omitBackground: true,
  });
}
await browser.close();
