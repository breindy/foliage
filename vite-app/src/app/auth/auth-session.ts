export type AuthRole = "admin" | "trader";

export interface AuthUser {
  id: string;
  email: string;
  role: AuthRole;
}

export interface AuthAccount {
  id: string;
  publicAlias: string;
  cashBalanceCents: number;
}

export interface AuthSession {
  user: AuthUser;
  account: AuthAccount;
  csrfToken: string;
}
