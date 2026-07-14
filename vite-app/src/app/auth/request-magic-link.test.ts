import { afterEach, describe, expect, it, vi } from "vitest";
import { MagicLinkRequestError, requestMagicLink } from "./request-magic-link";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("requestMagicLink", () => {
  it("posts the typed payload to the auth endpoint", async () => {
    const acceptedResponse = {
      status: "accepted",
      expiresAt: "2026-07-14T02:30:00.000Z",
    };
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify(acceptedResponse), {
        status: 202,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      requestMagicLink({
        email: "leaf@example.com",
        fundingCode: "LEAF-42",
      }),
    ).resolves.toEqual(acceptedResponse);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/magic_links$/),
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({
          email: "leaf@example.com",
          funding_code: "LEAF-42",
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

  it("rejects a successful response without a valid expiration", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response(JSON.stringify({ status: "accepted" }), {
          status: 202,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(
      requestMagicLink({ email: "leaf@example.com" }),
    ).rejects.toMatchObject<Partial<MagicLinkRequestError>>({
      publicMessage: "We couldn't send your sign-in link. Please try again.",
    });
  });
});
