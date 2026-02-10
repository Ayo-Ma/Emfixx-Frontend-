/* eslint-disable @typescript-eslint/no-explicit-any */
// app/lib/apiClient.ts

type ApiErrorPayload =
  | { message?: string; errors?: Record<string, string[]> }
  | unknown;

export class ApiError extends Error {
  status: number;
  payload?: ApiErrorPayload;

  constructor(message: string, status: number, payload?: ApiErrorPayload) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

const BASE_URL = process.env.NEXT_PUBLIC_API_BASEURL;

function buildUrl(path: string) {
  if (!BASE_URL) throw new Error("NEXT_PUBLIC_API_BASEURL is missing");

  // absolute URL? leave it.
  if (path.startsWith("http://") || path.startsWith("https://")) return path;

  // Always treat /api/* as BACKEND (Azure) routes in this setup
  return `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/**
 * apiFetch:
 * - adds Bearer token if provided
 * - safely parses json/text
 * - throws ApiError on non-2xx
 */
export async function apiFetch<T>(
  path: string,
  opts: RequestInit & { token?: string } = {}
): Promise<T> {
  const headers = new Headers(opts.headers);

  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  // Only set JSON Content-Type when you actually send a body
  if (opts.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (opts.token) headers.set("Authorization", `Bearer ${opts.token}`);

  const res = await fetch(buildUrl(path), { ...opts, headers });

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  const payload = isJson
    ? await res.json().catch(() => null)
    : await res.text().catch(() => null);

  if (!res.ok) {
    const message =
      (typeof payload === "object" &&
        payload &&
        "message" in payload &&
        (payload as any).message) ||
      `Request failed (${res.status})`;

    throw new ApiError(message, res.status, payload ?? undefined);
  }

  return payload as T;
}
