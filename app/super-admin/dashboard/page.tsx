"use client";

import { useEffect, useMemo, useState } from "react";
import { KPICard } from "app/components/ui";
import { Building2, Users, Shield } from "lucide-react";
import SuperAdminLayout from "../components/SuperAdminLayout";
import { OrganizationModal } from "../components/ui/OrganizationModal";
import { AdministratorModal } from "../components/ui/AdministratorModal";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "app/lib/apiClient";
import { useAuth } from "app/context/AuthContext";
import type { OrganizationForm } from "../components/ui/OrganizationModal";

type Organization = {
  id: string;
  organizationName: string;
  email?: string;
  status?: string;
  createdAt?: string;
};

type UserLike = {
  id: string;
  fullName?: string;
  email?: string;
  status?: string;
  isActive?: boolean;
  createdAt?: string;
  roleName?: string;
  roleId?: string;
  organizationId?: string;
};

export default function SuperAdminDashboardPage() {
  const router = useRouter();
  const { auth } = useAuth();
  const token = auth?.token;

  /* =========================
  KPI State
  ========================= */
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loadingOrgs, setLoadingOrgs] = useState(false);

  const [admins, setAdmins] = useState<UserLike[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);

  const [kpiError, setKpiError] = useState<string | null>(null);

  /* =========================
  Modal State
  ========================= */
  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [orgModalMode, setOrgModalMode] =
    useState<"create" | "view" | "edit">("create");

  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminModalMode, setAdminModalMode] =
    useState<"create" | "view" | "edit">("create");

  const openCreateOrganization = () => {
    setOrgModalMode("create");
    setOrgModalOpen(true);
  };

  const openCreateAdmin = () => {
    setAdminModalMode("create");
    setAdminModalOpen(true);
  };

  /* =========================
  Fetch KPI Data
  ========================= */
  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    (async () => {
      setKpiError(null);

      // Organizations
      try {
        setLoadingOrgs(true);
        const orgs = await apiFetch<Organization[]>("/api/Organizations", {
          method: "GET",
          token,
        });
        if (!cancelled) setOrganizations(Array.isArray(orgs) ? orgs : []);
      } catch (e) {
        if (!cancelled) {
          if (e instanceof ApiError) setKpiError(`Orgs: ${e.message}`);
          else setKpiError("Orgs: Failed to load");
          setOrganizations([]);
        }
      } finally {
        if (!cancelled) setLoadingOrgs(false);
      }

      // Administrators (endpoint may not exist yet)
      try {
        setLoadingAdmins(true);
        const users = await apiFetch<UserLike[]>("/api/Users", {
          method: "GET",
          token,
        });
        if (!cancelled) setAdmins(Array.isArray(users) ? users : []);
      } catch (e) {
        // don’t block the dashboard if this endpoint is missing
        if (!cancelled) {
          setAdmins([]);
        }
      } finally {
        if (!cancelled) setLoadingAdmins(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  /* =========================
  KPI Computations (from fetched lists)
  ========================= */
  const totalOrganizations = organizations.length;

  const awaitingApproval = useMemo(() => {
    // best effort: depends on backend status naming
    const pendingStatuses = new Set(["pending", "awaitingapproval", "awaiting approval"]);
    return organizations.filter((o) =>
      pendingStatuses.has((o.status ?? "").toLowerCase())
    ).length;
  }, [organizations]);

  const suspendedOrganizations = useMemo(() => {
    return organizations.filter(
      (o) => (o.status ?? "").toLowerCase() === "suspended"
    ).length;
  }, [organizations]);

  const activeAdministrators = useMemo(() => {
    if (!admins.length) return 0;
    return admins.filter((u) => {
      if (typeof u.isActive === "boolean") return u.isActive;
      const s = (u.status ?? "").toLowerCase();
      return s === "active" || s === "enabled";
    }).length;
  }, [admins]);

  /* =========================
  Save Org from modal (create only)
  ========================= */
  const handleSaveOrg = async (payload: OrganizationForm) => {
    if (!token) return;

    const body = {
      name: payload.organizationName,
      address: payload.address,
      phone: payload.phone,
      plan: payload.plan,
      status: payload.status,
      adminEmail: payload.adminEmail,
      maxUsers: payload.maxUsers,
    };

    await apiFetch("/api/Organizations", {
      method: "POST",
      token,
      body: JSON.stringify(body),
    });

    // refresh org list for KPI
    const orgs = await apiFetch<Organization[]>("/api/Organizations", {
      method: "GET",
      token,
    });
    setOrganizations(Array.isArray(orgs) ? orgs : []);
  };

  return (
    <SuperAdminLayout
      navbarTitle="Super Admin Dashboard"
      navbarButtonText="Export Report"
      navbarButtonLink="/super-admin/export"
      apiUrl="/api/notifications"
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KPICard
            title="Total Organizations"
            icon={<Building2 className="w-5 h-5" />}
            mainValue={loadingOrgs ? "—" : totalOrganizations}
            status={kpiError ? "warning" : "success"}
            statusText={kpiError ? "Partial data" : "Status"}
            link="/super-admin/organizations"
          />

          <KPICard
            title="Awaiting Approval"
            icon={<Building2 className="w-5 h-5" />}
            mainValue={loadingOrgs ? "—" : awaitingApproval}
            status="warning"
            statusText="Computed (needs endpoint)"
            link="/super-admin/organizations"
          />

          <KPICard
            title="Suspended Organizations"
            icon={<Shield className="w-5 h-5" />}
            mainValue={loadingOrgs ? "—" : suspendedOrganizations}
            status={kpiError ? "warning" : "success"}
            statusText="Computed"
            link="/super-admin/organizations"
          />

          <KPICard
            title="Active Administrators"
            icon={<Users className="w-5 h-5" />}
            mainValue={loadingAdmins ? "—" : activeAdministrators}
            status={admins.length ? "success" : "warning"}
            statusText={admins.length ? "Status" : "Pending endpoint"}
            link="/super-admin/users"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="p-6 bg-white border shadow-sm xl:col-span-2 rounded-2xl">
            <h4 className="mb-4 font-semibold text-gray-900">
              Recent System Activity
            </h4>

            <ul className="space-y-3 text-sm text-gray-700">
              <li>• Organization created</li>
              <li>• Admin account registered</li>
              <li>• Role permissions updated</li>
              <li>• Password reset initiated</li>
            </ul>

            {kpiError && (
              <p className="mt-4 text-xs text-red-600">
                KPI note: {kpiError}
              </p>
            )}
          </div>

          <div className="p-6 bg-white border shadow-sm rounded-2xl">
            <h4 className="mb-4 font-semibold text-gray-900">Quick Actions</h4>

            <div className="space-y-3">
              <button
                onClick={openCreateOrganization}
                className="w-full px-4 py-2 text-left transition bg-gray-100 rounded-xl hover:bg-gray-200"
              >
                + Create Organization
              </button>

              <button
                onClick={openCreateAdmin}
                className="w-full px-4 py-2 text-left transition bg-gray-100 rounded-xl hover:bg-gray-200"
              >
                + Create Organization Admin
              </button>

              <button
                onClick={() => router.push("/super-admin/audit-logs")}
                className="w-full px-4 py-2 text-left transition bg-gray-100 rounded-xl hover:bg-gray-200"
              >
                View Audit Logs
              </button>
            </div>
          </div>
        </div>
      </div>

      {orgModalOpen && (
        <OrganizationModal
          open={orgModalOpen}
          mode={orgModalMode}
          initial={undefined}
          onClose={() => setOrgModalOpen(false)}
          onSave={handleSaveOrg}
        />
      )}

      {adminModalOpen && (
        <AdministratorModal
          open={adminModalOpen}
          mode={adminModalMode}
          onClose={() => setAdminModalOpen(false)}
        />
      )}
    </SuperAdminLayout>
  );
}