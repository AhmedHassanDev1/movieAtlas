import { expect, test } from "./support/test";

test("home renders without horizontal scrolling or page errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/en");
  // content must be on the first screen (guards against a blank full-height hero)
  await expect(page.locator('a[href*="/en/title/"]').first()).toBeInViewport();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});

test("title details open from the home page", async ({ page }) => {
  await page.goto("/en");
  const href = await page.locator('a[href*="/en/title/"]').first().getAttribute("href");
  await page.goto(href!);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("search finds a title and handles no results", async ({ page }) => {
  await page.goto("/en/search?q=avengers");
  await expect(page.locator('a[href*="/en/title/"]').first()).toBeVisible();
  // a stop word on its own must still match titles
  await page.goto("/en/search?q=the");
  await expect(page.locator('a[href*="/en/title/"]').first()).toBeVisible();
  await page.goto("/en/search?q=zzzzqqqqxxxx");
  await expect(page.getByRole("link", { name: "Popular movies" })).toHaveAttribute("href", "/en/movies/popular");
});

test("unknown route shows the not-found page", async ({ page }) => {
  const res = await page.goto("/en/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
});
