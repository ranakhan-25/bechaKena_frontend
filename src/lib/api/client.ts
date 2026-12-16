import { env } from "@/lib/config/env";
import { dictionaries } from "@/lib/i18n/dictionary";
import type { ApiErrorBody, ApiResponse } from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, body: ApiErrorBody["error"]) {
    super(body.message);
    this.name = "ApiError";
    this.status = status;
    this.code = body.code;
    this.details = body.details;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Internal: prevents refresh-retry loops. */
  _retried?: boolean;
}

/**
 * THE global API setup for the whole project (user rule, 2026-12-13).
 * Every backend call goes through this one client:
 * - base URL from NEXT_PUBLIC_API_URL
 * - credentials: "include" so httpOnly auth cookies flow
 * - JSON + multipart (FormData) handling
 * - one error shape -> ApiError with popup-friendly Bangla message
 * - 401 -> ONE refresh attempt via /auth/refresh, then retry once
 * No token is ever read or stored in JS/localStorage.
 *
 * Feature calls live in exactly two files on top of this client:
 * - src/lib/api/auth-api.ts    (all authentication API calls)
 * - src/lib/api/project-api.ts (all other project API calls)
 * Endpoint paths are centralised in src/lib/api/endpoints.ts.
 */
const NO_REFRESH_PATHS = [
  "/auth/login", "/auth/register", "/auth/otp/", "/auth/forgot-password",
  "/auth/reset-password", "/auth/refresh", "/auth/logout", "/auth/google",
];

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  refreshInFlight ??= (async () => {
    try {
      const res = await fetch(`${env.NEXT_PUBLIC_API_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, _retried, ...rest } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
      ...rest,
      credentials: "include",
      headers: isFormData ? { ...headers } : { "Content-Type": "application/json", ...headers },
      body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, { code: "NETWORK_ERROR", message: dictionaries.bn.common.serverUnreachable });
  }

  if (
    response.status === 401 && !_retried &&
    !NO_REFRESH_PATHS.some((p) => path.startsWith(p))
  ) {
    if (await tryRefresh()) return apiRequest<T>(path, { ...options, _retried: true });
  }

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | ApiErrorBody | null;
  if (!response.ok || !payload || payload.success === false) {
    const errorBody: ApiErrorBody["error"] =
      payload && payload.success === false
        ? payload.error
        : { code: "UNKNOWN_ERROR", message: dictionaries.bn.common.serverUnreachable };
    throw new ApiError(response.status, errorBody);
  }
  return payload.data;
}

export const api = {
  get: <T>(path: string) => apiRequest<T>(path),
  post: <T>(path: string, body?: unknown, options?: { headers?: Record<string, string> }) =>
    apiRequest<T>(path, { method: "POST", body, headers: options?.headers }),
  patch: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: "PATCH", body }),
  put: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: "PUT", body }),
  delete: <T>(path: string) => apiRequest<T>(path, { method: "DELETE" }),
};
