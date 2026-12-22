import { expect, test } from "@playwright/test";

const SECTION = "Bring the mess. Morrow reads it.";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("lists the five kinds of notes Morrow reads", async ({ page }) => {
  const list = page.getByRole("region", { name: SECTION }).getByRole("list");
  await expect(list.getByRole("listitem")).toHaveText([
    "Meeting notes",
    "Slack threads",
    "Email",
    "Docs",
    "Voice memos",
  ]);
  await expect(list.locator("svg[aria-hidden='true']")).toHaveCount(5);
});

test("titles fade up as they enter the screen", async ({ page }) => {
  const supported = await page.evaluate(() => CSS.supports("animation-timeline: view()"));
  test.skip(!supported, "View timelines not supported in this browser build");

  const heading = page.getByRole("region", { name: SECTION }).locator(".reveal").first();
  const opacity = () => heading.evaluate((el) => getComputedStyle(el).opacity);

  await expect.poll(opacity).toBe("0");
  await heading.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect.poll(opacity).toBe("1");
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("shows every title straight away", async ({ page }) => {
    const reveals = page.locator(".reveal");
    for (const reveal of await reveals.all()) {
      expect(await reveal.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    }
  });
});
