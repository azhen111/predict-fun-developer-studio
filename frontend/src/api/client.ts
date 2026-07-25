import type { ApiError } from "./types";

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export class ApiRequestError extends Error {
  error: ApiError;
  status: number;

  constructor(error: ApiError, status: number) {
    super(error.message);
    this.name = "ApiRequestError";
    this.error = error;
    this.status = status;
  }
}

export function buildUrl(path: string, params?: Record<string, string | number | undefined>): string {
  const url = new URL(API_BASE_URL + path, window.location.origin);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  // Return a base-relative string so it renders nicely even if API_BASE_URL is relative.
  return API_BASE_URL.startsWith("http") ? url.toString() : url.pathname + url.search;
}

export interface ApiCallResult<T> {
  data: T;
  statusCode: number;
  latencyMs: number;
  requestUrl: string;
}

export async function apiRequest<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
  method: "GET" | "POST" = "GET"
): Promise<ApiCallResult<T>> {
  const requestUrl = buildUrl(path, params);
  const started = performance.now();
  let response: Response;
  try {
    response = await fetch(requestUrl, { method, headers: { Accept: "application/json" } });
  } catch (err) {
    throw new ApiRequestError(
      {
        type: "connection_error",
        message: err instanceof Error ? err.message : "Failed to reach the local backend.",
        statusCode: null,
      },
      0
    );
  }
  const latencyMs = performance.now() - started;

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ApiRequestError(
      { type: "invalid_json", message: "Backend returned a non-JSON response.", statusCode: response.status },
      response.status
    );
  }

  if (!response.ok || (body as { success?: boolean })?.success === false) {
    const errorBody = body as { error?: ApiError };
    throw new ApiRequestError(
      errorBody.error || {
        type: "upstream_error",
        message: "Request failed.",
        statusCode: response.status,
      },
      response.status
    );
  }

  return { data: body as T, statusCode: response.status, latencyMs, requestUrl };
}
