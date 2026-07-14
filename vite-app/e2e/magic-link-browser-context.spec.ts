import {
  expect,
  test,
  type BrowserContext,
  type Route,
} from "@playwright/test";

const email = "admin@example.com";
const rawToken = "newest-link-token";
const invalidToken = "invalid-link-token";
const expiredToken = "expired-link-token";
const transactionSecret = "browser-transaction-secret";
const sessionSecret = "http-only-session-secret";

const sessionResponse = {
  user: {
    id: "user-1",
    email,
    role: "admin",
  },
  account: {
    id: "account-1",
    public_alias: "leaf-account",
    cash_balance_cents: 0,
  },
  csrf_token: "session-bound-csrf-token",
};

interface FakeAuthState {
  consumeBodies: unknown[];
  sessionCalls: number;
  sessionEstablished: boolean;
  tokenConsumed: boolean;
}

function createFakeAuthState(
  overrides: Partial<FakeAuthState> = {},
): FakeAuthState {
  return {
    consumeBodies: [],
    sessionCalls: 0,
    sessionEstablished: false,
    tokenConsumed: false,
    ...overrides,
  };
}

function cookieValue(headers: Record<string, string>, name: string) {
  const cookieHeader = headers.cookie ?? "";
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return cookie?.slice(name.length + 1) ?? null;
}

