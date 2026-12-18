import type { Page } from "@playwright/test";
import { expect, test } from "./support/test";
import { login, myId, someTitle, uniqueIp } from "./support/helpers";

// Each browser project uses its own title so parallel runs cannot undo each other.
test.describe.serial("ratings and watchlist", () => {
  test.beforeEach(({ context }) => uniqueIp(context));

  const hero = (page: Page) => page.locator("section").first();
  // buttons change optimistically, so wait for the server before navigating away
  const saved = async (page: Page, list: "watchlist" | "watched", click: () => Promise<void>) => {
    const response = page.waitForResponse((r) => r.url().endsWith(`/${list}`) && r.request().method() !== "GET" && r.url().includes("/api/title/"));
    await click();
    expect((await response).ok()).toBeTruthy();
  };

  test("guests are sent to sign in", async ({ page }) => {
    const title = await someTitle(page.request, 0);
    await page.goto(`/en/title/${title.id}`);
    await hero(page).getByRole("button", { name: "Add to watch list" }).click();
    await expect(page).toHaveURL(/\/en\/login/);
  });

  test("rate, change and remove a rating", async ({ page }, info) => {
    await login(page);
    const title = await someTitle(page.request, info.project.name === "mobile" ? 1 : 2);
    await page.request.delete(`/api/title/${title.id}/rating`);
    await page.goto(`/en/title/${title.id}`);

    const rate = async (stars: number) => {
      await hero(page).getByRole("button", { name: "Rate", exact: false }).first().click();
      const dialog = page.getByRole("dialog");
      // the radio itself is visually hidden: click its star
      const id = await dialog.locator(`input[value="${stars}"]`).getAttribute("id");
      await dialog.locator(`label[for="${id}"]`).click();
      await dialog.getByRole("button", { name: "Rate", exact: true }).click();
      await expect(dialog).toBeHidden();
    };

    await rate(7);
    await expect(hero(page)).toContainText("7/10");
    await page.reload();
    await expect(hero(page)).toContainText("7/10");
    await rate(9);
    await expect(hero(page)).toContainText("9/10");

    const id = await myId(page.request);
    await page.goto(`/en/user/${id}/ratings`);
    await expect(page.locator(`a[href="/en/title/${title.id}"]`).first()).toBeVisible();

    await page.goto(`/en/title/${title.id}`);
    await expect(hero(page)).toContainText("9/10");
    await hero(page).getByRole("button", { name: "Rate", exact: false }).first().click();
    await page.getByRole("dialog").getByRole("button", { name: "Remove Rate" }).click();
    await expect(hero(page)).not.toContainText("/10");
  });

  test("add to and remove from the watchlist, and mark as watched", async ({ page }, info) => {
    await login(page);
    const title = await someTitle(page.request, info.project.name === "mobile" ? 3 : 4);
    await page.request.delete(`/api/title/${title.id}/watchlist`);
    await page.request.delete(`/api/title/${title.id}/watched`);
    const id = await myId(page.request);
    await page.goto(`/en/title/${title.id}`);

    await saved(page, "watchlist", () => hero(page).getByRole("button", { name: "Add to watch list" }).click());
    await expect(hero(page).getByRole("button", { name: "In your watchlist" })).toBeVisible();
    await saved(page, "watched", () => hero(page).getByRole("button", { name: "Mark as watched" }).click());
    await expect(hero(page).getByRole("button", { name: "Watched", exact: true })).toBeVisible();
    await page.reload();
    await expect(hero(page).getByRole("button", { name: "In your watchlist" })).toBeVisible();
    await expect(hero(page).getByRole("button", { name: "Watched", exact: true })).toBeVisible();

    await page.goto(`/en/user/${id}/watchlist`);
    await expect(page.locator(`a[href="/en/title/${title.id}"]`).first()).toBeVisible();

    await page.goto(`/en/title/${title.id}`);
    await saved(page, "watchlist", () => hero(page).getByRole("button", { name: "In your watchlist" }).click());
    await expect(hero(page).getByRole("button", { name: "Add to watch list" })).toBeVisible();
    await page.goto(`/en/user/${id}/watchlist`);
    await expect(page.locator(`a[href="/en/title/${title.id}"]`)).toHaveCount(0);
  });
});
