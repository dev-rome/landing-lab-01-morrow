import { expect, test, type Page } from "@playwright/test";
import { VIEWPORT_HEIGHT } from "./breakpoints";

const HEADING = "Start free. Pay when the team grows.";
const MARKER = "rgb(247, 215, 74)";

const tier = (page: Page, name: string) =>
  page
    .getByRole("region", { name: HEADING })
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name, exact: true }) });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("Free plan shows its price, features and button", async ({ page }) => {
  const free = tier(page, "Free");
  await expect(free).toContainText("$0");
  await expect(free.getByRole("listitem")).toHaveText([
    "Up to 3 seats",
    "30 plans a month",
    "Every note type",
  ]);
  await expect(free.getByRole("link", { name: "Start free" })).toHaveAttribute("href", "/#start");
});

test("Team plan shows its price, features and button", async ({ page }) => {
  const team = tier(page, "Team");
  await expect(team).toContainText("$12 per seat per month");
  await expect(team.getByRole("listitem")).toHaveText([
    "Unlimited plans",
    "Calendar-aware scheduling",
    "Linear, Notion and Slack hand-off",
    "Team-wide priorities view",
  ]);
  await expect(team.getByRole("link", { name: "Try Team free for 14 days" })).toHaveAttribute(
    "href",
    "/#start",
  );
});

test("Pricing link in the header lands on the section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: VIEWPORT_HEIGHT });
  await page.getByRole("banner").getByRole("link", { name: "Pricing", exact: true }).click();
  await expect(page).toHaveURL(/#pricing$/);
  await expect(page.getByRole("heading", { name: HEADING })).toBeInViewport({ ratio: 1 });
});

test("keyboard focus on the dark card uses the marker colour", async ({ page }) => {
  const button = tier(page, "Team").getByRole("link");
  await button.focus();
  await expect(button).toHaveCSS("outline-color", MARKER);
  await expect(button).toHaveCSS("outline-style", "solid");
});

test.describe("side by side", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  for (const width of [768, 1024, 1440]) {
    test(`plan buttons line up at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
      // Measured together: WebKit keeps reflowing the page above for a moment after a resize.
      const [free, team] = await page.locator("#pricing .button").evaluateAll((buttons) =>
        buttons.map((button) => {
          const { x, y } = button.getBoundingClientRect();
          return { x, y };
        }),
      );
      expect(team.x).toBeGreaterThan(free.x);
      expect(Math.abs(team.y - free.y)).toBeLessThan(1);
    });
  }
});
