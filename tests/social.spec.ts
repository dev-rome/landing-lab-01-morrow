import { expect, test } from "@playwright/test";

const SITE = "https://landing-lab-01-morrow.vercel.app";

test("sharing the page shows the Morrow preview", async ({ page }) => {
  await page.goto("/");
  const property = (name: string) => page.locator(`meta[property="${name}"]`);

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}/`);
  await expect(property("og:url")).toHaveAttribute("content", `${SITE}/`);
  await expect(property("og:title")).toHaveAttribute("content", await page.title());
  await expect(property("og:description")).toHaveAttribute("content", /Paste your notes/);
  await expect(property("og:image")).toHaveAttribute("content", `${SITE}/social-preview.png`);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
});

test("preview image exists at the declared size", async ({ page }) => {
  await page.goto("/");
  const size = await page.evaluate(async () => {
    const image = new Image();
    image.src = "/social-preview.png";
    await image.decode();
    return [String(image.naturalWidth), String(image.naturalHeight)];
  });
  const declared = await Promise.all(
    ["width", "height"].map((side) =>
      page.locator(`meta[property="og:image:${side}"]`).getAttribute("content"),
    ),
  );
  expect(size).toEqual(declared);
});

test("the 404 page has no share tags", async ({ page }) => {
  await page.goto("/sign-in");
  await expect(page.locator('meta[property^="og:"], link[rel="canonical"]')).toHaveCount(0);
});
