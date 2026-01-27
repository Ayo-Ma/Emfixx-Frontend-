"use client";

import { useAuthFetch } from "app/lib/authFetch";
import { useCallback, useEffect, useState } from "react";

/* =========================
Types
========================= */
export type AdminUserDto = {
  id: string;
  username: string;
  email: string;
  fullName: string;
  roleName: string;
  departmentName: string;
  isActive: boolean;
  createdAt: string;
};

interface UseAdminUsersResult {
  users: AdminUserDto[];
  user: AdminUserDto | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  fetchUserById: (id: string) => Promise<AdminUserDto | null>;
}

/* =========================
Hook
========================= */
export function useAdminUsers(): UseAdminUsersResult {
  const authFetch = useAuthFetch();

  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [user, setUser] = useState<AdminUserDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* =========================
  Fetch All Users
  ========================= */
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await authFetch("/api/admin/Users", {
        method: "GET",
      });

      if (!res.ok) {
        throw new Error("Failed to load users");
      }

      const data: AdminUserDto[] = await res.json();
      setUsers(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unknown error occurred");
      }
    } finally {
      setIsLoading(false);
    }
  }, [authFetch]);

  /* =========================
  Fetch User By ID
  ========================= */
  const fetchUserById = useCallback(
    async (id: string): Promise<AdminUserDto | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await authFetch(`/api/admin/Users/${id}`, {
          method: "GET",
        });

        if (!res.ok) {
          throw new Error("Failed to load user");
        }

        const data: AdminUserDto = await res.json();
        setUser(data);
        return data;
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Unknown error occurred");
        }
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [authFetch]
  );

  /* =========================
  Auto-load Users
  ========================= */
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    user,
    isLoading,
    error,
    refetch: fetchUsers,
    fetchUserById,
  };
}
