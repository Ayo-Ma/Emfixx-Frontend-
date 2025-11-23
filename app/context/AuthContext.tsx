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

type User = {
  id: string;
  name: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  rememberMe?: boolean;
};

type AuthContextType = {
  user: User | null;
  login: (userData: User, rememberMe?: boolean) => void;
  logout: () => void;
  refreshAccessToken: () => Promise<void>;
  loading: boolean; // 👈 add this
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const API_BASEURL = process.env.NEXT_PUBLIC_API_BASEURL;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // 👈 add this
  const router = useRouter();

  // Load user from storage on mount
  useEffect(() => {
    const savedUser =
      localStorage.getItem("user") || sessionStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false); // 👈 stop loading after check
  }, []);

  const login = (userData: User, rememberMe = false) => {
    setUser(userData);
    if (rememberMe) {
      localStorage.setItem("user", JSON.stringify(userData));
    } else {
      sessionStorage.setItem("user", JSON.stringify(userData));
    }
    router.push("/dashboard");
  };

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");
    router.replace("/login");
  }, [router]);

  const refreshAccessToken = useCallback(async () => {
    if (!user?.refreshToken) return;

    try {
      const res = await fetch(`${API_BASEURL}/api/v1/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "text/plain" },
        body: JSON.stringify({ refreshToken: user.refreshToken }),
      });

      if (!res.ok) {
        logout();
        return;
      }

      const data = await res.json();

      const updatedUser: User = {
        id: data.userId,
        name: `${data.firstName} ${data.lastName}`,
        email: data.email,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      };

      setUser(updatedUser);

      if (localStorage.getItem("user"))
        localStorage.setItem("user", JSON.stringify(updatedUser));
      else if (sessionStorage.getItem("user"))
        sessionStorage.setItem("user", JSON.stringify(updatedUser));
    } catch (error) {
      logout();
    }
  }, [user, logout]);
  

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(refreshAccessToken, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user, refreshAccessToken]);

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshAccessToken, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
