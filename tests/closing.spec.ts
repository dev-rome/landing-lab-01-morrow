import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { WCAG_TAGS } from "./wcag";

const HEADING = "Tomorrow starts with what you wrote today.";
const INK = "rgb(27, 26, 23)";
const MARKER = "rgb(247, 215, 74)";

const closing = (page: Page) => page.getByRole("region", { name: HEADING });

test.describe("closing band", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  for (const name of ["Try it free", "Start free", "Try Team free for 14 days"]) {
    test(`"${name}" lands on the closing form`, async ({ page }) => {
      await page.getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(/#start$/);
      await expect(closing(page).getByLabel("Paste your notes")).toBeInViewport();
    });
  }

  test("submitting explains the concept and keeps the notes on the page", async ({ page }) => {
    const status = closing(page).getByRole("status");
    await expect(status.getByText("Morrow is a concept")).toBeHidden();

    await closing(page).getByLabel("Paste your notes").fill("CSV export broken again");
    await closing(page).getByRole("button", { name: "Plan my tomorrow" }).click();

    await expect(status).toContainText("your notes stayed on this page");
    await expect(status.getByRole("link", { name: "Talk to Dev Rome Solutions" })).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test("an empty submit shows no message", async ({ page }) => {
    await closing(page).getByRole("button", { name: "Plan my tomorrow" }).click();
    await expect(page.getByText("your notes stayed on this page")).toBeHidden();
  });

  test("typed notes and the focus ring are readable on the dark band", async ({ page }) => {
    const field = closing(page).getByLabel("Paste your notes");
    await field.focus();
    await expect(field).toHaveCSS("color", INK);
    await expect(closing(page).locator(".notes-field")).toHaveCSS("outline-color", MARKER);
  });

  test("highlighter finishes by the end of the page", async ({ page }) => {
    const supported = await page.evaluate(() => CSS.supports("animation-timeline: view()"));
    test.skip(!supported, "View timelines not supported in this browser build");

    const mark = closing(page).locator("mark");
    await expect(mark).toHaveCSS("background-size", "0% 100%");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(mark).toHaveCSS("background-size", "100% 100%");
  });

  test("every section link on the page has a target", async ({ page }) => {
    const missing = await page
      .locator('a[href*="#"]')
      .evaluateAll((links: HTMLAnchorElement[]) =>
        links.filter((link) => !document.querySelector(link.hash)).map((link) => link.hash),
      );
    expect(missing).toEqual([]);
  });
});

test.describe("404 page", () => {
  test("Sign in explains itself and links home", async ({ page }) => {
    const response = await page.goto("/sign-in");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "This page isn’t on the plan.",
    );

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);

    await page.getByRole("link", { name: "Back to the homepage" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("section links lead back to the homepage sections", async ({ page }) => {
    await page.goto("/sign-in");
    await page.getByRole("navigation", { name: "Footer" }).getByText("Pricing").click();
    await expect(page).toHaveURL(/\/#pricing$/);
    await expect(page.locator("#pricing")).toBeInViewport();
  });
});
