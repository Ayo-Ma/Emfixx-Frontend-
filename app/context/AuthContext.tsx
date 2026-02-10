"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";

/* =======================
   Types
======================= */

type AuthUser = {
  id: string;
  organizationId: string;
  organizationName: string;
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  roleId: string;
  roleName: string;
  departmentId?: string;
  departmentName?: string;
  isActive: boolean;
};

type AuthState = {
  token: string;
  refreshToken?: string;
  expiresAt: string;
  user: AuthUser;
  requirePasswordChange: boolean;
  isFirstLogin: boolean;
};

type AuthContextType = {
  auth: AuthState | null;
  loading: boolean;
  login: (authData: AuthState, rememberMe?: boolean) => void;
  logout: () => Promise<void>;
};

/* =======================
   Context
======================= */

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/* =======================
   Provider
======================= */

const API_BASEURL = process.env.NEXT_PUBLIC_API_BASEURL;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  /* Load persisted auth */
  useEffect(() => {
    console.log("AUTH STATE:", auth); // Debug log
    const stored =
      localStorage.getItem("auth") || sessionStorage.getItem("auth");

    if (stored) {
      setAuth(JSON.parse(stored));
    }

    setLoading(false);
  }, []); // Re-run when auth changes to log updates

  /* Login */
  const login = useCallback(
    (authData: AuthState, rememberMe = false) => {
      setAuth(authData);

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem("auth", JSON.stringify(authData));
    },
    []
  );

  /* Logout (API + cleanup) */
const logout = useCallback(async () => {
  try {
    if (auth?.token) {
      await fetch(`${API_BASEURL}/api/Auth/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
    }
  } catch (error) {
    console.warn("Logout API failed, clearing session anyway");
  } finally {
    setAuth(null);
    localStorage.removeItem("auth");
    sessionStorage.removeItem("auth");
    router.replace("/auth/login");
  }
}, [auth, router]);


  return (
    <AuthContext.Provider value={{ auth, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/* =======================
   Hook
======================= */

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
