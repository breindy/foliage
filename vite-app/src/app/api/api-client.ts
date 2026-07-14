const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") ?? "";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export interface ApiRequestInit extends RequestInit {
  csrfToken?: string;
}

export function apiRequest(path: string, init: ApiRequestInit = {}) {
  const { csrfToken, ...requestInit } = init;
  const headers = new Headers(requestInit.headers);
  const method = requestInit.method?.toUpperCase() ?? "GET";

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  if (csrfToken && !SAFE_METHODS.has(method)) {
    headers.set("X-CSRF-Token", csrfToken);
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...requestInit,
    credentials: "include",
    headers,
  });
}
