import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider } from "app/auth/auth-provider";
import type { AuthSession } from "app/auth/auth-session";
import { MagicLinkConsumeError } from "app/auth/consume-magic-link";
import type { MagicLinkVerificationController } from "app/auth/magic-link-verification";
import App from "./app";

const authenticatedSession: AuthSession = {
  user: { id: "user-1", email: "leaf@example.com", role: "trader" },
  account: {
    id: "account-1",
    publicAlias: "leaf-account",
    cashBalanceCents: 0,
  },
  csrfToken: "csrf-secret",
};

function CurrentRoute() {
  const location = useLocation();
  return <output aria-label="Current route">{location.pathname}</output>;
}

function renderRoute(
  route: string,
  options: {
    initialSession?: AuthSession | null;
    loadSession?: () => Promise<AuthSession | null>;
    verification?: MagicLinkVerificationController;
  } = {},
) {
  render(
    <AuthProvider
      initialSession={options.initialSession ?? null}
      loadSession={options.loadSession}
    >
      <MemoryRouter initialEntries={[route]}>
        <App magicLinkVerification={options.verification} />
        <CurrentRoute />
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("App shell", () => {
  it.each(["/", "/sign-in", "/login", "/sign-up"])(
    "renders the sticky navbar on %s",
    (route) => {
      renderRoute(route);

      expect(
        screen.getByRole("navigation", { name: "Primary navigation" }),
      ).toHaveClass("sticky", "top-0");
    },
  );

  it("renders the unified email authentication page at /sign-in", () => {
    renderRoute("/sign-in");

    expect(
      screen.getByRole("heading", { name: "Welcome to Foliage" }),
    ).toBeVisible();
  });

  it.each(["/login", "/sign-up"])(
    "redirects %s to the canonical sign-in route",
    async (route) => {
      renderRoute(route);

      expect(await screen.findByLabelText("Current route")).toHaveTextContent(
        "/sign-in",
      );
      expect(
        screen.getByRole("heading", { name: "Welcome to Foliage" }),
      ).toBeVisible();
    },
  );

  it("shows a safe error when the verification fragment is missing", () => {
    renderRoute("/auth/verify");

    expect(
      screen.getByRole("heading", {
        name: "This sign-in link is incomplete",
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Request a new secure link" }),
    ).toHaveAttribute("href", "/sign-in");
  });

  it("consumes a valid link once under Strict Mode and redirects to the dashboard", async () => {
    const user = userEvent.setup();
    const consume = vi.fn().mockResolvedValue(authenticatedSession);
    const loadSession = vi.fn().mockResolvedValue(authenticatedSession);
    const verification: MagicLinkVerificationController = {
      hasToken: () => true,
      consume,
    };

    render(
      <StrictMode>
        <AuthProvider initialSession={null} loadSession={loadSession}>
          <MemoryRouter initialEntries={["/auth/verify"]}>
            <App magicLinkVerification={verification} />
            <CurrentRoute />
          </MemoryRouter>
        </AuthProvider>
      </StrictMode>,
    );

    expect(
      screen.getByRole("heading", {
        name: "Your secure sign-in link is ready",
      }),
    ).toBeVisible();
    expect(consume).not.toHaveBeenCalled();
    expect(loadSession).not.toHaveBeenCalled();

    await user.click(
      screen.getByRole("button", { name: "Continue signing in" }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Welcome!",
      }),
    ).toBeVisible();
    expect(screen.getByLabelText("Current route")).toHaveTextContent(
      "/dashboard",
    );
    expect(consume).toHaveBeenCalledTimes(1);
    expect(loadSession).toHaveBeenCalledTimes(1);
    expect(consume.mock.invocationCallOrder[0]).toBeLessThan(
      loadSession.mock.invocationCallOrder[0],
    );
  });

  it("does not retry a rejected verification token", async () => {
    const user = userEvent.setup();
    const consume = vi
      .fn()
      .mockRejectedValue(new MagicLinkConsumeError("rejected"));
    const loadSession = vi.fn().mockResolvedValue(null);

    renderRoute("/auth/verify", {
      loadSession,
      verification: { hasToken: () => true, consume },
    });

    await user.click(
      screen.getByRole("button", { name: "Continue signing in" }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "This sign-in link can’t be used",
      }),
    ).toBeVisible();
    expect(consume).toHaveBeenCalledTimes(1);
    expect(loadSession).not.toHaveBeenCalled();
  });

  it("protects the dashboard from anonymous sessions", async () => {
    renderRoute("/dashboard");

    expect(await screen.findByLabelText("Current route")).toHaveTextContent(
      "/sign-in",
    );
  });

  it("renders the authenticated dashboard from in-memory session state", () => {
    renderRoute("/dashboard", { initialSession: authenticatedSession });

    expect(screen.getByRole("heading", { name: "Welcome!" })).toBeVisible();
    expect(
      screen.getByRole("button", { name: "leaf@example.com" }),
    ).toBeVisible();
  });
});
