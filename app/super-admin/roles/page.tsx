"use client";

import React, { useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { PlusIcon, EyeIcon, Shield } from "lucide-react";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { Button, KPICard } from "app/components/ui";
import { SubNav } from "app/components/common/SubNav";
import SuperAdminLayout from "../components/SuperAdminLayout";
import { RoleModal } from "../components/ui/RoleModal";

/* =========================
Types
========================= */
type Role = {
  id: string;
  name: string;
  organization: string;
  status: "Active" | "Inactive";
  description: string;
  createdAt: string;
};

/* =========================
Mock Data (replace with API)
========================= */
const roles: Role[] = [
  {
    id: "role-001",
    name: "System Administrator",
    organization: "Global",
    status: "Active",
    description: "Full system access",
    createdAt: "2025-01-10",
  },
  {
    id: "role-002",
    name: "Maintenance Technician",
    organization: "ABC Manufacturing",
    status: "Active",
    description: "Handles work orders and PMs",
    createdAt: "2025-01-22",
  },
  {
    id: "role-003",
    name: "Viewer",
    organization: "Delta Energy Ltd",
    status: "Inactive",
    description: "Read-only access",
    createdAt: "2024-12-02",
  },
];

const RolesListPage: React.FC = () => {
  const { push } = useToast();

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<keyof Role>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  /* =========================
Modal State
========================= */
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] =
    useState<"create" | "view" | "edit">("view");
  const [activeRole, setActiveRole] = useState<Role | null>(null);

  /* =========================
Actions
========================= */
  const openCreate = () => {
    setActiveRole(null);
    setModalMode("create");
    setModalOpen(true);
  };

  const openView = (role: Role) => {
    setActiveRole(role);
    setModalMode("view");
    setModalOpen(true);
  };

  const handleImport = () => {
    push({ type: "info", message: "Import not yet implemented" });
  };

  const handleExport = () => {
    push({ type: "info", message: "Export not yet implemented" });
  };

  /* =========================
Filtering + Sorting
========================= */
  const filtered = useMemo(() => {
    const f = roles.filter(
      (r) =>
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.organization.toLowerCase().includes(search.toLowerCase())
    );

    return [...f].sort((a, b) => {
      const aVal = String(a[sortKey]);
      const bVal = String(b[sortKey]);
      return sortDir === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    });
  }, [search, sortKey, sortDir]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <SuperAdminLayout
      navbarTitle="Roles"
      navbarButtonText="Create Role"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
      apiUrl="/api/roles"
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KPICard
          title="Total Roles"
          icon={<Shield className="w-5 h-5" />}
          apiUrl="/api/roles"
        />

        <KPICard
          title="Active Roles"
          icon={<Shield className="w-5 h-5" />}
          apiUrl="/api/roles/active"
        />

        <KPICard
          title="Inactive Roles"
          icon={<Shield className="w-5 h-5" />}
          apiUrl="/api/roles/inactive"
        />
      </div>

      <div className="flex flex-col w-full gap-4 mt-4">
        <SubNav
          title="Roles"
          search={search}
          onSearch={setSearch}
          deleteDisabled={!selectedIds.size}
          onImport={handleImport}
          onExport={handleExport}
          onSort={(key, dir) => {
            setSortKey(key as keyof Role);
            setSortDir(dir);
          }}
          sortOptions={[
            { key: "name", label: "Role Name" },
            { key: "organization", label: "Organization" },
            { key: "status", label: "Status" },
            { key: "createdAt", label: "Created Date" },
          ]}
          selectedCount={selectedIds.size}
        />

        <InfiniteScroll
          dataLength={filtered.length}
          next={() => {}}
          hasMore={false}
          loader={<p className="p-4 text-center">Loading...</p>}
          scrollableTarget="roles-scrollable"
        >
          <div
            id="roles-scrollable"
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
                          ? setSelectedIds(
                              new Set(filtered.map((r) => r.id))
                            )
                          : setSelectedIds(new Set())
                      }
                    />
                  </th>
                  <th className="p-3 text-left">Role Name</th>
                  <th className="p-3 text-left">Organization</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Created</th>
                  <th className="w-24 p-3 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-4 text-center text-gray-500"
                    >
                      No roles found
                    </td>
                  </tr>
                ) : (
                  filtered.map((role) => (
                    <tr
                      key={role.id}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="p-2 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(role.id)}
                          onChange={() => toggleSelect(role.id)}
                        />
                      </td>
                      <td className="p-2 font-medium">{role.name}</td>
                      <td className="p-2">{role.organization}</td>
                      <td className="p-2">
                        <StatusBadge status={role.status} />
                      </td>
                      <td className="p-2">{role.createdAt}</td>
                      <td className="p-2">
                        <Button
                          variant="outline"
                          onClick={() => openView(role)}
                        >
                          <EyeIcon className="w-4 h-4" />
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

      {/* =========================
      Role Modal
      ========================= */}
      {modalOpen && (
        <RoleModal
          open={modalOpen}
          mode={modalMode}
          onClose={() => setModalOpen(false)}
        />
      )}
    </SuperAdminLayout>
  );
};

export default RolesListPage;

/* =========================
Status Badge
========================= */
function StatusBadge({
  status,
}: {
  status: "Active" | "Inactive";
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        status === "Active"
          ? "bg-green-100 text-green-700"
          : "bg-gray-200 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
}