async function fulfillJson(
  route: Route,
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
) {
  await route.fulfill({
    status,
    contentType: "application/json",
    headers: {
      "Cache-Control": "no-store",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

async function installFakeAuthApi(
  context: BrowserContext,
  state: FakeAuthState,
) {
  await context.route("**/auth/**", async (route) => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname;

    if (pathname === "/auth/verify") {
      await route.fallback();
      return;
    }

    if (pathname === "/auth/magic_links" && request.method() === "POST") {
      await fulfillJson(
        route,
        202,
        {
          status: "accepted",
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        },
        {
          "Set-Cookie": `foliage_login_transaction=${transactionSecret}; Path=/; HttpOnly; SameSite=Lax`,
        },
      );
      return;
    }

    if (
      pathname === "/auth/magic_links/consume" &&
      request.method() === "POST"
    ) {
      const body: unknown = request.postDataJSON();
      state.consumeBodies.push(body);
      const suppliedTransaction = cookieValue(
        request.headers(),
        "foliage_login_transaction",
      );
      const suppliedToken =
        body && typeof body === "object" && "token" in body
          ? (body as { token?: unknown }).token
          : null;

      if (
        suppliedTransaction !== transactionSecret ||
        suppliedToken !== rawToken ||
        state.tokenConsumed
      ) {
        await fulfillJson(route, 422, {
          error: "invalid_or_expired_magic_link",
        });
        return;
      }

      state.tokenConsumed = true;
      state.sessionEstablished = true;
      await fulfillJson(
        route,
        200,
        {
          ...sessionResponse,
          new_user: false,
          signup_credit_applied: false,
        },
        {
          "Set-Cookie": `foliage_session=${sessionSecret}; Path=/; HttpOnly; SameSite=Lax`,
        },
      );
      return;
    }

    if (pathname === "/auth/session" && request.method() === "GET") {
      state.sessionCalls += 1;
      const suppliedSession = cookieValue(request.headers(), "foliage_session");

      if (!state.sessionEstablished || suppliedSession !== sessionSecret) {
        await fulfillJson(route, 401, {
          error: "unauthenticated",
        });
        return;
      }

      await fulfillJson(route, 200, sessionResponse);
      return;
    }

    await route.fallback();
  });
}

async function installTransactionCookie(context: BrowserContext) {
  await context.addCookies([
    {
      name: "foliage_login_transaction",
      value: transactionSecret,
      url: "http://127.0.0.1:4173",
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
}

async function expectRejectedToken(
  context: BrowserContext,
  state: FakeAuthState,
  token: string,
) {
  await installFakeAuthApi(context, state);
  await installTransactionCookie(context);

  const page = await context.newPage();
  await page.goto(`/auth/verify#token=${token}`);
  await expect(page).toHaveURL(/\/auth\/verify$/);
  await page.getByRole("button", { name: "Continue signing in" }).click();

  await expect(
    page.getByRole("heading", { name: "This sign-in link can’t be used" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Request a new secure link" }),
  ).toHaveAttribute("href", "/sign-in");
  expect(state.consumeBodies).toEqual([{ token }]);
  expect(state.sessionEstablished).toBe(false);
  expect(state.sessionCalls).toBe(0);
}

test("a verification link with no token is rejected as incomplete", async ({
  page,
}) => {
  await page.goto("/auth/verify");

  await expect(
    page.getByRole("heading", { name: "This sign-in link is incomplete" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Request a new secure link" }),
  ).toHaveAttribute("href", "/sign-in");
  await expect(
    page.getByRole("button", { name: "Continue signing in" }),
  ).toHaveCount(0);
});

test("an invalid verification token is rejected", async ({ browser }) => {
  const context = await browser.newContext();
  const state = createFakeAuthState();

  try {
    await expectRejectedToken(context, state, invalidToken);
    expect(state.tokenConsumed).toBe(false);
  } finally {
    await context.close().catch(() => undefined);
  }
});

test("an expired verification token is rejected", async ({ browser }) => {
  const context = await browser.newContext();
  const state = createFakeAuthState();

  try {
    await expectRejectedToken(context, state, expiredToken);
    expect(state.tokenConsumed).toBe(false);
  } finally {
    await context.close().catch(() => undefined);
  }
});

test("an already-consumed verification token is rejected", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const state = createFakeAuthState({ tokenConsumed: true });

  try {
    await expectRejectedToken(context, state, rawToken);
    expect(state.tokenConsumed).toBe(true);
  } finally {
    await context.close().catch(() => undefined);
  }
});

test("a new tab shares the transaction cookie while a private context does not", async ({
  browser,
}) => {
  const state = createFakeAuthState();
  const originalContext = await browser.newContext();
  const privateContext = await browser.newContext();

  await installFakeAuthApi(originalContext, state);
  await installFakeAuthApi(privateContext, state);

  try {
    const requestPage = await originalContext.newPage();
    await requestPage.goto("/sign-in");
    await requestPage.getByLabel("Email address").fill(email);
    await requestPage.getByRole("button", { name: "Send secure link" }).click();

    await expect(
      requestPage.getByRole("heading", { name: "Check your email" }),
    ).toBeVisible();
    await expect(requestPage.getByRole("status")).toContainText(
      "use the newest email",
    );

    const sessionCallsBeforePrivateAttempt = state.sessionCalls;
    const privatePage = await privateContext.newPage();
    await privatePage.goto(`/auth/verify#token=${rawToken}`);
    await expect(privatePage).toHaveURL(/\/auth\/verify$/);
    await privatePage
      .getByRole("button", { name: "Continue signing in" })
      .click();

    await expect(
      privatePage.getByRole("heading", {
        name: "This sign-in link can’t be used",
      }),
    ).toBeVisible();
    expect(state.sessionCalls).toBe(sessionCallsBeforePrivateAttempt);
    expect(state.tokenConsumed).toBe(false);

    const verificationPage = await originalContext.newPage();
    await verificationPage.goto(`/auth/verify#token=${rawToken}`);
    await expect(verificationPage).toHaveURL(/\/auth\/verify$/);
    await expect(
      verificationPage.getByRole("heading", {
        name: "Your secure sign-in link is ready",
      }),
    ).toBeVisible();

    await verificationPage
      .getByRole("button", { name: "Continue signing in" })
      .click();

    await expect(verificationPage).toHaveURL(/\/dashboard$/);
    await expect(
      verificationPage.getByRole("heading", { name: "Welcome!" }),
    ).toBeVisible();
    expect(state.consumeBodies).toEqual([
      { token: rawToken },
      { token: rawToken },
    ]);
    expect(state.sessionCalls).toBe(sessionCallsBeforePrivateAttempt + 1);
    expect(state.tokenConsumed).toBe(true);
  } finally {
    await privateContext.close().catch(() => undefined);
    await originalContext.close().catch(() => undefined);
  }
});
