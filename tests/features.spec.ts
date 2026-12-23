import { expect, test, type Locator } from "@playwright/test";

const SECTION = "An AI you can argue with, because it shows its working.";

const computed = (locator: Locator, property: string) =>
  locator.evaluateAll(
    (elements, name) => elements.map((el) => getComputedStyle(el).getPropertyValue(name)),
    property,
  );

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("explains four features with sourced reasons and supported tools", async ({ page }) => {
  const section = page.getByRole("region", { name: SECTION });
  await expect(section.getByRole("heading", { level: 3 })).toHaveText([
    "Every pick comes with a why.",
    "Ranks by impact, not volume.",
    "Plans around real calendars.",
    "Hands off to the tools you use.",
  ]);
  await expect(section.locator(".reason")).toHaveText([
    /Blocks 3 paying customers\s+from #support/,
    /Due Friday\s+from the investor email thread/,
    /Biggest day-2 drop-off\s+from growth sync notes/,
  ]);
  await expect(section.locator(".tool")).toHaveText([
    "Linear",
    "Notion",
    "Slack",
    "Google Calendar",
  ]);
});

test("Features link in the header lands on the section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("banner").getByRole("link", { name: "Features", exact: true }).click();
  await expect(page).toHaveURL(/#features$/);
  await expect(page.getByRole("heading", { name: SECTION })).toBeInViewport({ ratio: 1 });
});

test("highlights and calendar blocks finish as the cards scroll in", async ({ page }) => {
  const supported = await page.evaluate(() => CSS.supports("animation-timeline: view()"));
  test.skip(!supported, "View timelines not supported in this browser build");

  const marks = page.locator("#features mark");
  const blocks = page.locator("#features .block");
  const hiddenRight = async () =>
    (await computed(blocks, "clip-path")).map((clip) => / 100%/.test(clip));

  await expect.poll(() => computed(marks, "background-size")).toEqual(Array(3).fill("0% 100%"));
  await expect.poll(hiddenRight).toEqual(Array(4).fill(true));

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

  await expect.poll(() => computed(marks, "background-size")).toEqual(Array(3).fill("100% 100%"));
  await expect.poll(hiddenRight).toEqual(Array(4).fill(false));
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("shows highlights and calendar blocks straight away", async ({ page }) => {
    expect(await computed(page.locator("#features mark"), "background-size")).toEqual(
      Array(3).fill("100% 100%"),
    );
    expect(await computed(page.locator("#features .block"), "clip-path")).toEqual(
      Array(4).fill("none"),
    );
  });
});
