import { useAuth } from "app/context/AuthContext";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASEURL;

function buildBackendUrl(url: string) {
  // If it's already absolute, leave it.
  if (url.startsWith("http")) return url;

  // If it's a Next route like /api/... BUT you intend backend, prefix backend.
  // Your app is using /api/... to mean backend routes, not Next route handlers.
  if (url.startsWith("/api")) {
    if (!BASE_URL) throw new Error("NEXT_PUBLIC_API_BASEURL is missing");
    return `${BASE_URL}${url}`;
  }

  // For non-api relative paths, keep as-is
  return url;
}

export function useAuthFetch() {
  const { auth, logout } = useAuth();

  return async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers);

    if (auth?.token) headers.set("Authorization", `Bearer ${auth.token}`);
    if (!headers.has("Content-Type"))
      headers.set("Content-Type", "application/json");
    if (!headers.has("Accept")) headers.set("Accept", "application/json");

    const finalUrl = buildBackendUrl(url);

    const res = await fetch(finalUrl, { ...options, headers });

    if (res.status === 401) {
      await logout();
      throw new Error("Session expired");
    }

    return res;
  };
}
