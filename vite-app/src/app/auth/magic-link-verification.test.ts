import { describe, expect, it, vi } from "vitest";
import type { AuthSession } from "./auth-session";
import { createMagicLinkVerificationController } from "./magic-link-verification";

const session: AuthSession = {
  user: { id: "user-1", email: "leaf@example.com", role: "trader" },
  account: {
    id: "account-1",
    publicAlias: "leaf-account",
    cashBalanceCents: 0,
  },
  csrfToken: "csrf-secret",
};

function createHistory(state: unknown = { retained: true }) {
  return {
    state,
    replaceState: vi.fn(),
  };
}

describe("createMagicLinkVerificationController", () => {
  it("captures the fragment token and immediately scrubs fragment and query tokens", async () => {
    const history = createHistory();
    const consume = vi.fn().mockResolvedValue(session);
    const storageWrite = vi.spyOn(Storage.prototype, "setItem");
    const controller = createMagicLinkVerificationController(
      {
        pathname: "/auth/verify",
        search: "?campaign=spring&token=query-secret",
        hash: "#token=fragment%20secret&source=email",
      },
      history,
      consume,
    );

    expect(history.replaceState).toHaveBeenCalledWith(
      history.state,
      "",
      "/auth/verify?campaign=spring#source=email",
    );
    expect(controller.hasToken()).toBe(true);

    await expect(controller.consume()).resolves.toEqual(session);
    expect(consume).toHaveBeenCalledWith("fragment secret");
    expect(controller.hasToken()).toBe(false);
    expect(storageWrite).not.toHaveBeenCalled();

    storageWrite.mockRestore();
  });

  it("scrubs but does not authenticate a query-string token", async () => {
    const history = createHistory();
    const consume = vi.fn().mockResolvedValue(session);
    const controller = createMagicLinkVerificationController(
      {
        pathname: "/auth/verify",
        search: "?token=legacy-secret&campaign=spring",
        hash: "",
      },
      history,
      consume,
    );

    expect(history.replaceState).toHaveBeenCalledWith(
      history.state,
      "",
      "/auth/verify?campaign=spring",
    );
    expect(controller.hasToken()).toBe(false);
    await expect(controller.consume()).rejects.toThrow(
      "Magic-link token is missing",
    );
    expect(consume).not.toHaveBeenCalled();
  });

  it("memoizes consumption so repeated calls issue one request", async () => {
    const consume = vi.fn().mockResolvedValue(session);
    const controller = createMagicLinkVerificationController(
      {
        pathname: "/auth/verify",
        search: "",
        hash: "#token=single-use-secret",
      },
      createHistory(),
      consume,
    );

    const firstRequest = controller.consume();
    const secondRequest = controller.consume();

    expect(firstRequest).toBe(secondRequest);
    await expect(firstRequest).resolves.toEqual(session);
    expect(consume).toHaveBeenCalledTimes(1);
  });

  it("does not inspect or rewrite tokens outside the verification route", () => {
    const history = createHistory();
    const controller = createMagicLinkVerificationController(
      {
        pathname: "/sign-in",
        search: "?token=unrelated",
        hash: "#token=unrelated",
      },
      history,
      vi.fn(),
    );

    expect(controller.hasToken()).toBe(false);
    expect(history.replaceState).not.toHaveBeenCalled();
  });
});
