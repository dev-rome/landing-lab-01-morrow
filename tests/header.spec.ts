import { expect, test, type Page } from "@playwright/test";
import { VIEWPORT_HEIGHT } from "./breakpoints";

// WebKit follows macOS: Tab skips links unless Option is held.
const tabKey = (browserName: string) => (browserName === "webkit" ? "Alt+Tab" : "Tab");

const DESKTOP = { width: 1440, height: VIEWPORT_HEIGHT };
const MOBILE = { width: 360, height: VIEWPORT_HEIGHT };

const backdropOpacity = (page: Page) =>
  page.evaluate(
    () => getComputedStyle(document.querySelector(".site-header")!, "::before").opacity,
  );

const makeScrollable = (page: Page) =>
  page.addStyleTag({ content: "main { min-block-size: 300vh; }" });

test.describe("header on desktop", () => {
  test.use({ viewport: DESKTOP });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("tabs through skip link, logo, nav and call to action in order", async ({
    page,
    browserName,
  }) => {
    const expected = [
      "Skip to content",
      "Morrow",
      "How it works",
      "Features",
      "Pricing",
      "FAQ",
      "Sign in",
      "Try it free",
    ];
    for (const name of expected) {
      await page.keyboard.press(tabKey(browserName));
      await expect(page.locator(":focus")).toHaveAccessibleName(name);
    }
  });

  test("skip link becomes visible on focus and jumps to main content", async ({
    page,
    browserName,
  }) => {
    const skip = page.getByRole("link", { name: "Skip to content" });
    await page.keyboard.press(tabKey(browserName));
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("shows the nav inline without a menu button", async ({ page }) => {
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
  });

  test("fades in the header backdrop as the page scrolls", async ({ page }) => {
    const supported = await page.evaluate(() => CSS.supports("animation-timeline: scroll()"));
    test.skip(!supported, "Scroll-driven animations not supported in this browser build");

    await makeScrollable(page);
    await expect.poll(() => backdropOpacity(page)).toBe("0");
    await page.evaluate(() => window.scrollTo(0, 200));
    await expect.poll(() => backdropOpacity(page)).toBe("1");
  });

  test("shows the finished header state with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await makeScrollable(page);
    await expect.poll(() => backdropOpacity(page)).toBe("1");
  });
});

test.describe("header on mobile", () => {
  test.use({ viewport: MOBILE });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("keeps the call to action visible and the nav behind a menu", async ({ page }) => {
    await expect(page.getByRole("link", { name: "Try it free" })).toBeVisible();
    await expect(page.getByRole("banner").getByRole("link", { name: "Pricing" })).toBeHidden();
  });

  test("opens with the keyboard and closes with Escape, returning focus", async ({ page }) => {
    const menuButton = page.getByRole("button", { name: "Menu" });
    await menuButton.focus();
    await page.keyboard.press("Enter");

    await expect(page.getByRole("banner").getByRole("link", { name: "Pricing" })).toBeVisible();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Escape");
    await expect(page.getByRole("banner").getByRole("link", { name: "Pricing" })).toBeHidden();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(menuButton).toBeFocused();
  });

  test("closes after a menu link is followed", async ({ page }) => {
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("banner").getByRole("link", { name: "Pricing" }).click();

    await expect(page).toHaveURL(/#pricing$/);
    await expect(page.getByRole("banner").getByRole("link", { name: "Pricing" })).toBeHidden();
  });
});
