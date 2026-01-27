import { useAuth } from "app/context/AuthContext";

export function useAuthFetch() {
  const { auth, logout } = useAuth();

  return async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers);

    // Attach token only if present
    if (auth?.token) {
      headers.set("Authorization", `Bearer ${auth.token}`);
    }

    // Set defaults only if not already set
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }

    const res = await fetch(url, {
      ...options,
      headers,
    });

    // 🔐 Token expired / unauthorized
    if (res.status === 401) {
      await logout();
      throw new Error("Session expired");
    }

    return res;
  };
}
