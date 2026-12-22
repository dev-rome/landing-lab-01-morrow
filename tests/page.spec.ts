import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { BREAKPOINTS, VIEWPORT_HEIGHT } from "./breakpoints";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.describe("page shell", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has a language, title and exactly one h1", async ({ page }) => {
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle(/Morrow/);
    await expect(page.locator("h1")).toHaveCount(1);
  });

  test("has no automatically detectable WCAG A/AA violations", async ({ page }) => {
    // Contrast is only meaningful once load animations have settled; scroll-driven ones never finish.
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation.timeline === document.timeline)
          .map((animation) => animation.finished),
      ),
    );
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });

  for (const width of BREAKPOINTS) {
    test(`does not scroll horizontally at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
