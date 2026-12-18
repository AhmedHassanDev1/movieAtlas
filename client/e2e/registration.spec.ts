import { expect, test } from "./support/test";
import { cookieNames, PASSWORD, readMail, uniqueIp, userMenu } from "./support/helpers";

// Uses the real API, mailer and template; delivery goes to the local SMTP sink.
test.describe("registration", () => {
  test.beforeEach(({ context }) => uniqueIp(context));

  test("sign up, reject a wrong code, verify with the emailed one, sign out and back in", async ({ page, request }, info) => {
    const email = `new-${info.project.name}-${Date.now()}@example.test`;
    await page.goto("/en/signup");
    await page.locator('input[name="firstName"]').fill("Nora");
    await page.locator('input[name="lastName"]').fill("Fields");
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[name="password"]').fill(PASSWORD);
    await page.locator('button[type="submit"]').click();

    const digits = page.locator('input[inputmode="numeric"]');
    await expect(digits).toHaveCount(6);
    const mail = await readMail(request, email);
    const code = />\s*(\d{6})\s*</.exec(mail)?.[1];
    expect(code, "verification code in the email").toBeTruthy();

    const enter = async (value: string) => {
      for (let i = 0; i < 6; i++) await digits.nth(i).fill(value[i]);
    };
    await enter(code === "000000" ? "111111" : "000000");
    await expect(page.locator(".Toastify__toast")).toBeVisible();
    expect(await cookieNames(page)).not.toContain("refreshToken");

    await enter(code!);
    await page.getByRole("button", { name: "Verify" }).click({ trial: false }).catch(() => {});
    await page.waitForURL(/\/en\/?$/);
    await expect(userMenu(page, "Nora Fields")).toBeVisible();

    await userMenu(page, "Nora Fields").click();
    await Promise.all([page.waitForEvent("load"), page.getByRole("menuitem", { name: /log ?out/i }).click()]);
    await expect.poll(() => cookieNames(page)).not.toContain("refreshToken");

    await page.goto("/en/login");
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[autocomplete="current-password"]').fill(PASSWORD);
    await page.locator('button[type="submit"]').click();
    await expect(userMenu(page, "Nora Fields")).toBeVisible();
  });

  test("an already registered email is refused", async ({ page }) => {
    await page.goto("/en/signup");
    await page.locator('input[name="firstName"]').fill("Dup");
    await page.locator('input[name="lastName"]').fill("Licate");
    await page.locator('input[type="email"]').fill("e2e@example.test");
    await page.locator('input[name="password"]').fill(PASSWORD);
    await page.locator('button[type="submit"]').click();
    await expect(page.locator(".Toastify__toast")).toContainText(/already in use/i);
    await expect(page.locator('input[inputmode="numeric"]')).toHaveCount(0);
  });
});
