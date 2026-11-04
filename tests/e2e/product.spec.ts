import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";

test("generate, save, persist, share and clear history", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Generate my excuse" }).click();
  await page.getByRole("button", { name: "Technology", exact: true }).click();
  await page.getByRole("button", { name: "Corporate", exact: true }).click();
  await page.getByRole("button", { name: "Generate another" }).click();
  const first = await page.locator("blockquote").innerText();
  await page.getByRole("button", { name: "Generate another" }).click();
  await expect(page.locator("blockquote")).not.toHaveText(first);
  const text = await page.locator("blockquote").innerText();
  await page.getByRole("button", { name: "Save to favorites" }).click();
  await expect(page.locator(".saved-card")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Copy excuse", exact: true })
    .first()
    .click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(text);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".saved-card")).toHaveCount(1);
  const id = await page.evaluate(
    () => JSON.parse(localStorage.getItem("eg3000:v1")!).favorites[0].excuse.id,
  );
  await page.goto("/?e=" + encodeURIComponent(id));
  await expect(page.locator("blockquote")).toHaveText(text);
  await page.getByRole("button", { name: /Recent history/ }).click();
  await page
    .getByRole("button", { name: "Clear history", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Clear history", exact: true })
    .click();
  await expect(
    page.getByText("Your questionable paper trail starts here."),
  ).toBeVisible();
  await page.getByRole("button", { name: /Favorites/ }).click();
  await expect(page.locator(".saved-card")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("keyboard navigation, modal focus, story navigation and legendary code", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to the generator" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Meetings", exact: true }).focus();
  await page.keyboard.press("Space");
  await expect(
    page.getByRole("button", { name: "Meetings", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Manage local data" }).click();
  await expect(
    page.getByRole("button", { name: "Keep my data" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Manage local data" }),
  ).toBeFocused();
  await page.getByRole("link", { name: "The Story" }).click();
  await expect(
    page.getByRole("heading", { name: "Built in a hackathon. Won the room." }),
  ).toBeInViewport();
  for (const key of [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a",
  ])
    await page.keyboard.press(key);
  await expect(page.locator("blockquote")).toContainText(
    "professional development",
  );
  await expect(page.locator(".result-top")).toContainText("LEGENDARY");
});

test("responsive layouts, reduced motion, and WCAG automated checks", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(
      page.getByRole("button", { name: "Generate another" }),
    ).toBeVisible();
  }
  expect(
    await page
      .locator(".result-content")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  for (const theme of ["light", "dark"]) {
    if (theme === "dark")
      await page.getByRole("button", { name: "Switch to dark theme" }).click();
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    }
  }
});

test("invalid shares, blocked storage, and optional API timeout remain usable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error("blocked");
    };
  });
  await page.goto("/?e=invalid");
  await expect(
    page.getByRole("status").filter({ hasText: "share link is invalid" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Generate another" }).click();
  await expect(page.getByText(/Browser storage is unavailable/)).toBeVisible();
  await page.getByText("Optional online surprise", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Try an online surprise" }),
  ).toBeDisabled();
  await page
    .getByRole("checkbox", { name: "Allow requests to the Excuser service" })
    .check();
  await page.route("https://excuser-three.vercel.app/**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 3200));
    await route.abort();
  });
  await page.getByRole("button", { name: "Try an online surprise" }).click();
  await expect(
    page.getByRole("button", { name: "Try an online surprise" }),
  ).toBeEnabled({ timeout: 5000 });
  await expect(page.locator(".result-tags")).not.toContainText(
    "ONLINE SURPRISE",
  );
  await page.getByRole("button", { name: "Generate another" }).click();
  await expect(page.locator("blockquote")).not.toBeEmpty();
});

test("PNG card downloads without an external service", async ({ page }) => {
  await page.goto("/");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download share card" }).click();
  expect((await download).suggestedFilename()).toBe(
    "a-perfectly-good-excuse.png",
  );
});

test("production CSP, online opt-in, and loaded offline use", async ({
  page,
  context,
}) => {
  const headers = await readFile(
    new URL("../../dist/_headers", import.meta.url),
    "utf8",
  );
  const csp = headers.match(/Content-Security-Policy: (.+)/)![1];
  const violations: string[] = [];
  let externalRequests = 0;
  page.on("console", (msg) => {
    if (/Content Security Policy|Refused to/.test(msg.text()))
      violations.push(msg.text());
  });
  page.on("request", (req) => {
    if (req.url().startsWith("https://excuser-three.vercel.app"))
      externalRequests++;
  });
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() !== "document") return route.continue();
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: {
        ...response.headers(),
        "content-security-policy": csp.replace(
          "; upgrade-insecure-requests",
          "",
        ),
      },
    });
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole("button", { name: "Generate another" }).click();
  expect(externalRequests).toBe(0);
  await context.setOffline(true);
  const before = await page.locator("blockquote").innerText();
  await page.getByRole("button", { name: "Generate another" }).click();
  await expect(page.locator("blockquote")).not.toHaveText(before);
  await page.getByRole("button", { name: "Save to favorites" }).click();
  await expect(page.locator(".saved-card")).toHaveCount(1);
  expect(violations).toEqual([]);
});
