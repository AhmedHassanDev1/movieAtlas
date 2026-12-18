import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl/middleware", () => ({ default: () => () => new Response(null, { status: 200 }) }));
vi.mock("@/i18n/routing", () => ({ routing: {} }));

import proxy from "@/proxy";

const run = (path: string, cookie = "") =>
  proxy(new NextRequest(`http://app.test${path}`, { headers: cookie ? { cookie } : {} }));

describe("proxy route protection", () => {
  it("redirects guests away from protected pages", () => {
    expect(run("/en/editeprofile").headers.get("location")).toMatch(/\/login$/);
  });

  it("lets a member with only a refresh cookie through (access token expired)", () => {
    expect(run("/en/editeprofile", "refreshToken=x").headers.get("location")).toBeNull();
  });

  it("redirects members away from the login page", () => {
    expect(run("/en/login", "refreshToken=x").headers.get("location")).toMatch(/\/$/);
  });

  it("does not treat a lone access cookie as a session", () => {
    expect(run("/en/login", "accessToken=x").headers.get("location")).toBeNull();
  });
});
