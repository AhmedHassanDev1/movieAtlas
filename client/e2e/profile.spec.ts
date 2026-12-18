import { expect, test } from "./support/test";
import { login, myId, uniqueIp, VISITOR } from "./support/helpers";

test.describe("profile editing", () => {
  test.beforeEach(({ context }) => uniqueIp(context));

  // Edits the second user so tests that look for the main user's name stay stable.
  test("name and bio changes persist and are public, without leaking secrets", async ({ page, request }, info) => {
    test.skip(info.project.name !== "desktop", "one shared account: run once");
    await login(page, VISITOR.email);
    const id = await myId(page.request);
    await page.goto("/en/editeprofile");
    const bio = `Watches everything ${Date.now()}`;
    await expect(page.getByLabel("Username")).toHaveValue(VISITOR.name);
    await page.getByLabel("Bio").fill(bio);
    const response = page.waitForResponse((r) => r.url().endsWith("/api/user/me") && r.request().method() === "PATCH");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    const body = await (await response).json();
    expect(body).not.toHaveProperty("password");
    await expect(page.locator(".Toastify__toast")).toContainText("Profile updated");
    await page.reload();
    await expect(page.getByLabel("Bio")).toHaveValue(bio);

    const publicProfile = await (await request.get(`/api/user/${id}`)).json();
    expect(publicProfile.bio).toBe(bio);
    expect(publicProfile).not.toHaveProperty("email");
    expect(publicProfile).not.toHaveProperty("password");
  });

  test("an unsupported avatar file is refused with a message", async ({ page }) => {
    await login(page, VISITOR.email);
    await page.goto("/en/editeprofile");
    await page.locator("#avatar-upload").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
    await expect(page.locator(".Toastify__toast")).toContainText(/PNG, JPEG or WebP/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  // Uploads to the Cloudinary account configured for the API, so it is opt-in.
  test("avatar upload", async ({ page }, info) => {
    test.skip(!process.env.E2E_AVATAR || info.project.name !== "desktop", "set E2E_AVATAR=1");
    await login(page, VISITOR.email);
    await page.goto("/en/editeprofile");
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+XwAAAABJRU5ErkJggg==", "base64");
    await page.locator("#avatar-upload").setInputFiles({ name: "a.png", mimeType: "image/png", buffer: png });
    const response = page.waitForResponse((r) => r.url().includes("/api/user/me/avatar"));
    await page.getByRole("dialog").getByRole("button", { name: "Save", exact: true }).click();
    const saved = await (await response).json();
    expect(saved.url).toContain("res.cloudinary.com");
    console.log(`uploaded avatar public_id=${saved.public_id}`);
  });
});
