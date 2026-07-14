import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./api-client";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiRequest", () => {
  it("includes browser credentials and the CSRF header on unsafe requests", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/portfolio", {
      method: "POST",
      csrfToken: "csrf-secret",
      body: JSON.stringify({ symbol: "TREE" }),
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init?.headers);

    expect(String(url)).toMatch(/\/portfolio$/);
    expect(init?.credentials).toBe("include");
    expect(headers.get("Accept")).toBe("application/json");
    expect(headers.get("X-CSRF-Token")).toBe("csrf-secret");
  });

  it("does not attach a CSRF header to safe requests", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/auth/session", { csrfToken: "csrf-secret" });

    const headers = new Headers(fetchMock.mock.calls[0][1]?.headers);
    expect(headers.has("X-CSRF-Token")).toBe(false);
  });
});
