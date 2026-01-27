"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuthFetch } from "app/lib/authFetch";

/* =========================
Types
========================= */
export type RoleDto = {
  id: string;
  name: string;
  roleCategory: string;
  isSystemRole: boolean;
  userCount: number;
  createdAt: string;
};

interface UseRolesResult {
  roles: RoleDto[];
  role: RoleDto | null;
  isLoading: boolean;
  error: string | null;
  fetchRoles: () => Promise<void>;
  fetchRoleById: (id: string) => Promise<RoleDto | null>;
}

/* =========================
Hook
========================= */
export function useRoles(): UseRolesResult {
  const authFetch = useAuthFetch();

  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [role, setRole] = useState<RoleDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* =========================
  Fetch All Roles
  ========================= */
  const fetchRoles = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await authFetch("/api/admin/Roles", {
        method: "GET",
      });

      if (!res.ok) {
        throw new Error("Failed to load roles");
      }

      const data: RoleDto[] = await res.json();
      setRoles(data);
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
  Fetch Role By ID
  ========================= */
  const fetchRoleById = useCallback(
    async (id: string): Promise<RoleDto | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await authFetch(`/api/admin/Roles/${id}`, {
          method: "GET",
        });

        if (!res.ok) {
          throw new Error("Failed to load role");
        }

        const data: RoleDto = await res.json();
        setRole(data);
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
  Auto-load roles list
  ========================= */
  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  return {
    roles,
    role,
    isLoading,
    error,
    fetchRoles,
    fetchRoleById,
  };
}
