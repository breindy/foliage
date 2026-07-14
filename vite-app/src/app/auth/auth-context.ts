import { createContext, useContext } from "react";
import type { ApiRequestInit } from "app/api/api-client";
import type { AuthSession } from "./auth-session";

export type AuthState =
  | { status: "loading"; session: null }
  | { status: "anonymous"; session: null }
  | { status: "authenticated"; session: AuthSession };

export interface AuthContextValue extends AuthState {
  establishSession: (session: AuthSession) => void;
  refreshSession: () => Promise<AuthSession | null>;
  authenticatedRequest: (
    path: string,
    init?: ApiRequestInit,
  ) => Promise<Response>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return value;
}
