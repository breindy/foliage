import { afterEach, describe, expect, it, vi } from "vitest";
import {
  consumeMagicLink,
  MagicLinkConsumeError,
} from "./consume-magic-link";

const responseBody = {
  user: { id: "user-1", email: "leaf@example.com", role: "trader" },
  account: {
    id: "account-1",
    public_alias: "leaf-account",
    cash_balance_cents: 0,
  },
  new_user: false,
  signup_credit_applied: false,
  csrf_token: "csrf-secret",
};

const session = {
  user: { id: "user-1", email: "leaf@example.com", role: "trader" },
  account: {
    id: "account-1",
    publicAlias: "leaf-account",
    cashBalanceCents: 0,
  },
  csrfToken: "csrf-secret",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("consumeMagicLink", () => {
  it("posts the captured token with browser credentials", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify(responseBody), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(consumeMagicLink("one-time-secret")).resolves.toEqual(session);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init?.headers);

    expect(String(url)).toMatch(/\/auth\/magic_links\/consume$/);
    expect(init?.method).toBe("POST");
    expect(init?.credentials).toBe("include");
    expect(init?.body).toBe(JSON.stringify({ token: "one-time-secret" }));
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("maps a rejected token to a safe typed failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response(JSON.stringify({ detail: "do not expose" }), {
          status: 410,
        }),
      ),
    );

    await expect(consumeMagicLink("expired-secret")).rejects.toMatchObject<
      Partial<MagicLinkConsumeError>
    >({ failure: "rejected" });
  });

  it("rejects a successful response with an invalid session contract", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response(JSON.stringify({ user: responseBody.user }), {
          status: 200,
        }),
      ),
    );

    await expect(consumeMagicLink("one-time-secret")).rejects.toMatchObject<
      Partial<MagicLinkConsumeError>
    >({ failure: "invalid-response" });
  });
});
