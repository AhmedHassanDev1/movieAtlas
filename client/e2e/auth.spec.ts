import { expect, test } from "./support/test";
import { cookieNames, login, OWNER, uniqueIp, userMenu as menuFor } from "./support/helpers";

const userMenu = (page: Parameters<typeof menuFor>[0]) => menuFor(page);

test.describe("authentication", () => {
  test.beforeEach(({ context }) => uniqueIp(context));

  test("wrong password stays on the login page without a session", async ({ page }) => {
    await page.goto("/en/login");
    await page.locator('input[type="email"]').fill(OWNER.email);
    await page.locator('input[autocomplete="current-password"]').fill("definitely-wrong-1");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator(".Toastify__toast")).toBeVisible();
    await expect(page).toHaveURL(/\/en\/login/);
    expect(await cookieNames(page)).not.toContain("refreshToken");
  });

  test("login sets first-party httpOnly cookies and the session survives a reload", async ({ page }) => {
    await login(page);
    const cookies = await page.context().cookies();
    for (const name of ["accessToken", "refreshToken"]) {
      const cookie = cookies.find((c) => c.name === name);
      expect(cookie?.httpOnly).toBe(true);
      expect(cookie?.sameSite).toBe("Lax");
      expect(cookie?.domain).toBe(new URL(page.url()).hostname);
    }
    await page.reload();
    await expect(userMenu(page)).toBeVisible();
  });

  test("an expired access token is refreshed transparently", async ({ page }) => {
    await login(page);
    await page.context().clearCookies({ name: "accessToken" });
    await page.reload();
    await expect(userMenu(page)).toBeVisible();
    expect(await cookieNames(page)).toContain("accessToken");
  });

  test("protected page redirects guests and login page redirects members", async ({ page }) => {
    await page.goto("/en/editeprofile");
    await expect(page).toHaveURL(/\/login/);
    await login(page);
    await page.goto("/en/editeprofile");
    await expect(page).toHaveURL(/\/editeprofile/);
    await page.goto("/en/login");
    await expect(page).not.toHaveURL(/\/login/);
  });

  test("logout removes the session and it does not come back", async ({ page }) => {
    await login(page);
    const stolen = (await page.context().cookies()).map((c) => `${c.name}=${c.value}`).join("; ");
    await userMenu(page).click();
    // logout ends with a full page navigation; wait for it before asserting
    await Promise.all([page.waitForEvent("load"), page.getByRole("menuitem", { name: /log ?out/i }).click()]);
    await expect.poll(() => cookieNames(page)).not.toContain("refreshToken");
    expect(await cookieNames(page)).not.toContain("accessToken");
    await page.reload();
    await expect(userMenu(page)).toHaveCount(0);
    await page.goto("/en/editeprofile");
    await expect(page).toHaveURL(/\/login/);
    // copies of the old cookies are dead too, not just removed from this browser
    const replay = { headers: { cookie: stolen } };
    expect((await page.request.get("/api/user/me", replay)).status()).toBe(401);
    expect((await page.request.put("/api/auth/refresh-token", replay)).status()).toBe(401);
  });

  test("a failed logout request keeps the user visibly logged in", async ({ page }) => {
    await login(page);
    await page.route("**/api/auth/logout", (route) => route.abort());
    await userMenu(page).click();
    await page.getByRole("menuitem", { name: /log ?out/i }).click();
    await expect(page.locator(".Toastify__toast")).toBeVisible();
    await expect(userMenu(page)).toBeVisible();
    expect(await cookieNames(page)).toContain("refreshToken");
  });

  test("logging in from Arabic stays in Arabic", async ({ page }) => {
    await login(page, OWNER.email, "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });
});
