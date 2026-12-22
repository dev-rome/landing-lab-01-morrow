import { expect, test, type Page } from "@playwright/test";

const highlight = (page: Page) =>
  page.locator(".proof mark").evaluate((el) => getComputedStyle(el).backgroundSize);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("shows three attributed quotes and says they are fictional", async ({ page }) => {
  const section = page.getByRole("region", { name: "What teams say" });
  const quotes = section.getByRole("figure");
  await expect(quotes).toHaveCount(3);
  await expect(quotes.nth(0)).toContainText("three, and everyone knows why.");
  await expect(quotes.nth(0)).toContainText("Priya Raman");
  await expect(quotes.nth(1)).toContainText("Dev lead");
  await expect(quotes.nth(2)).toContainText("Solo founder");
  await expect(section.getByText("These customers and quotes are fictional.")).toBeVisible();
});

test("highlighter sweeps once the quote is on screen", async ({ page }) => {
  const supported = await page.evaluate(() => CSS.supports("animation-timeline: view()"));
  test.skip(!supported, "View timelines not supported in this browser build");

  await expect.poll(() => highlight(page)).toBe("0% 100%");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => highlight(page)).toBe("100% 100%");
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("shows the highlight straight away", async ({ page }) => {
    expect(await highlight(page)).toBe("100% 100%");
  });
});
