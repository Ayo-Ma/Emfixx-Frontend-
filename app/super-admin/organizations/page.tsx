/* eslint-disable @typescript-eslint/no-explicit-any */
// app/super-admin/organizations/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { PlusIcon, EyeIcon, Building2, Shield } from "lucide-react";

import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { Button, KPICard } from "app/components/ui";
import { SubNav } from "app/components/common/SubNav";
import SuperAdminLayout from "../components/SuperAdminLayout";
import OrganizationModal, { type OrganizationForm } from "../components/ui/OrganizationModal";
import { Loader } from "app/components/ui/views/Loader";

import {
  superAdminService,
  type OrganizationDto,
  type CreateOrganizationDto,
  type UpdateOrganizationDto,
} from "app/lib/services/super-admin.service";
import { useAuth } from "app/context/AuthContext";
import { ApiError } from "app/lib/apiClient";

const OrganizationsListPage: React.FC = () => {
  const { push } = useToast();
  const { auth } = useAuth();
  const token = auth?.token;

  const [organizations, setOrganizations] = useState<OrganizationDto[]>([]);
  const [loadingOrgs, setLoadingOrgs] = useState(false);
  const [orgError, setOrgError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<keyof OrganizationDto>("organizationName");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "view" | "edit">("view");
  const [activeOrg, setActiveOrg] = useState<OrganizationDto | null>(null);
  const [modalInitial, setModalInitial] = useState<OrganizationForm | undefined>(undefined);
  const [modalLoading, setModalLoading] = useState(false);

  /* =========================
     Delete Organization
  ========================= */
  const handleDelete = async (id: string) => {
    if (!token) return;

    try {
      await superAdminService.adminDeleteOrganization(id, token);
      push({ type: "success", message: "Organization deleted successfully" });
      await fetchOrganizations();
    } catch (e) {
      if (e instanceof ApiError) {
        push({ type: "error", message: e.message });
      }
    }
  };

  /* =========================
     Suspend Organization
  ========================= */
  const handleSuspend = async (id: string) => {
    if (!token) return;

    try {
      await superAdminService.suspendOrganization(id, token);
      push({ type: "success", message: "Organization suspended successfully" });
      await fetchOrganizations();
    } catch (e) {
      if (e instanceof ApiError) {
        push({ type: "error", message: e.message });
      }
    }
  };

  /* =========================
     Bulk Delete
  ========================= */
  const handleBulkDelete = async () => {
    if (!token || selectedIds.size === 0) return;
    
    try {
      // Show confirmation dialog
      const confirmed = window.confirm(
        `Are you sure you want to delete ${selectedIds.size} organization(s)? This action cannot be undone.`
      );
      
      if (!confirmed) return;
      
      // Delete all selected organizations
      await Promise.all(
        Array.from(selectedIds).map(id => 
          superAdminService.adminDeleteOrganization(id, token)
        )
      );
      
      push({ 
        type: "success", 
        message: `${selectedIds.size} organization(s) deleted successfully` 
      });
      
      setSelectedIds(new Set());
      await fetchOrganizations();
    } catch (e) {
      if (e instanceof ApiError) {
        push({ type: "error", message: e.message });
      }
    }
  };

  /* =========================
     Fetch Organizations
  ========================= */
  const fetchOrganizations = async () => {
    if (!token) return;

    try {
      setLoadingOrgs(true);
      setOrgError(null);

      const data = await superAdminService.getOrganizations(token);
      setOrganizations(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e instanceof ApiError) {
        setOrgError(`${e.message} (status ${e.status})`);

        // Handle 401 Unauthorized - token expired
        if (e.status === 401) {
          push({
            type: "error",
            message: "Your session has expired. Please log in again.",
          });
        }
      } else {
        setOrgError("Failed to load organizations");
      }
    } finally {
      setLoadingOrgs(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    void fetchOrganizations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* =========================
     Modal Handlers
  ========================= */
  const openCreate = () => {
    setActiveOrg(null);
    setModalMode("create");
    setModalOpen(true);
  };

  const openView = (org: OrganizationDto) => {
    setActiveOrg(org);
    setModalMode("view");
    setModalOpen(true);
  };

  const openEdit = (org: OrganizationDto) => {
    setActiveOrg(org);
    setModalMode("edit");
    setModalOpen(true);
  };

  // Load modal initial data when modal opens
  useEffect(() => {
    if (!modalOpen) {
      setModalInitial(undefined);
      setModalLoading(false);
      return;
    }
    
    let ignore = false;
    const load = async () => {
      setModalLoading(true);
      const result = await mapOrgToForm(activeOrg);
      if (!ignore) {
        setModalInitial(result);
        setModalLoading(false);
      }
    };
    load();
    
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen, modalMode, activeOrg]);

 /* =========================
   Map Organization to Form - WITH LOGO SUPPORT
========================= */
const mapOrgToForm = async (
  org: OrganizationDto | null,
): Promise<OrganizationForm | undefined> => {
  if (!org || !org.id) return undefined;

  // Fetch full details if in edit/view mode
  let fullDetails = null;
  if (org.id) {
    try {
      fullDetails = await superAdminService.adminGetOrganization(
        org.id,
        token!,
      );
      console.log("✅ Fetched organization details:", fullDetails);
    } catch (e) {
      console.error("❌ Failed to fetch organization details:", e);
    }
  }

  // Map departments from API response
  const departments = fullDetails?.departments?.map((dept: any) => ({
    name: dept.name,
    roles: dept.roles || [],
    children: dept.children || [],
  })) || [];

  return {
    id: org.id,
    organizationName: org.organizationName ?? "",
    address: fullDetails?.address ?? "",
    phone: org.phone ?? "",
    industry: org.industry ?? "Manufacturing",
    plan: org.subscriptionPlan ?? "Starter",
    status: (org.status as "Active" | "Suspended" | "Pending") ?? "Pending",
    adminEmail: org.email ?? "",
    maxUsers: org.maxActiveUsers ?? 5,
    defaultLanguage: fullDetails?.defaultLanguage ?? "en",
    country: fullDetails?.country ?? "",
    state: fullDetails?.state ?? "",
    city: fullDetails?.city ?? "",
    departments: departments,
    logoUrl: fullDetails?.logoUrl || org.logoUrl, 
  };
};

/* =========================
   Save Organization - FIXED
========================= */
/* =========================
   Save Organization - COMPLETE FIXED VERSION
========================= */
const handleSaveOrg = async (payload: OrganizationForm) => {
  if (!token) {
    push({ type: "error", message: "You are not authenticated" });
    return;
  }
  
  try {
    // Handle logo upload - Convert File to base64 or FormData
    let logoUrl = payload.logoUrl || "";
    
    if (payload.logo instanceof File) {
      // You need to implement logo upload endpoint
      // For now, convert to base64
      logoUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(payload.logo as File);
      });
    }

    // CREATE - All required fields must be present
    const body: CreateOrganizationDto = {
      organizationName: payload.organizationName,
      address: payload.address || "",
      email: payload.adminEmail,
      phone: payload.phone || "",
      industry: payload.industry,
      subscriptionPlan: payload.plan,
      defaultLanguage: payload.defaultLanguage,
      country: payload.country || "",
      state: payload.state || "",
      city: payload.city || "",
      street: payload.address || "", // Keep for backward compatibility
      maxActiveUsers: payload.maxUsers,
      logoUrl: logoUrl, // Use the uploaded logo URL
      currency: "USD",
      maxAssetHierarchyDepth: 5,
      inheritShutdownFlag: true,
      inheritCriticality: true,
      inheritPMStrategy: true,
      status: payload.status === "Pending" ? "pending" : 
        payload.status === "Active" ? "active" : 
        payload.status === "Suspended" ? "suspended" : 
        (typeof payload.status === "string" ? (payload.status as string).toLowerCase() : "pending"),
      departments: payload.departments.length > 0 ? payload.departments : undefined,
    };

    console.log("📤 Sending create payload:", JSON.stringify(body, null, 2));

    if (modalMode === "create") {
      await superAdminService.adminCreateOrganization(body, token);
      push({ type: "success", message: "Organization created successfully" });
    }

    // UPDATE - All fields should be optional, but include all that might change
    if (modalMode === "edit" && payload.id) {
      const updateBody: UpdateOrganizationDto = {
        organizationName: payload.organizationName,
        address: payload.address,
        email: payload.adminEmail,
        phone: payload.phone,
        industry: payload.industry,
        subscriptionPlan: payload.plan,
        defaultLanguage: payload.defaultLanguage,
        country: payload.country,
        state: payload.state,
        city: payload.city,
        street: payload.address,
        maxActiveUsers: payload.maxUsers,
        logoUrl: logoUrl, // Add logo URL to update
        currency: "USD", // Add missing fields
        maxAssetHierarchyDepth: 5,
        inheritShutdownFlag: true,
        inheritCriticality: true,
        inheritPMStrategy: true,
        // status property removed because it's not allowed in UpdateOrganizationDto
      };
      
      console.log("📤 Sending update payload:", JSON.stringify(updateBody, null, 2));
      
      await superAdminService.adminUpdateOrganization(payload.id, updateBody, token);
      push({ type: "success", message: "Organization updated successfully" });
    }

    await fetchOrganizations();
    setModalOpen(false);
  } catch (e) {
    console.error("❌ Save failed:", e);
    if (e instanceof ApiError) {
      push({ type: "error", message: `${e.message} (status ${e.status})` });
    } else {
      push({ type: "error", message: "Failed to save organization" });
    }
    throw e;
  }
};

  /* =========================
     Import/Export Handlers
  ========================= */
  const handleImport = () =>
    push({ type: "info", message: "Import not yet implemented" });
  
  const handleExport = () =>
    push({ type: "info", message: "Export not yet implemented" });

  /* =========================
     Filter & Sort
  ========================= */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();

    const f = organizations.filter((o) => {
      const name = (o.organizationName ?? "").toLowerCase();
      const email = (o.email ?? "").toLowerCase();
      return name.includes(q) || email.includes(q);
    });

    return [...f].sort((a, b) => {
      const aVal = String(a[sortKey] ?? "");
      const bVal = String(b[sortKey] ?? "");
      return sortDir === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    });
  }, [organizations, search, sortKey, sortDir]);

  /* =========================
     Selection
  ========================= */
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filtered.map((o) => o.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  /* =========================
     Calculate Stats
  ========================= */
  const totalOrgs = organizations.length;
  const suspendedOrgs = organizations.filter(
    (o) => (o.status ?? "").toLowerCase() === "suspended",
  ).length;
  const awaitingOrgs = organizations.filter((o) => {
    const s = (o.status ?? "").toLowerCase();
    return s === "pending" || s === "awaiting approval";
  }).length;
  const activeOrgs = organizations.filter(
    (o) => o.status?.toLowerCase() === "active",
  ).length;

  // Calculate week-over-week changes
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const recentOrgs = organizations.filter((o) => {
    if (!o.createdAt) return false;
    const createdDate = new Date(o.createdAt);
    return createdDate >= oneWeekAgo;
  });

  const recentActive = recentOrgs.filter(
    (o) => o.status?.toLowerCase() === "active",
  ).length;
  const recentSuspended = recentOrgs.filter(
    (o) => o.status?.toLowerCase() === "suspended",
  ).length;
  const recentAwaiting = recentOrgs.filter((o) => {
    const s = (o.status ?? "").toLowerCase();
    return s === "pending" || s === "awaiting approval";
  }).length;

  // Show full-page loader on initial load
  if (loadingOrgs && organizations.length === 0) {
    return (
      <SuperAdminLayout
        navbarTitle="Organizations"
        navbarButtonText="Create Organization"
        navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
        navbarButtonClick={openCreate}
        apiUrl="/api/super-admin/notifications"
        
      >

        
        <Loader  />

     
      </SuperAdminLayout>
    );
  }

  return (
    <SuperAdminLayout
      navbarTitle="Organizations"
      navbarButtonText="Create Organization"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
      apiUrl="/api/super-admin/notifications"
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Total Organizations"
          icon={<Building2 className="w-5 h-5" />}
          mainValue={totalOrgs}
          status={orgError ? "error" : "success"}
          statusText="Status"
          trendText={`+${recentOrgs.length} since last week`}
          trendDirection="up"
        />

        <KPICard
          title="Awaiting Approval"
          icon={<Building2 className="w-5 h-5" />}
          status="warning"
          statusText="Organizations awaiting review"
          mainValue={awaitingOrgs}
          trendText={`+${recentAwaiting} since last week`}
          trendDirection="up"
        />

        <KPICard
          title="Suspended Organizations"
          icon={<Shield className="w-5 h-5" />}
          mainValue={suspendedOrgs}
          status="error"
          statusText="Action required"
          trendText={`+${recentSuspended} since last week`}
          trendDirection="up"
        />

        <KPICard
          title="Active Organizations"
          icon={<Building2 className="w-5 h-5" />}
          mainValue={activeOrgs}
          status="success"
          statusText="Status"
          trendText={`+${recentActive} since last week`}
          trendDirection="up"
        />
      </div>

      <div className="flex flex-col w-full gap-6 mt-6">
        <div className="px-1">
          <SubNav
            title="Organizations"
            search={search}
            onSearch={setSearch}
            deleteDisabled={selectedIds.size === 0}
            onDelete={handleBulkDelete}
            onImport={handleImport}
            onExport={handleExport}
            onSort={(key, dir) => {
              setSortKey(key as keyof OrganizationDto);
              setSortDir(dir);
            }}
            sortOptions={[
              { key: "organizationName", label: "Organization" },
              { key: "email", label: "Email" },
              { key: "status", label: "Status" },
              { key: "createdAt", label: "Created Date" },
            ]}
            selectedCount={selectedIds.size}
          />
        </div>

        {orgError && (
          <div className="px-1 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{orgError}</p>
          </div>
        )}

        <InfiniteScroll
          dataLength={filtered.length}
          next={() => {}}
          hasMore={false}
          loader={<p className="p-4 text-center">Loading...</p>}
          scrollableTarget="org-scrollable"
        >
          <div
            id="org-scrollable"
            className="max-h-[calc(100vh-300px)] overflow-y-auto bg-white border rounded-2xl"
          >
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-[#00104c] text-white">
                <tr>
                  <th className="w-10 p-3">
                    <input
                      type="checkbox"
                      checked={
                        filtered.length > 0 &&
                        selectedIds.size === filtered.length
                      }
                      onChange={(e) => toggleSelectAll(e.target.checked)}
                    />
                  </th>
                  <th className="p-3 text-left">Organizations</th>
                  <th className="p-3 text-left">Plan</th>
                  <th className="p-3 text-left">Users</th>
                  <th className="p-3 text-left">Approved</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="w-32 p-3 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-gray-500">
                      No organizations found
                    </td>
                  </tr>
                ) : (
                  filtered.map((org) => (
                    <tr key={org.id} className="border-b hover:bg-gray-50">
                      <td className="p-2 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(org.id)}
                          onChange={() => toggleSelect(org.id)}
                        />
                      </td>
                      <td className="p-2 font-medium">
                        {org.organizationName ?? "—"}
                      </td>
                      <td className="p-2">{org.subscriptionPlan ?? "—"}</td>
                      <td className="p-2">{org.maxActiveUsers ?? "—"}</td>
                      <td className="p-2">
                        {org.createdAt
                          ? new Date(org.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "2-digit",
                              },
                            )
                          : "—"}
                      </td>
                      <td className="p-2">
                        <StatusBadge status={org.status ?? "Unknown"} />
                      </td>
                      <td className="p-2">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() => openView(org)}
                          >
                            <EyeIcon className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => openEdit(org)}
                          >
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </InfiniteScroll>
      </div>

      {/* Organization Modal */}
      {modalOpen && (
        <OrganizationModal
          open={modalOpen}
          mode={modalMode}
          initial={modalInitial}
          loading={modalLoading}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveOrg}
          onDelete={handleDelete}
          onSuspend={handleSuspend}
        />
      )}
    </SuperAdminLayout>
  );
};

/* =========================
   Status Badge Component
========================= */
function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const isActive = s === "active";
  const isSuspended = s === "suspended";
  const isPending =
    s === "pending" || s === "pending approval" || s === "awaiting approval";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        isActive
          ? "bg-green-100 text-green-800"
          : isSuspended
            ? "bg-red-100 text-red-800"
            : isPending
              ? "bg-yellow-100 text-yellow-800"
              : "bg-gray-100 text-gray-800"
      }`}
    >
      {status}
    </span>
  );
}

export default OrganizationsListPage;