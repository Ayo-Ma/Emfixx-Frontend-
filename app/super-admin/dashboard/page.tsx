"use client";

import { useState } from "react";
import { KPICard } from "app/components/ui";
import { Building2, Users, Shield } from "lucide-react";
import SuperAdminLayout from "../components/SuperAdminLayout";
import { OrganizationModal } from "../components/ui/OrganizationModal";
import { AdministratorModal } from "../components/ui/AdministratorModal";
import { useRouter } from "next/navigation";

export default function SuperAdminDashboardPage() {

   const API_BASEURL = process.env.NEXT_PUBLIC_API_BASEURL;
   
  const router = useRouter();
  /* =========================
  Organization Modal State
  ========================= */
  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [orgModalMode, setOrgModalMode] =
    useState<"create" | "view" | "edit">("create");

  const openCreateOrganization = () => {
    setOrgModalMode("create");
    setOrgModalOpen(true);
  };

  /* =========================
  Administrator Modal State
  ========================= */
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminModalMode, setAdminModalMode] =
    useState<"create" | "view" | "edit">("create");

  const openCreateAdmin = () => {
    setAdminModalMode("create");
    setAdminModalOpen(true);
  };

  return (
    <SuperAdminLayout
      navbarTitle="Super Admin Dashboard"
      navbarButtonText="Export Report"
      navbarButtonLink="/super-admin/export"
      apiUrl="/api/notifications"
    >
      <div className="space-y-8">
        {/* =========================
        KPI Cards
        ========================= */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KPICard
            title="Total Organizations"
            icon={<Building2 className="w-5 h-5" />}
            apiUrl={`${API_BASEURL}/api/Organizations`}
            link="/super-admin/organizations"
          />

          <KPICard
            title="Awaiting Approval"
            icon={<Building2 className="w-5 h-5" />}
            apiUrl="/api/auth/signup?kpi=true"
            link="/super-admin/organizations"
          />

          <KPICard
            title="Suspended Organizations"
            icon={<Shield className="w-5 h-5" />}
            apiUrl="/api/Organization"
            link="/super-admin/organizations"
          />

          <KPICard
            title="Active Administrators"
            icon={<Users className="w-5 h-5" />}
            apiUrl="/api/Users"
            link="/super-admin/administrators"
          />
        </div>

        {/* =========================
        Activity & Quick Actions
        ========================= */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* System Activity */}
          <div className="p-6 bg-white border shadow-sm xl:col-span-2 rounded-2xl">
            <h4 className="mb-4 font-semibold text-gray-900">
              Recent System Activity
            </h4>

            <ul className="space-y-3 text-sm text-gray-700">
              <li>• Organization ABC Manufacturing created</li>
              <li>• Organization Admin account registered</li>
              <li>• Role permissions updated by Super Admin</li>
              <li>• Password reset initiated</li>
            </ul>
          </div>

          {/* Quick Actions */}
          <div className="p-6 bg-white border shadow-sm rounded-2xl">
            <h4 className="mb-4 font-semibold text-gray-900">
              Quick Actions
            </h4>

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

      {/* =========================
      Organization Modal
      ========================= */}
      {orgModalOpen && (
        <OrganizationModal
          open={orgModalOpen}
          mode={orgModalMode}
          
          initial={undefined}
          onClose={() => setOrgModalOpen(false)}
        />
      )}

      {/* =========================
      Administrator Modal
      ========================= */}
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