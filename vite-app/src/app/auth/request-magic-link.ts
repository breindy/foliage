export interface MagicLinkRequest {
  email: string;
  referralCode?: string;
}

export interface MagicLinkAccepted {
  status: "accepted";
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

export const requestMagicLink: RequestMagicLink = async (payload) => {
  const apiBaseUrl =
    import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") ?? "";
  const response = await fetch(`${apiBaseUrl}/auth/magic-links`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw getErrorForStatus(response.status);
  }

  return { status: "accepted" };
};
