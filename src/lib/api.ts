export interface ApiFieldError {
  path: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  errors: ApiFieldError[];

  constructor(status: number, message: string, errors: ApiFieldError[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export type QueryValue = string | number | boolean | undefined | null;

export interface ApiFetchOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
  headers?: HeadersInit;
}

const API_BASE = "/api/v1";

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const base = path.startsWith("/api/") ? path : `${API_BASE}${path}`;
  if (!query) return base;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { method = "GET", body, query, signal, headers } = options;

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      credentials: "include",
      cache: "no-store",
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError(
      0,
      "Unable to reach the server. Check your connection and try again.",
    );
  }

  const text = await res.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    const errBody = payload as {
      message?: string;
      errors?: ApiFieldError[];
    } | null;
    throw new ApiError(
      res.status,
      errBody?.message ?? `Request failed (${res.status})`,
      Array.isArray(errBody?.errors) ? errBody.errors : [],
    );
  }

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    payload !== null
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

/** Strips a leading "body." / "query." / "params." prefix from server error paths. */
export function fieldPath(path: string): string {
  return path.replace(/^(body|query|params)\./, "");
}

export function errorMessage(err: unknown, fallback?: string): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback ?? "Something went wrong. Please try again.";
}
