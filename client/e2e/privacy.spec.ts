import { expect, test } from "./support/test";
import { login, myId, setPrivacy, someTitle, uniqueIp, VISITOR } from "./support/helpers";

test.describe("privacy settings", () => {
  // Flags live on a shared account, so only one project may toggle them.
  test.beforeEach(({ context }, info) => {
    test.skip(info.project.name !== "desktop", "changes shared account settings");
    return uniqueIp(context);
  });
  test.afterEach(({}, info) => {
    if (info.project.name === "desktop") setPrivacy(VISITOR.email, { allow_rating: true, allow_watchlist: true });
  });

  test("the switches on the profile page change who can read a list", async ({ page, request }) => {
    await login(page, VISITOR.email);
    const id = await myId(page.request);
    await page.goto("/en/editeprofile");
    const toggle = page.getByRole("switch", { name: "Show my ratings to others" });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    expect((await request.get(`/api/user/${id}/rating`)).status()).toBe(403);
    expect((await request.get(`/api/user/${id}/watchlist`)).status()).toBe(200);
    await page.reload();
    await expect(toggle).not.toBeChecked();
    await toggle.click();
    await expect(toggle).toBeChecked();
    expect((await request.get(`/api/user/${id}/rating`)).status()).toBe(200);
  });

  test("hidden lists are visible to their owner only", async ({ page, browser, baseURL }) => {
    await login(page, VISITOR.email);
    const id = await myId(page.request);
    const title = await someTitle(page.request, 7);
    await page.request.put(`/api/title/${title.id}/rating`, { data: { value: 6 } });
    await page.request.put(`/api/title/${title.id}/watchlist`);

    const guest = await browser.newContext({ baseURL });
    const guestPage = await guest.newPage();
    const card = (p: typeof page) => p.locator(`a[href="/en/title/${title.id}"]`).first();

    await guestPage.goto(`/en/user/${id}/watchlist`);
    await expect(card(guestPage)).toBeVisible();

    setPrivacy(VISITOR.email, { allow_rating: false, allow_watchlist: false });
    for (const list of ["rating", "watchlist"]) {
      expect((await guest.request.get(`/api/user/${id}/${list}`)).status()).toBe(403);
      expect((await page.request.get(`/api/user/${id}/${list}`)).status()).toBe(200);
    }
    const counts = await (await guest.request.get(`/api/interaction/${id}/user`)).json();
    expect(counts.rating_count).toBeNull();
    expect(counts.watchlist_count).toBeNull();

    for (const path of [`/en/user/${id}`, `/en/user/${id}/watchlist`, `/en/user/${id}/ratings`]) {
      await guestPage.goto(path);
      await expect(guestPage.getByText("This list is private.").first()).toBeVisible();
      await expect(guestPage.locator(`a[href="/en/title/${title.id}"]`)).toHaveCount(0);
    }
    await page.goto(`/en/user/${id}`);
    await expect(card(page)).toBeVisible();
    await expect(page.getByText("This list is private.")).toHaveCount(0);
    await guest.close();
  });
});
