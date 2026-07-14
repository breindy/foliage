import { apiRequest } from "app/api/api-client";

export interface MagicLinkRequest {
  email: string;
  fundingCode?: string;
}

export interface MagicLinkAccepted {
  status: "accepted";
  expiresAt: string;
}

export type RequestMagicLink = (
  payload: MagicLinkRequest,
) => Promise<MagicLinkAccepted>;

const GENERIC_ERROR_MESSAGE =
  "We couldn't send your sign-in link. Please try again.";

export class MagicLinkRequestError extends Error {
  public readonly publicMessage: string;

  constructor(message: string, publicMessage = GENERIC_ERROR_MESSAGE) {
    super(message);
    this.name = "MagicLinkRequestError";
    this.publicMessage = publicMessage;
  }
}

export function getMagicLinkErrorMessage(error: unknown) {
  return error instanceof MagicLinkRequestError
    ? error.publicMessage
    : GENERIC_ERROR_MESSAGE;
}

function getErrorForStatus(status: number) {
  if (status === 429) {
    return new MagicLinkRequestError(
      "Magic-link request was rate limited",
      "Too many attempts. Please wait a few minutes and try again.",
    );
  }

  if (status >= 500) {
    return new MagicLinkRequestError("Magic-link service is unavailable");
  }

  return new MagicLinkRequestError("Magic-link request was rejected");
}

function isMagicLinkAccepted(value: unknown): value is MagicLinkAccepted {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    candidate.status === "accepted" &&
    typeof candidate.expiresAt === "string" &&
    Number.isFinite(Date.parse(candidate.expiresAt))
  );
}

export const requestMagicLink: RequestMagicLink = async (payload) => {
  const response = await apiRequest("/auth/magic_links", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: payload.email,
      ...(payload.fundingCode ? { funding_code: payload.fundingCode } : {}),
    }),
  });

  if (!response.ok) {
    throw getErrorForStatus(response.status);
  }

  const responseBody: unknown = await response.json().catch(() => null);

  if (!isMagicLinkAccepted(responseBody)) {
    throw new MagicLinkRequestError("Magic-link response was invalid");
  }

  return responseBody;
};
import { apiRequest } from "app/api/api-client";
