/* eslint-disable @typescript-eslint/no-explicit-any */
// app/lib/apiClient.ts

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function onRefreshed(token: string) {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
}

function addRefreshSubscriber(callback: (token: string) => void) {
  refreshSubscribers.push(callback);
}

// Helper function to safely access localStorage/sessionStorage
function getStorageItem(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key) || sessionStorage.getItem(key);
  } catch (error) {
    console.error(`Error accessing storage key "${key}":`, error);
    return null;
  }
}

function setStorageItem(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    // Try to update in the same storage where auth was originally stored
    if (localStorage.getItem("auth")) {
      localStorage.setItem(key, value);
    } else if (sessionStorage.getItem("auth")) {
      sessionStorage.setItem(key, value);
    } else {
      // Default to localStorage
      localStorage.setItem(key, value);
    }
  } catch (error) {
    console.error(`Error setting storage key "${key}":`, error);
  }
}

function removeStorageItem(key: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing storage key "${key}":`, error);
  }
}

function getAuthData(): any {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem("auth") || sessionStorage.getItem("auth");
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error("Error getting auth data:", error);
    return null;
  }
}

function updateAuthData(updates: any): void {
  if (typeof window === "undefined") return;
  try {
    const authData = getAuthData();
    if (authData) {
      const updatedAuth = { ...authData, ...updates };
      const storage = localStorage.getItem("auth") ? localStorage : sessionStorage;
      storage.setItem("auth", JSON.stringify(updatedAuth));
    }
  } catch (error) {
    console.error("Error updating auth data:", error);
  }
}

// Handle session expiration - clear all auth data and redirect to login
function handleSessionExpired(): void {
  if (typeof window === "undefined") return;
  
  // Clear all auth-related data
  removeStorageItem("auth");
  removeStorageItem("token");
  removeStorageItem("refreshToken");
  
  // Redirect to login page
  window.location.href = "/auth/login";
}

export async function apiFetch<T = unknown>(
  url: string,
  options: {
    method?: string;
    token?: string;
    body?: string;
    headers?: Record<string, string>;
  } = {}
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASEURL || "";
  const fullUrl = `${baseUrl}${url}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  try {
    const response = await fetch(fullUrl, {
      method: options.method || "GET",
      headers,
      body: options.body,
    });

    // Handle 401 - Token Expired
    if (response.status === 401) {
      const authData = getAuthData();
      const refreshToken = authData?.refreshToken;
      
      if (!refreshToken) {
        // No refresh token available, session expired
        handleSessionExpired();
        throw new ApiError("Session expired. Please login again.", 401);
      }

      // Try to refresh token
      if (!isRefreshing) {
        isRefreshing = true;

        try {
          // Call backend refresh endpoint (note: capital A in Auth)
          const refreshResponse = await fetch(`${baseUrl}/api/Auth/refresh-token`, {
            method: "POST",
            headers: { 
              "Content-Type": "application/json",
              "Accept": "application/json"
            },
            body: JSON.stringify({ refreshToken }),
          });

          if (!refreshResponse.ok) {
            // Refresh failed, clear everything and redirect
            isRefreshing = false;
            handleSessionExpired();
            throw new ApiError("Session expired. Please login again.", 401);
          }

          const refreshData = await refreshResponse.json();
          const newToken = refreshData.token;
          const newRefreshToken = refreshData.refreshToken;
          const newExpiresAt = refreshData.expiresAt;

          // Update auth data in storage
          updateAuthData({
            token: newToken,
            refreshToken: newRefreshToken,
            expiresAt: newExpiresAt,
          });

          isRefreshing = false;
          onRefreshed(newToken);

          // Retry original request with new token
          headers.Authorization = `Bearer ${newToken}`;
          const retryResponse = await fetch(fullUrl, {
            method: options.method || "GET",
            headers,
            body: options.body,
          });

          if (!retryResponse.ok) {
            const errorData = await retryResponse.json().catch(() => ({}));
            throw new ApiError(
              errorData.message || `Request failed: ${retryResponse.statusText}`,
              retryResponse.status
            );
          }

          // Handle 204 No Content
          if (retryResponse.status === 204) {
            return undefined as T;
          }

          return retryResponse.json();
        } catch (error) {
          isRefreshing = false;
          throw error;
        }
      } else {
        // Token refresh already in progress, wait for it
        return new Promise((resolve, reject) => {
          addRefreshSubscriber((token: string) => {
            headers.Authorization = `Bearer ${token}`;
            fetch(fullUrl, {
              method: options.method || "GET",
              headers,
              body: options.body,
            })
              .then((res) => {
                if (res.status === 204) {
                  resolve(undefined as T);
                  return undefined;
                }
                return res.json();
              })
              .then((data) => {
                if (data !== undefined) {
                  resolve(data);
                }
              })
              .catch(reject);
          });
        });
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.message || `Request failed: ${response.statusText}`,
        response.status
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      error instanceof Error ? error.message : "Network error",
      0
    );
  }
}