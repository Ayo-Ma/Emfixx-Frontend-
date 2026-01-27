"use client";

import { useAuthFetch } from "app/lib/authFetch";
import { useEffect, useState, useCallback } from "react";

/* =========================
Types
========================= */
export type OrganizationDto = {
  id: string;
  organizationName: string;
  email: string;
  status: "Active" | "Suspended";
  createdAt: string;
};

interface UseOrganizationsResult {
  organizations: OrganizationDto[];
  organization: OrganizationDto | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  fetchOrganizationById: (id: string) => Promise<OrganizationDto | null>;
}

/* =========================
Hook
========================= */
export function useOrganizations(): UseOrganizationsResult {
  const authFetch = useAuthFetch();

  const [organizations, setOrganizations] = useState<OrganizationDto[]>([]);
  const [organization, setOrganization] = useState<OrganizationDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* =========================
  Fetch All Organizations
  ========================= */
  const fetchOrganizations = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await authFetch("/api/Organizations", {
        method: "GET",
      });

      if (!res.ok) {
        throw new Error("Failed to load organizations");
      }

      const data: OrganizationDto[] = await res.json();
      setOrganizations(data);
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
  Fetch Organization By ID
  ========================= */
  const fetchOrganizationById = useCallback(
    async (id: string): Promise<OrganizationDto | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await authFetch(`/api/Organizations/${id}`, {
          method: "GET",
        });

        if (!res.ok) {
          throw new Error("Failed to load organization");
        }

        const data: OrganizationDto = await res.json();
        setOrganization(data);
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
  Auto-load list
  ========================= */
  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  return {
    organizations,
    organization,
    isLoading,
    error,
    refetch: fetchOrganizations,
    fetchOrganizationById,
  };
}
