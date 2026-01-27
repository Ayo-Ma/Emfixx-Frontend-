"use client";

import React, { useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { EyeIcon, FileText } from "lucide-react";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { Button, KPICard } from "app/components/ui";
import { SubNav } from "app/components/common/SubNav";
import SuperAdminLayout from "../components/SuperAdminLayout";

/* =========================
Types
========================= */
type AuditLog = {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  performedBy: string;
  organization: string;
  status: "Success" | "Failed";
  createdAt: string;
};

/* =========================
Mock Data (replace with API)
========================= */
const auditLogs: AuditLog[] = [
  {
    id: "audit-001",
    action: "Create Role",
    entity: "Role",
    entityId: "role-001",
    performedBy: "Admin User",
    organization: "Global",
    status: "Success",
    createdAt: "2025-01-25 10:15",
  },
  {
    id: "audit-002",
    action: "Update Asset",
    entity: "Asset",
    entityId: "asset-114",
    performedBy: "Maintenance Lead",
    organization: "ABC Manufacturing",
    status: "Success",
    createdAt: "2025-01-24 16:42",
  },
  {
    id: "audit-003",
    action: "Delete User",
    entity: "User",
    entityId: "user-019",
    performedBy: "System Admin",
    organization: "Delta Energy Ltd",
    status: "Failed",
    createdAt: "2025-01-23 09:10",
  },
];

const AuditHistoryPage: React.FC = () => {
  const { push } = useToast();

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<keyof AuditLog>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  /* =========================
Actions
========================= */
  const handleExport = () => {
    push({ type: "info", message: "Export not yet implemented" });
  };

  const openView = (log: AuditLog) => {
    push({
      type: "info",
      message: `Viewing audit log ${log.id}`,
    });
  };

  /* =========================
Filtering + Sorting
========================= */
  const filtered = useMemo(() => {
    const f = auditLogs.filter(
      (l) =>
        l.action.toLowerCase().includes(search.toLowerCase()) ||
        l.entity.toLowerCase().includes(search.toLowerCase()) ||
        l.performedBy.toLowerCase().includes(search.toLowerCase())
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
      navbarTitle="Audit & History"
      apiUrl="/api/notifications"
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KPICard
          title="Total Events"
          icon={<FileText className="w-5 h-5" />}
          apiUrl="/api/audit-logs"
        />

        <KPICard
          title="Successful Actions"
          icon={<FileText className="w-5 h-5" />}
          apiUrl="/api/audit-logs/success"
        />

        <KPICard
          title="Failed Actions"
          icon={<FileText className="w-5 h-5" />}
          apiUrl="/api/audit-logs/failed"
        />
      </div>

      <div className="flex flex-col w-full gap-4 mt-4">
        <SubNav
          title="Audit Logs"
          search={search}
          onSearch={setSearch}
          deleteDisabled = {true}
          exportDisabled = {true}
          importDisabled = {true}
          onExport={handleExport}
          onSort={(key, dir) => {
            setSortKey(key as keyof AuditLog);
            setSortDir(dir);
          }}
          sortOptions={[
            { key: "createdAt", label: "Date" },
            { key: "action", label: "Action" },
            { key: "entity", label: "Entity" },
            { key: "performedBy", label: "Performed By" },
            { key: "status", label: "Status" },
          ]}
          selectedCount={selectedIds.size}
        />

        <InfiniteScroll
          dataLength={filtered.length}
          next={() => {}}
          hasMore={false}
          loader={<p className="p-4 text-center">Loading...</p>}
          scrollableTarget="audit-scrollable"
        >
          <div
            id="audit-scrollable"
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
                              new Set(filtered.map((l) => l.id))
                            )
                          : setSelectedIds(new Set())
                      }
                    />
                  </th>
                  <th className="p-3 text-left">Action</th>
                  <th className="p-3 text-left">Entity</th>
                  <th className="p-3 text-left">Performed By</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Date</th>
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
                      No audit records found
                    </td>
                  </tr>
                ) : (
                  filtered.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="p-2 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(log.id)}
                          onChange={() => toggleSelect(log.id)}
                        />
                      </td>
                      <td className="p-2 font-medium">{log.action}</td>
                      <td className="p-2">{log.entity}</td>
                      <td className="p-2">{log.performedBy}</td>
                      <td className="p-2">
                        <AuditStatusBadge status={log.status} />
                      </td>
                      <td className="p-2">{log.createdAt}</td>
                      <td className="p-2">
                        <Button
                          variant="outline"
                          onClick={() => openView(log)}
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
    </SuperAdminLayout>
  );
};

export default AuditHistoryPage;

/* =========================
Status Badge
========================= */
function AuditStatusBadge({
  status,
}: {
  status: "Success" | "Failed";
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        status === "Success"
          ? "bg-green-100 text-green-700"
          : "bg-red-100 text-red-700"
      }`}
    >
      {status}
    </span>
  );
}