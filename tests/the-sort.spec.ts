import { expect, test, type Page } from "@playwright/test";

const opacity = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => getComputedStyle(el).opacity);

const scrollThroughSort = (page: Page, progress: number) =>
  page.evaluate((fraction) => {
    const section = document.getElementById("how")!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + (section.offsetHeight - window.innerHeight) * fraction);
  }, progress);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("Plan my tomorrow moves focus to How it works", async ({ page }) => {
  const hero = page.getByRole("region", { name: "You wrote it all down." });
  await hero.getByLabel("Paste your notes").fill("CSV export broken again");
  await hero.getByRole("button", { name: "Plan my tomorrow" }).click();

  const section = page.getByRole("region", { name: "From pile to plan in one scroll." });
  await expect(section).toBeFocused();
  await expect(section).toBeInViewport();
});

test("explains three steps and ends in a three-item plan", async ({ page }) => {
  const section = page.locator("#how");
  await expect(section.locator(".steps > li")).toHaveCount(3);
  await expect(section.getByRole("listitem").filter({ hasText: "Why:" })).toHaveCount(3);
});

test("turns the pile into the plan as the page scrolls", async ({ page }) => {
  const supported = await page.evaluate(() => CSS.supports("animation-timeline: view()"));
  test.skip(!supported, "View timelines not supported in this browser build");

  await scrollThroughSort(page, 0);
  await expect.poll(() => opacity(page, "#how .pile")).toBe("1");
  await expect.poll(() => opacity(page, "#how .plan-slot")).toBe("0");

  await scrollThroughSort(page, 1);
  await expect.poll(() => opacity(page, "#how .pile")).toBe("0");
  await expect.poll(() => opacity(page, "#how .plan-slot")).toBe("1");
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("shows the finished plan without the long scroll", async ({ page }) => {
    const section = page.locator("#how");
    await expect(section.locator(".pile")).toBeHidden();
    await expect(section.getByText("Fix CSV export")).toBeVisible();

    const { height, viewport } = await section.evaluate((el: HTMLElement) => ({
      height: el.offsetHeight,
      viewport: window.innerHeight,
    }));
    expect(height).toBeLessThan(viewport * 1.5);
  });
});
