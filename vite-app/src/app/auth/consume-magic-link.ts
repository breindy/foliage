import { apiRequest } from "app/api/api-client";
import type { AuthSession } from "./auth-session";
import { isRecord, mapAuthSessionResponse } from "./auth-session-response";

export type MagicLinkConsumeFailure =
  | "rejected"
  | "unavailable"
  | "invalid-response";

export class MagicLinkConsumeError extends Error {
  constructor(public readonly failure: MagicLinkConsumeFailure) {
    super(`Magic-link consumption failed: ${failure}`);
    this.name = "MagicLinkConsumeError";
  }
}

export type ConsumeMagicLink = (token: string) => Promise<AuthSession>;

const SHOULD_LOG_CONSUME_DIAGNOSTICS =
  import.meta.env.DEV && import.meta.env.MODE !== "test";

async function logRejectedConsumeResponse(response: Response) {
  if (!SHOULD_LOG_CONSUME_DIAGNOSTICS) {
    return;
  }

  const responseBody: unknown = await response
    .clone()
    .json()
    .catch(() => null);
  const errorCode =
    isRecord(responseBody) && typeof responseBody.error === "string"
      ? responseBody.error
      : null;

  console.log("[auth/magic_links/consume] response rejected", {
    status: response.status,
    statusText: response.statusText,
    errorCode,
  });
}

export const consumeMagicLink: ConsumeMagicLink = async (token) => {
  let response: Response;
  const requestBody = JSON.stringify({ token });

  if (SHOULD_LOG_CONSUME_DIAGNOSTICS) {
    console.log("[auth/magic_links/consume] request", {
      endpoint: "/auth/magic_links/consume",
      method: "POST",
      credentials: "include",
      contentType: "application/json",
      bodyKeys: ["token"],
      token: "[REDACTED]",
      tokenPresent: token.length > 0,
      tokenLength: token.length,
    });
  }

  try {
    response = await apiRequest("/auth/magic_links/consume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: requestBody,
    });
  } catch {
    if (SHOULD_LOG_CONSUME_DIAGNOSTICS) {
      console.log("[auth/magic_links/consume] network failure");
    }
    throw new MagicLinkConsumeError("unavailable");
  }

  if (!response.ok) {
    await logRejectedConsumeResponse(response);
    const failure = response.status >= 500 ? "unavailable" : "rejected";
    throw new MagicLinkConsumeError(failure);
  }

  const responseBody: unknown = await response.json().catch(() => null);
  const session = mapAuthSessionResponse(responseBody);

  if (
    !session ||
    !isRecord(responseBody) ||
    typeof responseBody.new_user !== "boolean" ||
    typeof responseBody.signup_credit_applied !== "boolean"
  ) {
    throw new MagicLinkConsumeError("invalid-response");
  }

  return session;
};
