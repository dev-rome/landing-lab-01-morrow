import { expect, test, type Page } from "@playwright/test";

const hero = (page: Page) => page.getByRole("region", { name: "You wrote it all down." });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("headline is fully visible on first paint", async ({ page }) => {
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("You wrote it all down. Morrow decides what’s next.");
  expect(await heading.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
});

test("notes field has a visible label", async ({ page }) => {
  await expect(hero(page).getByLabel("Paste your notes")).toBeVisible();
});

test("an empty submit is blocked by validation", async ({ page }) => {
  await hero(page).getByRole("button", { name: "Plan my tomorrow" }).click();
  const field = hero(page).getByLabel("Paste your notes");
  expect(await field.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
  await expect(page).toHaveURL(/\/$/);
});

test("submitting keeps the notes out of the URL", async ({ page }) => {
  await hero(page).getByLabel("Paste your notes").fill("CSV export broken again");
  await hero(page).getByRole("button", { name: "Plan my tomorrow" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("example plan is an ordered list of three priorities", async ({ page }) => {
  const plan = page.getByRole("figure").getByRole("listitem").filter({ hasText: "Why:" });
  await expect(plan).toHaveCount(3);
  await expect(plan.first()).toContainText("Fix CSV export");
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("shows the finished hero without animating", async ({ page }) => {
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});
