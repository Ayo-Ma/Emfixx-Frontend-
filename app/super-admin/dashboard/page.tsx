/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { KPICard } from "app/components/ui";
import { Building2, Users, Shield } from "lucide-react";
import SuperAdminLayout from "../components/SuperAdminLayout";
import { OrganizationModal } from "../components/ui/OrganizationModal";
import { AdministratorModal } from "../components/ui/AdministratorModal";
import { useRouter } from "next/navigation";
import { superAdminService } from "app/lib/services/super-admin.service";
import { useAuth } from "app/context/AuthContext";
import { ApiError } from "app/lib/apiClient";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import {Loader} from "app/components/ui/views/Loader";

export default function SuperAdminDashboardPage() {
  const router = useRouter();
  const { auth } = useAuth();
  const { push } = useToast();
  const token = auth?.token;

  /* =========================
  KPI State
  ========================= */
  const [stats, setStats] = useState({
    totalOrganizations: 0,
    awaitingApproval: 0,
    suspendedOrganizations: 0,
    activeOrganizations: 0,
  });
  
  const [loadingStats, setLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  /* =========================
  Modal State
  ========================= */
  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const openCreateOrganization = () => {
    setOrgModalOpen(true);
  };

  const openCreateAdmin = () => {
    setAdminModalOpen(true);
  };

  /* =========================
  Fetch Dashboard Stats
  ========================= */
  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    (async () => {
      try {
        setLoadingStats(true);
        setStatsError(null);

        const dashboardStats = await superAdminService.getDashboardStats(token);
        
        if (!cancelled) {
          setStats(dashboardStats);
        }
      } catch (e) {
        if (!cancelled) {
          if (e instanceof ApiError) {
            setStatsError(e.message);
            
            // Handle 401 Unauthorized
            if (e.status === 401) {
              push({ 
                type: "error", 
                message: "Your session has expired. Please log in again." 
              });
            }
          } else {
            setStatsError("Failed to load dashboard stats");
          }
        }
      } finally {
        if (!cancelled) {
          setLoadingStats(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, push]);

  /* =========================
  Save Org from modal
  ========================= */
  const handleSaveOrg = async (payload: any) => {
    if (!token) return;

    try {
      const body = {
        organizationName: payload.organizationName,
        address: payload.address || "",
        email: payload.adminEmail,
        phone: payload.phone || "",
        industry: "",
        subscriptionPlan: payload.plan,
        defaultLanguage: "en",
        country: "",
        state: "",
        city: "",
        street: payload.address || "",
        maxActiveUsers: payload.maxUsers,
        logoUrl: "",
        currency: "USD",
        maxAssetHierarchyDepth: 5,
        inheritShutdownFlag: true,
        inheritCriticality: true,
        inheritPMStrategy: true,
        status: payload.status,
        departments: payload.departments.map((dept: string) => ({ name: dept })),
      };

      await superAdminService.createOrganization(body, token);
      push({ type: "success", message: "Organization created successfully" });

      // Refresh stats
      const dashboardStats = await superAdminService.getDashboardStats(token);
      setStats(dashboardStats);
      
      setOrgModalOpen(false);
    } catch (e) {
      if (e instanceof ApiError) {
        push({ type: "error", message: e.message });
        
        // Handle 401 Unauthorized
        if (e.status === 401) {
          push({ 
            type: "error", 
            message: "Your session has expired. Please log in again." 
          });
        }
      } else {
        push({ type: "error", message: "Failed to create organization" });
      }
    }
  };

  // Show full-page loader while loading
  if (loadingStats) {
    return (
      <SuperAdminLayout
        navbarTitle="Super Admin Dashboard"
        navbarButtonText="Export Report"
        navbarButtonLink="/super-admin/export"
        apiUrl="/api/notifications"
      >
        <Loader />
      </SuperAdminLayout>
    );
  }

  return (
    <SuperAdminLayout
      navbarTitle="Super Admin Dashboard"
      navbarButtonText="Export Report"
      navbarButtonLink="/super-admin/export"
      apiUrl="/api/notifications"
    >
      <div className="space-y-8">
        {/* KPI Cards with Skeleton */}
        {loadingStats ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="p-6 bg-white border rounded-2xl animate-pulse"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-5 w-5 bg-gray-200 rounded"></div>
                </div>
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KPICard
              title="Total Organizations"
              icon={<Building2 className="w-5 h-5" />}
              mainValue={stats.totalOrganizations}
              status={statsError ? "error" : "success"}
              statusText="Status"
              trendText="+5 since last week"
              trendDirection="up"
              link="/super-admin/organizations"
            />

            <KPICard
              title="Awaiting Approval"
              icon={<Building2 className="w-5 h-5" />}
              mainValue={stats.awaitingApproval}
              status="warning"
              statusText="Organizations awaiting review"
              trendText="+2 since last week"
              trendDirection="up"
              link="/super-admin/organizations"
            />

            <KPICard
              title="Suspended Organizations"
              icon={<Shield className="w-5 h-5" />}
              mainValue={stats.suspendedOrganizations}
              status="error"
              statusText="Action required"
              trendText="+8 since last week"
              trendDirection="up"
              link="/super-admin/organizations"
            />

            <KPICard
              title="Active Administrators"
              icon={<Users className="w-5 h-5" />}
              mainValue={stats.activeOrganizations}
              status="success"
              statusText="Status"
              trendText="+5 since last week"
              trendDirection="up"
              link="/super-admin/users"
            />
          </div>
        )}

        {statsError && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">Error: {statsError}</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="p-6 bg-white border shadow-sm xl:col-span-2 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-900">
                Recent System Activity
              </h4>
              <button
                onClick={() => router.push("/super-admin/audit-logs")}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                View All
              </button>
            </div>

            <ul className="space-y-3 text-sm text-gray-700">
              <li>• Organization ABC Manufacturing created</li>
              <li>• Organization Admin account registered</li>
              <li>• Role permissions updated by Super Admin</li>
              <li>• Password reset initiated</li>
            </ul>
          </div>

          <div className="p-6 bg-white border shadow-sm rounded-2xl">
            <h4 className="mb-4 font-semibold text-gray-900">Quick Action</h4>

            <div className="space-y-3">
              <button
                onClick={openCreateOrganization}
                className="w-full px-4 py-3 text-left text-sm transition bg-gray-50 rounded-xl hover:bg-gray-100 flex items-center gap-2"
              >
                <span className="text-gray-600">+</span>
                <span>Create Organization</span>
              </button>

              <button
                onClick={openCreateAdmin}
                className="w-full px-4 py-3 text-left text-sm transition bg-gray-50 rounded-xl hover:bg-gray-100 flex items-center gap-2"
              >
                <span className="text-gray-600">+</span>
                <span>Create Organization Admin</span>
              </button>

              <button
                onClick={() => router.push("/super-admin/roles")}
                className="w-full px-4 py-3 text-left text-sm transition bg-gray-50 rounded-xl hover:bg-gray-100 flex items-center gap-2"
              >
                <span className="text-gray-600">+</span>
                <span>Create Role</span>
              </button>

              <button
                onClick={() => router.push("/super-admin/audit-logs")}
                className="w-full px-4 py-3 text-left text-sm transition bg-gray-50 rounded-xl hover:bg-gray-100 flex items-center gap-2"
              >
                <span className="text-gray-600">🔍</span>
                <span>View Audit & History</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {orgModalOpen && (
        <OrganizationModal
          open={orgModalOpen}
          mode="create"
          initial={undefined}
          onClose={() => setOrgModalOpen(false)}
          onSave={handleSaveOrg}
        />
      )}

      {adminModalOpen && (
        <AdministratorModal
          open={adminModalOpen}
          mode="create"
          onClose={() => setAdminModalOpen(false)}
        />
      )}
    </SuperAdminLayout>
  );
}