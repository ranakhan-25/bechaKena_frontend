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
}

/**
 * The single HTTP client for the whole app. Auth uses httpOnly cookies
 * set by the backend, so credentials are always included and no token
 * is stored in browser storage.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  // FormData bodies (file uploads) go as multipart: the browser sets the
  // Content-Type with its boundary, so we must not force JSON there.
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: isFormData
      ? { ...headers }
      : {
          "Content-Type": "application/json",
          ...headers,
        },
    body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | ApiErrorBody
    | null;

  if (!response.ok || !payload || payload.success === false) {
    const errorBody: ApiErrorBody["error"] =
      payload && payload.success === false
        ? payload.error
        : {
            code: "UNKNOWN_ERROR",
            message: dictionaries.bn.common.serverUnreachable,
          };
    throw new ApiError(response.status, errorBody);
  }

  return payload.data;
}

export const api = {
  get: <T>(path: string) => apiRequest<T>(path),
  post: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, { method: "POST", body }),
  patch: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, { method: "PATCH", body }),
  put: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: "PUT", body }),
  delete: <T>(path: string) => apiRequest<T>(path, { method: "DELETE" }),
};
