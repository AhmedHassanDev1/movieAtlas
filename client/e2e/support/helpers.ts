import { execFileSync } from "node:child_process";
import { expect, type APIRequestContext, type BrowserContext, type Page } from "@playwright/test";

export const PASSWORD = process.env.E2E_PASSWORD ?? "E2e-local-only-1";
export const OWNER = { email: "e2e@example.test", name: "E2E Tester" };
export const VISITOR = { email: "e2e-other@example.test", name: "E2E Visitor" };

// Auth routes are rate limited per client IP. The local API runs with
// TRUST_PROXY_HOPS=2, so every test can present its own address.
export async function uniqueIp(context: BrowserContext) {
  const octet = () => Math.floor(Math.random() * 250) + 1;
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.${octet()}.${octet()}.${octet()}` });
}

export async function login(page: Page, email = OWNER.email, locale = "en") {
  await page.goto(`/${locale}/login`);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[autocomplete="current-password"]').fill(PASSWORD);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(new RegExp(`/${locale}/?$`));
}

export const userMenu = (page: Page, name = OWNER.name) => page.getByRole("button", { name });
export const cookieNames = async (page: Page) => (await page.context().cookies()).map((c) => c.name);

export async function myId(request: APIRequestContext): Promise<string> {
  return (await (await request.get("/api/user/me")).json()).id;
}

/** A real title from the local catalogue; `index` lets parallel concerns use different ones. */
export async function someTitle(request: APIRequestContext, index = 0): Promise<{ id: string; title: string }> {
  const res = await request.get("/api/discover/popular?limit=10");
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  const item = (body.data ?? body)[index];
  return item.title?.id ? item.title : item; // list entries wrap the title
}

/** Sets flags straight in the disposable database, so a failed test can always restore them. */
export function setPrivacy(email: string, flags: Record<string, boolean>) {
  if (![OWNER.email, VISITOR.email].includes(email)) throw new Error("test users only");
  const set = Object.entries(flags)
    .map(([key, value]) => {
      if (!/^allow_[a-z]+$/.test(key)) throw new Error(`unknown flag ${key}`);
      return `${key} = ${Boolean(value)}`;
    })
    .join(", ");
  execFileSync("docker", [
    "exec", process.env.E2E_PG_CONTAINER ?? "movieatlas-e2e-pg",
    "psql", "-U", "postgres", "-d", "moviehub_e2e", "-v", "ON_ERROR_STOP=1",
    "-c", `UPDATE "User" SET ${set} WHERE email = '${email}'`,
  ]);
}

/** Latest mail the local SMTP sink received for `to`, with quoted-printable undone. */
export async function readMail(request: APIRequestContext, to: string): Promise<string> {
  const url = `${process.env.E2E_MAIL_URL ?? "http://127.0.0.1:2580"}/?to=${encodeURIComponent(to)}`;
  let text = "";
  await expect
    .poll(async () => {
      const res = await request.get(url);
      if (res.ok()) text = await res.text();
      return res.status();
    })
    .toBe(200);
  return text.replace(/=\r?\n/g, "").replace(/=3D/g, "=");
}
