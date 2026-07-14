import { StrictMode, useEffect } from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "./auth-context";
import type { AuthSession } from "./auth-session";
import { AuthProvider } from "./auth-provider";

const session: AuthSession = {
  user: { id: "user-1", email: "leaf@example.com", role: "trader" },
  account: {
    id: "account-1",
    publicAlias: "leaf-account",
    cashBalanceCents: 0,
  },
  csrfToken: "csrf-secret",
};

const sessionResponse = {
  user: { id: "user-1", email: "leaf@example.com", role: "trader" },
  account: {
    id: "account-1",
    public_alias: "leaf-account",
    cash_balance_cents: 0,
  },
  csrf_token: "csrf-secret",
};

function AuthStatus() {
  const { status } = useAuth();
  return <output aria-label="Auth status">{status}</output>;
}

function EstablishSession() {
  const { establishSession } = useAuth();

  useEffect(() => {
    establishSession(session);
  }, [establishSession]);

  return null;
}

function SignOutButton() {
  const { signOut } = useAuth();

  return (
    <button type="button" onClick={() => void signOut()}>
      Sign out
    </button>
  );
}

function RefreshSessionButton() {
  const { refreshSession } = useAuth();

  return (
    <button type="button" onClick={() => void refreshSession()}>
      Refresh session
    </button>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("AuthProvider", () => {
  it("hydrates the server-authoritative session once under Strict Mode", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify(sessionResponse), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <StrictMode>
        <AuthProvider>
          <AuthStatus />
        </AuthProvider>
      </StrictMode>,
    );

    expect(screen.getByLabelText("Auth status")).toHaveTextContent("loading");
    expect(await screen.findByLabelText("Auth status")).toHaveTextContent(
      "authenticated",
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/session$/),
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("treats a 401 hydration response as anonymous", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 401 })),
    );

    render(
      <AuthProvider>
        <AuthStatus />
      </AuthProvider>,
    );

    expect(await screen.findByLabelText("Auth status")).toHaveTextContent(
      "anonymous",
    );
  });

  it("uses an explicit anonymous state without hydrating", () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AuthProvider initialSession={null}>
        <AuthStatus />
      </AuthProvider>,
    );

    expect(screen.getByLabelText("Auth status")).toHaveTextContent("anonymous");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("can defer mount hydration and recover the session on demand", async () => {
    const user = userEvent.setup();
    const loadSession = vi.fn().mockResolvedValue(session);

    render(
      <AuthProvider hydrateOnMount={false} loadSession={loadSession}>
        <AuthStatus />
        <RefreshSessionButton />
      </AuthProvider>,
    );

    expect(screen.getByLabelText("Auth status")).toHaveTextContent("anonymous");
    expect(loadSession).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Refresh session" }));

    expect(await screen.findByLabelText("Auth status")).toHaveTextContent(
      "authenticated",
    );
    expect(loadSession).toHaveBeenCalledTimes(1);
  });

  it("stores a newly consumed session in memory", () => {
    render(
      <AuthProvider initialSession={null}>
        <AuthStatus />
        <EstablishSession />
      </AuthProvider>,
    );

    expect(screen.getByLabelText("Auth status")).toHaveTextContent(
      "authenticated",
    );
  });

  it("does not let stale hydration overwrite a newly consumed session", async () => {
    let resolveHydration: ((value: AuthSession | null) => void) | undefined;
    const loadSession = vi.fn(
      () =>
        new Promise<AuthSession | null>((resolve) => {
          resolveHydration = resolve;
        }),
    );

    render(
      <AuthProvider loadSession={loadSession}>
        <AuthStatus />
        <EstablishSession />
      </AuthProvider>,
    );

    expect(screen.getByLabelText("Auth status")).toHaveTextContent(
      "authenticated",
    );

    await act(async () => resolveHydration?.(null));

    expect(screen.getByLabelText("Auth status")).toHaveTextContent(
      "authenticated",
    );
  });

  it("logs out with DELETE /auth/session and the session CSRF token", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AuthProvider initialSession={session}>
        <AuthStatus />
        <SignOutButton />
      </AuthProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() =>
      expect(screen.getByLabelText("Auth status")).toHaveTextContent(
        "anonymous",
      ),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init?.headers);

    expect(String(url)).toMatch(/\/auth\/session$/);
    expect(init?.method).toBe("DELETE");
    expect(init?.credentials).toBe("include");
    expect(headers.get("X-CSRF-Token")).toBe("csrf-secret");
  });
});
