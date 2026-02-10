"use client";

import React, { useEffect, useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { PlusIcon, EyeIcon, Building2, Shield } from "lucide-react";

import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { Button, KPICard } from "app/components/ui";
import { SubNav } from "app/components/common/SubNav";
import SuperAdminLayout from "../components/SuperAdminLayout";
import { OrganizationModal } from "../components/ui/OrganizationModal";
import type { OrganizationForm } from "../components/ui/OrganizationModal";

import { apiFetch, ApiError } from "app/lib/apiClient";
import { useAuth } from "app/context/AuthContext";

type Organization = {
  id: string;
  organizationName: string;
  email?: string;
  status?: string;
  createdAt?: string;
};

const OrganizationsListPage: React.FC = () => {
  const { push } = useToast();
  const { auth } = useAuth();
  const token = auth?.token;

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loadingOrgs, setLoadingOrgs] = useState(false);
  const [orgError, setOrgError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] =
    useState<keyof Organization>("organizationName");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "view" | "edit">(
    "view",
  );
  const [activeOrg, setActiveOrg] = useState<Organization | null>(null);

  const fetchOrganizations = async () => {
    if (!token) return;

    try {
      setLoadingOrgs(true);
      setOrgError(null);

      const data = await apiFetch<Organization[]>("/api/Organizations", {
        method: "GET",
        token,
      });

      setOrganizations(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e instanceof ApiError) {
        setOrgError(`${e.message} (status ${e.status})`);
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

  const openCreate = () => {
    setActiveOrg(null);
    setModalMode("create");
    setModalOpen(true);
  };

  const openView = (org: Organization) => {
    setActiveOrg(org);
    setModalMode("view");
    setModalOpen(true);
  };

  const openEdit = (org: Organization) => {
    setActiveOrg(org);
    setModalMode("edit");
    setModalOpen(true);
  };

  const mapOrgToForm = (
    org: Organization | null,
  ): OrganizationForm | undefined => {
    if (!org) return undefined;

    return {
      id: org.id,
      organizationName: org.organizationName ?? "",
      address: "",
      phone: "",
      plan: "Starter",
      status: (org.status as "Active" | "Suspended") ?? "Active",
      adminEmail: org.email ?? "",
      maxUsers: 5,
    };
  };

  const handleSaveOrg = async (payload: OrganizationForm) => {
    if (!token) {
      push({ type: "error", message: "You are not authenticated" });
      return;
    }

    try {
      const body = {
        organizationName: payload.organizationName,
        address: payload.address,
        phone: payload.phone,
        plan: payload.plan,
        status: payload.status,
        adminEmail: payload.adminEmail,
        maxUsers: payload.maxUsers,
      };

      if (modalMode === "create") {
        await apiFetch("/api/Organizations", {
          method: "POST",
          token,
          body: JSON.stringify(body),
        });
        push({ type: "success", message: "Organization created" });
      }

      if (modalMode === "edit" && payload.id) {
        await apiFetch(`/api/Organizations/${payload.id}`, {
          method: "PUT",
          token,
          body: JSON.stringify(body),
        });
        push({ type: "success", message: "Organization updated" });
      }

      await fetchOrganizations();
    } catch (e) {
      if (e instanceof ApiError) {
        push({ type: "error", message: e.message });
      } else {
        push({ type: "error", message: "Failed to save organization" });
      }
      throw e; // let modal decide whether to close (if it closes only on success)
    }
  };

  const handleImport = () =>
    push({ type: "info", message: "Import not yet implemented" });
  const handleExport = () =>
    push({ type: "info", message: "Export not yet implemented" });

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

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalOrgs = organizations.length;
  const suspendedOrgs = organizations.filter(
    (o) => (o.status ?? "").toLowerCase() === "suspended",
  ).length;

  return (
    <SuperAdminLayout
      navbarTitle="Organizations"
      navbarButtonText="Create Organization"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
      apiUrl="/api/super-admin/notifications"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KPICard
          title="Total Organizations"
          icon={<Building2 className="w-5 h-5" />}
          mainValue={loadingOrgs ? "—" : totalOrgs}
          status={orgError ? "error" : "success"}
          statusText={orgError ? "Unavailable" : "Loaded"}
          link="/super-admin/organizations"
        />

        <KPICard
          title="Awaiting Approval"
          icon={<Building2 className="w-5 h-5" />}
          status="warning"
          statusText="Pending endpoint"
          mainValue="—"
          link="/super-admin/organizations"
        />

        <KPICard
          title="Suspended Organizations"
          icon={<Shield className="w-5 h-5" />}
          mainValue={loadingOrgs ? "—" : suspendedOrgs}
          status={orgError ? "error" : "success"}
          statusText={orgError ? "Unavailable" : "Computed"}
          link="/super-admin/organizations"
        />
      </div>

      <div className="flex flex-col w-full gap-4 mt-4">
        <SubNav
          title="Organizations"
          search={search}
          onSearch={setSearch}
          deleteDisabled={!selectedIds.size}
          onImport={handleImport}
          onExport={handleExport}
          onSort={(key, dir) => {
            setSortKey(key as keyof Organization);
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

        {loadingOrgs && (
          <p className="text-sm text-gray-500">Loading organizations...</p>
        )}

        {orgError && <p className="text-sm text-red-600">Error: {orgError}</p>}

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
                      onChange={(e) =>
                        e.target.checked
                          ? setSelectedIds(new Set(filtered.map((o) => o.id)))
                          : setSelectedIds(new Set())
                      }
                    />
                  </th>
                  <th className="p-3 text-left">Organization</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Created</th>
                  <th className="w-32 p-3 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-500">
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
                      <td className="p-2">{org.email ?? "—"}</td>
                      <td className="p-2">
                        <StatusBadge status={org.status ?? "Unknown"} />
                      </td>
                      <td className="p-2">{org.createdAt ?? "—"}</td>
                      <td className="p-2 flex gap-2">
                        <Button variant="outline" onClick={() => openView(org)}>
                          <EyeIcon className="w-4 h-4" />
                        </Button>

                        <Button variant="outline" onClick={() => openEdit(org)}>
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </InfiniteScroll>
      </div>

      {modalOpen && (
        <OrganizationModal
          open={modalOpen}
          mode={modalMode}
          initial={mapOrgToForm(activeOrg)}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveOrg}
        />
      )}
    </SuperAdminLayout>
  );
};

export default OrganizationsListPage;

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const isActive = s === "active";
  const isSuspended = s === "suspended";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        isActive
          ? "bg-green-100 text-green-700"
          : isSuspended
            ? "bg-red-100 text-red-700"
            : "bg-gray-200 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
}
