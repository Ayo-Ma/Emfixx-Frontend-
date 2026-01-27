"use client";

import React, { useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { PlusIcon, EyeIcon, Building2, Shield } from "lucide-react";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { Button, KPICard } from "app/components/ui";
import { SubNav } from "app/components/common/SubNav";
import SuperAdminLayout from "../components/SuperAdminLayout";
import { OrganizationModal } from "../components/ui/OrganizationModal";

/* =========================
Types
========================= */
type Organization = {
  id: string;
  name: string;
  status: "Active" | "Suspended";
  plan: string;
  users: number;
  createdAt: string;
};

/* =========================
Mock Data (replace with API)
========================= */
const organizations: Organization[] = [
  {
    id: "org-001",
    name: "ABC Manufacturing",
    status: "Active",
    plan: "Enterprise",
    users: 45,
    createdAt: "2025-01-12",
  },
  {
    id: "org-002",
    name: "Delta Energy Ltd",
    status: "Suspended",
    plan: "Professional",
    users: 18,
    createdAt: "2024-11-03",
  },
  {
    id: "org-003",
    name: "Prime Logistics",
    status: "Active",
    plan: "Starter",
    users: 6,
    createdAt: "2025-02-01",
  },
];

const OrganizationsListPage: React.FC = () => {
  const { push } = useToast();

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<keyof Organization>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  /* =========================
Modal State
========================= */
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] =
    useState<"create" | "view" | "edit">("view");
  const [activeOrg, setActiveOrg] = useState<Organization | null>(null);

  /* =========================
Actions
========================= */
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
    const f = organizations.filter((o) =>
      o.name.toLowerCase().includes(search.toLowerCase())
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
      navbarTitle="Organizations"
      navbarButtonText="Create Organization"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
      apiUrl="/api/super-admin/notifications"
    >
           {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <KPICard
            title="Total Organizations"
            icon={<Building2 className="w-5 h-5" />}
            apiUrl="/api/Organizations"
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
            { key: "name", label: "Name" },
            { key: "plan", label: "Plan" },
            { key: "users", label: "Users" },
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
                          ? setSelectedIds(
                              new Set(filtered.map((o) => o.id))
                            )
                          : setSelectedIds(new Set())
                      }
                    />
                  </th>
                  <th className="p-3 text-left">Organization</th>
                  <th className="p-3 text-left">Plan</th>
                  <th className="p-3 text-left">Users</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Created</th>
                  <th className="w-24 p-3 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-4 text-center text-gray-500"
                    >
                      No organizations found
                    </td>
                  </tr>
                ) : (
                  filtered.map((org) => (
                    <tr
                      key={org.id}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="p-2 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(org.id)}
                          onChange={() => toggleSelect(org.id)}
                        />
                      </td>
                      <td className="p-2 font-medium">{org.name}</td>
                      <td className="p-2">{org.plan}</td>
                      <td className="p-2">{org.users}</td>
                      <td className="p-2">
                        <StatusBadge status={org.status} />
                      </td>
                      <td className="p-2">{org.createdAt}</td>
                      <td className="p-2">
                        <Button
                          variant="outline"
                          // size="sm"
                          onClick={() => openView(org)}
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
      Organization Modal
      ========================= */}
      {modalOpen && (
        <OrganizationModal
          open={modalOpen}
          mode={modalMode}
          initial={undefined}
        
          onClose={() => setModalOpen(false)}
        />
      )}
    </SuperAdminLayout>
  );
};

export default OrganizationsListPage;

/* =========================
Status Badge
========================= */
function StatusBadge({ status }: { status: "Active" | "Suspended" }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        status === "Active"
          ? "bg-green-100 text-green-700"
          : "bg-red-100 text-red-700"
      }`}
    >
      {status}
    </span>
  );
}
