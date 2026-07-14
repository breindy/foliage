import {
  consumeMagicLink,
  type ConsumeMagicLink,
} from "./consume-magic-link";
import type { AuthSession } from "./auth-session";

export class MissingMagicLinkTokenError extends Error {
  constructor() {
    super("Magic-link token is missing");
    this.name = "MissingMagicLinkTokenError";
  }
}

export interface MagicLinkVerificationController {
  hasToken: () => boolean;
  consume: () => Promise<AuthSession>;
}

interface BrowserLocation {
  hash: string;
  pathname: string;
  search: string;
}

interface BrowserHistory {
  readonly state: unknown;
  replaceState: (data: unknown, unused: string, url?: string | URL | null) => void;
}

export function createMagicLinkVerificationController(
  location: BrowserLocation = window.location,
  history: BrowserHistory = window.history,
  consumeToken: ConsumeMagicLink = consumeMagicLink,
): MagicLinkVerificationController {
  let token: string | null = null;

  if (location.pathname === "/auth/verify") {
    const fragment = new URLSearchParams(location.hash.slice(1));
    const search = new URLSearchParams(location.search);
    const hasFragmentToken = fragment.has("token");
    const hasQueryToken = search.has("token");
    const fragmentToken = fragment.get("token");

    token = fragmentToken ? fragmentToken : null;
    fragment.delete("token");
    search.delete("token");

    if (hasFragmentToken || hasQueryToken) {
      const cleanSearch = search.toString();
      const cleanFragment = fragment.toString();
      const cleanUrl = `${location.pathname}${
        cleanSearch ? `?${cleanSearch}` : ""
      }${cleanFragment ? `#${cleanFragment}` : ""}`;

      history.replaceState(history.state, "", cleanUrl);
    }
  }

  let consumePromise: Promise<AuthSession> | null = null;

  return {
    hasToken: () => token !== null,
    consume: () => {
      if (!consumePromise) {
        if (!token) {
          consumePromise = Promise.reject(new MissingMagicLinkTokenError());
        } else {
          const capturedToken = token;
          token = null;
          consumePromise = consumeToken(capturedToken);
        }
      }

      return consumePromise;
    },
  };
}

export const missingMagicLinkVerificationController: MagicLinkVerificationController =
  {
    hasToken: () => false,
    consume: () => Promise.reject(new MissingMagicLinkTokenError()),
  };
