import { expect, test } from "@playwright/test";

const INK = "rgb(27, 26, 23)";
const PAPER = "rgb(246, 243, 236)";

test.describe("design foundations", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("loads the serif and sans web fonts", async ({ page }) => {
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((font) => font.status === "loaded").map((f) => f.family);
    });
    expect(loaded.some((family) => family.startsWith("Newsreader"))).toBe(true);
    expect(loaded.some((family) => family.startsWith("Geist"))).toBe(true);
  });

  test("applies the token colours and font families", async ({ page }) => {
    const body = page.locator("body");
    await expect(body).toHaveCSS("color", INK);
    await expect(body).toHaveCSS("background-color", PAPER);
    await expect(body).toHaveCSS("font-family", /^Geist/);
    await expect(page.locator("h1")).toHaveCSS("font-family", /^Newsreader/);
  });
});
