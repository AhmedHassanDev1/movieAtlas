import { expect, test } from "./support/test";
import { login, someTitle, uniqueIp, VISITOR } from "./support/helpers";

// There is no review form in the UI yet: writing goes through the API, reading through the page.
test.describe("reviews", () => {
  test.beforeEach(({ context }) => uniqueIp(context));

  test("publish, edit and delete a review; others cannot delete it", async ({ page, browser, request, baseURL }, info) => {
    await login(page);
    const title = await someTitle(page.request, info.project.name === "mobile" ? 5 : 6);
    const url = `/api/title/${title.id}/review`;
    const stamp = `${info.project.name}-${Date.now()}`;

    expect((await request.put(url, { data: { content: "anonymous" } })).status()).toBe(401);
    expect((await page.request.put(url, { data: { content: "" } })).status()).toBe(400);

    const created = await (await page.request.put(url, { data: { content: `First take ${stamp}` } })).json();
    await page.goto(`/en/title/${title.id}`);
    await expect(page.getByText(`First take ${stamp}`)).toBeVisible();

    const edited = await (await page.request.put(url, { data: { content: `Second take ${stamp}` } })).json();
    expect(edited.id).toBe(created.id);
    await page.reload();
    await expect(page.getByText(`Second take ${stamp}`)).toBeVisible();
    await expect(page.getByText(`First take ${stamp}`)).toHaveCount(0);

    const other = await browser.newContext({ baseURL });
    await uniqueIp(other);
    const otherPage = await other.newPage();
    await login(otherPage, VISITOR.email);
    const attempt = await (await otherPage.request.delete(`${url}/${created.id}`)).json();
    expect(attempt.count).toBe(0);
    await other.close();

    const removed = await (await page.request.delete(`${url}/${created.id}`)).json();
    expect(removed.count).toBe(1);
    await page.reload();
    await expect(page.getByText(`Second take ${stamp}`)).toHaveCount(0);
  });
});
