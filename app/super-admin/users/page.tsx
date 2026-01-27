"use client";

import React, { useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { PlusIcon, EyeIcon, Shield, Users } from "lucide-react";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { Button, KPICard } from "app/components/ui";
import { SubNav } from "app/components/common/SubNav";
import SuperAdminLayout from "../components/SuperAdminLayout";
import { AdministratorModal } from "../components/ui/AdministratorModal";


/* =========================
Types
========================= */
type Administrator = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  organization: string;
  status: "Active" | "Disabled";
  createdAt: string;
};

/* =========================
Mock Data (replace with API)
========================= */
const administrators: Administrator[] = [
  {
    id: "admin-001",
    fullName: "John Doe",
    email: "john.doe@abcmfg.com",
    role: "Organization Admin",
    organization: "ABC Manufacturing",
    status: "Active",
    createdAt: "2025-01-12",
  },
  {
    id: "admin-002",
    fullName: "Aisha Bello",
    email: "aisha@deltaenergy.com",
    role: "System Admin",
    organization: "Delta Energy Ltd",
    status: "Disabled",
    createdAt: "2024-11-03",
  },
  {
    id: "admin-003",
    fullName: "Samuel Okoye",
    email: "samuel@primelogistics.com",
    role: "Organization Admin",
    organization: "Prime Logistics",
    status: "Active",
    createdAt: "2025-02-01",
  },
];

const AdministratorsListPage: React.FC = () => {
  const { push } = useToast();

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] =
    useState<keyof Administrator>("fullName");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  /* =========================
Modal State
========================= */
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] =
    useState<"create" | "view" | "edit">("view");
  const [activeAdmin, setActiveAdmin] =
    useState<Administrator | null>(null);

  /* =========================
Actions
========================= */
  const openCreate = () => {
    setActiveAdmin(null);
    setModalMode("create");
    setModalOpen(true);
  };

  const openView = (admin: Administrator) => {
    setActiveAdmin(admin);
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
    const f = administrators.filter(
      (a) =>
        a.fullName.toLowerCase().includes(search.toLowerCase()) ||
        a.email.toLowerCase().includes(search.toLowerCase())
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
      navbarTitle="Administrators"
      navbarButtonText="Create Administrator"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
      apiUrl="/api/notifications"
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KPICard
          title="Total Administrators"
          icon={<Users className="w-5 h-5" />}
          apiUrl="/api/admins"
        />

        <KPICard
          title="Active Administrators"
          icon={<Shield className="w-5 h-5" />}
          apiUrl="/api/admins/active"
        />

        <KPICard
          title="Disabled Administrators"
          icon={<Shield className="w-5 h-5" />}
          apiUrl="/api/admins/disabled"
        />
      </div>

      <div className="flex flex-col w-full gap-4 mt-4">
        <SubNav
          title="Administrators"
          search={search}
          onSearch={setSearch}
          deleteDisabled={!selectedIds.size}
          onImport={handleImport}
          onExport={handleExport}
          onSort={(key, dir) => {
            setSortKey(key as keyof Administrator);
            setSortDir(dir);
          }}
          sortOptions={[
            { key: "fullName", label: "Name" },
            { key: "email", label: "Email" },
            { key: "role", label: "Role" },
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
          scrollableTarget="admin-scrollable"
        >
          <div
            id="admin-scrollable"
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
                              new Set(filtered.map((a) => a.id))
                            )
                          : setSelectedIds(new Set())
                      }
                    />
                  </th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Role</th>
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
                      colSpan={8}
                      className="p-4 text-center text-gray-500"
                    >
                      No administrators found
                    </td>
                  </tr>
                ) : (
                  filtered.map((admin) => (
                    <tr
                      key={admin.id}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="p-2 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(admin.id)}
                          onChange={() => toggleSelect(admin.id)}
                        />
                      </td>
                      <td className="p-2 font-medium">
                        {admin.fullName}
                      </td>
                      <td className="p-2">{admin.email}</td>
                      <td className="p-2">{admin.role}</td>
                      <td className="p-2">{admin.organization}</td>
                      <td className="p-2">
                        <StatusBadge status={admin.status} />
                      </td>
                      <td className="p-2">{admin.createdAt}</td>
                      <td className="p-2">
                        <Button
                          variant="outline"
                          onClick={() => openView(admin)}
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
      Administrator Modal
      ========================= */}
      {modalOpen && (
        <AdministratorModal
          open={modalOpen}
          mode={modalMode}
          // initial={activeAdmin ?? undefined}
          onClose={() => setModalOpen(false)}
        />
      )}
    </SuperAdminLayout>
  );
};

export default AdministratorsListPage;

/* =========================
Status Badge
========================= */
function StatusBadge({
  status,
}: {
  status: "Active" | "Disabled";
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