import type { AuthRole, AuthSession } from "./auth-session";

interface AuthSessionResponse {
  user: {
    id: string;
    email: string;
    role: AuthRole;
  };
  account: {
    id: string;
    public_alias: string;
    cash_balance_cents: number;
  };
  csrf_token: string;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function isAuthRole(value: unknown): value is AuthRole {
  return value === "admin" || value === "trader";
}

function isAuthSessionResponse(value: unknown): value is AuthSessionResponse {
  if (!isRecord(value) || !isRecord(value.user) || !isRecord(value.account)) {
    return false;
  }

  return (
    typeof value.user.id === "string" &&
    typeof value.user.email === "string" &&
    isAuthRole(value.user.role) &&
    typeof value.account.id === "string" &&
    typeof value.account.public_alias === "string" &&
    Number.isSafeInteger(value.account.cash_balance_cents) &&
    value.account.cash_balance_cents >= 0 &&
    typeof value.csrf_token === "string" &&
    value.csrf_token.length > 0
  );
}

export function mapAuthSessionResponse(value: unknown): AuthSession | null {
  if (!isAuthSessionResponse(value)) {
    return null;
  }

  return {
    user: {
      id: value.user.id,
      email: value.user.email,
      role: value.user.role,
    },
    account: {
      id: value.account.id,
      publicAlias: value.account.public_alias,
      cashBalanceCents: value.account.cash_balance_cents,
    },
    csrfToken: value.csrf_token,
  };
}
