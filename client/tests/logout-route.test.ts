import { afterEach, describe, expect, it, vi } from "vitest";
import { DELETE } from "@/app/api/auth/logout/route";

afterEach(() => vi.unstubAllGlobals());

describe("DELETE /api/auth/logout", () => {
  it.each([
    ["the backend is reachable", () => Promise.resolve(new Response())],
    ["the backend is down", () => Promise.reject(new Error("ECONNREFUSED"))],
  ])("expires both cookies when %s", async (_name, backend) => {
    const fetchMock = vi.fn((_url: string, _init?: RequestInit) => backend());
    vi.stubGlobal("fetch", fetchMock);
    const res = await DELETE(new Request("http://app.test/api/auth/logout", { headers: { cookie: "refreshToken=r" } }));
    expect(fetchMock.mock.calls[0][1]?.headers).toEqual({ cookie: "refreshToken=r" });
    expect(res.status).toBe(200);
    for (const name of ["accessToken", "refreshToken"]) {
      const cookie = res.cookies.get(name);
      expect(cookie?.value).toBe("");
      expect(cookie?.maxAge).toBe(0);
    }
  });
});
