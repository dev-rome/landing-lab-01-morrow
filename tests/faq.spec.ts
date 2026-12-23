import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { VIEWPORT_HEIGHT } from "./breakpoints";
import { WCAG_TAGS } from "./wcag";

const HEADING = "Questions founders ask first.";
const QUESTIONS = [
  "Do you train on my notes?",
  "How does Morrow decide what’s a priority?",
  "Which tools does it connect to?",
  "Can I cancel any time?",
];

const item = (page: Page, index: number) => page.locator("#faq details").nth(index);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("lists four questions with only the first open", async ({ page }) => {
  await expect(page.locator("#faq summary")).toHaveText(QUESTIONS);
  await expect(page.locator("#faq details[open]")).toHaveCount(1);
  await expect(item(page, 0).locator(".answer")).toBeVisible();
  await expect(item(page, 1).locator(".answer")).toBeHidden();
});

for (const key of ["Enter", "Space"]) {
  test(`${key} opens and closes a question`, async ({ page }) => {
    await item(page, 1).locator("summary").focus();
    await page.keyboard.press(key);
    await expect(item(page, 1).locator(".answer")).toBeVisible();
    await page.keyboard.press(key);
    await expect(item(page, 1).locator(".answer")).toBeHidden();
  });
}

test("keeps other answers open when one is opened", async ({ page }) => {
  await item(page, 2).locator("summary").click();
  await expect(item(page, 2).locator(".answer")).toBeVisible();
  await expect(item(page, 0).locator(".answer")).toBeVisible();
});

test("FAQ link in the header lands on the section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: VIEWPORT_HEIGHT });
  await page.getByRole("banner").getByRole("link", { name: "FAQ", exact: true }).click();
  await expect(page).toHaveURL(/#faq$/);
  await expect(page.getByRole("heading", { name: HEADING })).toBeInViewport({ ratio: 1 });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("opens at full height without animating", async ({ page }) => {
    const heights = await item(page, 1).evaluate(async (el: HTMLDetailsElement) => {
      el.open = true;
      const first = el.offsetHeight;
      await new Promise((resolve) => setTimeout(resolve, 400));
      return { first, settled: el.offsetHeight };
    });
    expect(heights.first).toBe(heights.settled);
  });

  test("has no accessibility violations with every answer open", async ({ page }) => {
    await page
      .locator("#faq details")
      .evaluateAll((all: HTMLDetailsElement[]) => all.forEach((el) => (el.open = true)));
    const results = await new AxeBuilder({ page }).include("#faq").withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
