/* eslint-disable @typescript-eslint/no-explicit-any */
// org/lib/apiClient.ts
export type ApiErrorPayload =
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
  if (path.startsWith("http")) return path;
  return `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function getTokenFromStorage() {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      localStorage.getItem("auth") || sessionStorage.getItem("auth");
    return raw ? (JSON.parse(raw)?.token as string | undefined) : undefined;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  opts: RequestInit & { token?: string } = {}
): Promise<T> {
  const headers = new Headers(opts.headers);

  if (!headers.has("Content-Type"))
    headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");

  const token = opts.token ?? getTokenFromStorage();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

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
