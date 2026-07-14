import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { apiRequest, type ApiRequestInit } from "app/api/api-client";
import {
  AuthContext,
  type AuthContextValue,
  type AuthState,
} from "./auth-context";
import type { AuthSession } from "./auth-session";
import { mapAuthSessionResponse } from "./auth-session-response";

type LoadAuthSession = () => Promise<AuthSession | null>;

async function loadAuthSession(): Promise<AuthSession | null> {
  const response = await apiRequest("/auth/session");

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to load the authenticated session");
  }

  const responseBody: unknown = await response.json().catch(() => null);
  const session = mapAuthSessionResponse(responseBody);

  if (!session) {
    throw new Error("Authenticated session response was invalid");
  }

  return session;
}

interface AuthProviderProps {
  children: ReactNode;
  hydrateOnMount?: boolean;
  initialSession?: AuthSession | null;
  loadSession?: LoadAuthSession;
}

export function AuthProvider({
  children,
  hydrateOnMount = true,
  initialSession,
  loadSession = loadAuthSession,
}: AuthProviderProps) {
  const [state, setState] = useState<AuthState>(() => {
    if (initialSession === undefined) {
      return hydrateOnMount
        ? { status: "loading", session: null }
        : { status: "anonymous", session: null };
    }

    return initialSession
      ? { status: "authenticated", session: initialSession }
      : { status: "anonymous", session: null };
  });
  const loadPromiseRef = useRef<Promise<AuthSession | null> | null>(null);

  useEffect(() => {
    if (initialSession !== undefined || !hydrateOnMount) {
      return;
    }

    let active = true;
    loadPromiseRef.current ??= loadSession();

    void loadPromiseRef.current
      .then((session) => {
        if (active) {
          setState((currentState) => {
            if (currentState.status !== "loading") {
              return currentState;
            }

            return session
              ? { status: "authenticated", session }
              : { status: "anonymous", session: null };
          });
        }
      })
      .catch(() => {
        if (active) {
          setState((currentState) =>
            currentState.status === "loading"
              ? { status: "anonymous", session: null }
              : currentState,
          );
        }
      });

    return () => {
      active = false;
    };
  }, [hydrateOnMount, initialSession, loadSession]);

  const establishSession = useCallback((session: AuthSession) => {
    setState({ status: "authenticated", session });
  }, []);

  const refreshSession = useCallback(async () => {
    setState({ status: "loading", session: null });

    try {
      const session = await loadSession();
      setState(
        session
          ? { status: "authenticated", session }
          : { status: "anonymous", session: null },
      );
      return session;
    } catch (error) {
      setState({ status: "anonymous", session: null });
      throw error;
    }
  }, [loadSession]);

  const authenticatedRequest = useCallback(
    (path: string, init: ApiRequestInit = {}) => {
      const csrfToken = state.session?.csrfToken;
      return apiRequest(path, { ...init, csrfToken });
    },
    [state.session?.csrfToken],
  );

  const signOut = useCallback(async () => {
    if (state.status !== "authenticated") {
      setState({ status: "anonymous", session: null });
      return;
    }

    const response = await apiRequest("/auth/session", {
      method: "DELETE",
      csrfToken: state.session.csrfToken,
    });

    if (!response.ok) {
      throw new Error("Unable to sign out");
    }

    setState({ status: "anonymous", session: null });
  }, [state]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      establishSession,
      refreshSession,
      authenticatedRequest,
      signOut,
    }),
    [state, establishSession, refreshSession, authenticatedRequest, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
