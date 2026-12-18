import { AxiosError, type AxiosAdapter } from "axios";
import { describe, expect, it, vi } from "vitest";
import { protectedApi, publicApi } from "@/api";

const unauthorized = (config: Parameters<AxiosAdapter>[0]) =>
  Promise.reject(new AxiosError("401", "401", config, null, { status: 401, config, data: {}, headers: {}, statusText: "" }));
const ok = (config: Parameters<AxiosAdapter>[0]) =>
  Promise.resolve({ status: 200, data: "ok", config, headers: {}, statusText: "OK" });

describe("token refresh interceptor", () => {
  it("refreshes once for concurrent 401s and retries each request", async () => {
    let refreshed = false;
    const refresh = vi.fn<AxiosAdapter>(async (config) => {
      refreshed = true;
      return ok(config);
    });
    publicApi.defaults.adapter = refresh;
    protectedApi.defaults.adapter = (config) => (refreshed ? ok(config) : unauthorized(config));

    const results = await Promise.all([protectedApi.get("/a"), protectedApi.get("/b")]);

    expect(results.map((r) => r.data)).toEqual(["ok", "ok"]);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("surfaces the error when the refresh token is rejected", async () => {
    publicApi.defaults.adapter = unauthorized;
    protectedApi.defaults.adapter = unauthorized;
    await expect(protectedApi.get("/a")).rejects.toMatchObject({ response: { status: 401 } });
  });
});
