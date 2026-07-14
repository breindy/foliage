import { afterEach, describe, expect, it, vi } from "vitest";
import { MagicLinkRequestError, requestMagicLink } from "./request-magic-link";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("requestMagicLink", () => {
  it("posts the typed payload to the auth endpoint", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 202 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      requestMagicLink({
        email: "leaf@example.com",
        referralCode: "LEAF-42",
      }),
    ).resolves.toEqual({ status: "accepted" });

    expect(fetchMock).toHaveBeenCalledWith(
      "/auth/magic-links",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({
          email: "leaf@example.com",
          referralCode: "LEAF-42",
        }),
      }),
    );
  });

  it("maps rate limiting to a safe public error", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 429 })),
    );

    await expect(
      requestMagicLink({ email: "leaf@example.com" }),
    ).rejects.toMatchObject<Partial<MagicLinkRequestError>>({
      publicMessage:
        "Too many attempts. Please wait a few minutes and try again.",
    });
  });
});
