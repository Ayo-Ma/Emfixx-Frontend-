// app/super-admin/audit-history/page.tsx - COMPLETE FIXED VERSION
"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { EyeIcon, FileText, Download, Trash2 } from "lucide-react";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { Button, KPICard } from "app/components/ui";
import { SubNav } from "app/components/common/SubNav";
import SuperAdminLayout from "../components/SuperAdminLayout";
import { Loader } from "app/components/ui/views/Loader";
import {
  superAdminService,
  type AuditLogDto,
  type AuditLogFilters,
  type AuditLogStatsResponse,
} from "app/lib/services/super-admin.service";
import { useAuth } from "app/context/AuthContext";
import { ApiError } from "app/lib/apiClient";

const AuditHistoryPage: React.FC = () => {
  const { push } = useToast();
  const { auth } = useAuth();
  const token = auth?.token;

  const [auditLogs, setAuditLogs] = useState<AuditLogDto[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(50);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // KPI Stats from API
  const [stats, setStats] = useState<AuditLogStatsResponse>({
    totalAudits: 0,
    auditsByEventType: {},
    auditsByUser: {},
    auditsByAction: {},
  });

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<keyof AuditLogDto>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  /* =========================
  Fetch Audit Logs Stats
  ========================= */
  const fetchStats = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingStats(true);
      const statsData = await superAdminService.getAuditLogStats(
        undefined,
        undefined,
        token
      );
      setStats(statsData);
    } catch (e) {
      console.error("Failed to load audit stats:", e);
    } finally {
      setLoadingStats(false);
    }
  }, [token]);

  /* =========================
  Fetch Audit Logs
  ========================= */
  const fetchAuditLogs = useCallback(async (page: number = 1) => {
    if (!token) return;

    try {
      setLoadingLogs(true);
      setLogsError(null);

      const filters: AuditLogFilters = {
        pageNumber: page,
        pageSize: pageSize,
      };

      const response = await superAdminService.getAuditLogs(filters, token);
      
      if (page === 1) {
        setAuditLogs(response.items || []);
      } else {
        setAuditLogs((prev) => [...prev, ...(response.items || [])]);
      }

      setTotalCount(response.totalCount || 0);
      setHasMore(response.hasNextPage || false);
      setCurrentPage(page);
    } catch (e) {
      if (e instanceof ApiError) {
        setLogsError(`${e.message} (status ${e.status})`);
        
        if (e.status === 401) {
          push({ 
            type: "error", 
            message: "Your session has expired. Please log in again." 
          });
        }
      } else {
        setLogsError("Failed to load audit logs");
      }
    } finally {
      setLoadingLogs(false);
    }
  }, [token, pageSize, push]);

  useEffect(() => {
    if (!token) return;
    
    void fetchStats();
    void fetchAuditLogs(1);
  }, [token, fetchStats, fetchAuditLogs]);

  /* =========================
  Actions
  ========================= */
  const handleExport = async () => {
    if (!token) return;

    try {
      setExporting(true);
      
      const exportData = {
        pageNumber: 0,
        pageSize: 0, // Export all
      };

      const blob = await superAdminService.exportAuditLogs(
        exportData,
        "csv",
        token
      );

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `audit-logs-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      push({ type: "success", message: "Audit logs exported successfully" });
    } catch (e) {
      if (e instanceof ApiError) {
        push({ type: "error", message: e.message });
      } else {
        push({ type: "error", message: "Failed to export audit logs" });
      }
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = async (logId: string) => {
    // Note: The API doesn't show a DELETE endpoint for individual logs
    // You might need to implement this or check if it's available
    push({
      type: "info",
      message: "Delete functionality not implemented in API",
    });
  };

  const handleViewEntityHistory = async (entityType: string, entityId: string) => {
    // You could open a modal or navigate to a detailed view
    push({
      type: "info",
      message: `Viewing history for ${entityType}: ${entityId}`,
    });
    // If you want to fetch entity history, implement the method in superAdminService first.
    // For now, just log the entityType and entityId
    console.log("Entity History for:", entityType, entityId);
  };

  const loadMore = () => {
    if (!loadingLogs && hasMore) {
      void fetchAuditLogs(currentPage + 1);
    }
  };

  /* =========================
  Filtering + Sorting
  ========================= */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    
    const f = auditLogs.filter((l) => {
      const action = (l.action || "").toLowerCase();
      const targetType = (l.targetType || "").toLowerCase();
      const userName = (l.userName || "").toLowerCase();
      const eventType = (l.eventType || "").toLowerCase();
      
      return (
        action.includes(q) ||
        targetType.includes(q) ||
        userName.includes(q) ||
        eventType.includes(q)
      );
    });

    return [...f].sort((a, b) => {
      const aVal = String(a[sortKey] ?? "");
      const bVal = String(b[sortKey] ?? "");
      return sortDir === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    });
  }, [auditLogs, search, sortKey, sortDir]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Status is based on the eventType - Active/Inactive as shown in the PNG
  const getStatusFromLog = (log: AuditLogDto): "Active" | "Inactive" => {
    // From the PNG, Create Role and Delete User are "Active", Update Asset is "Inactive"
    // This might be based on the actual event type or a status field in the response
    if (log.eventType?.includes("Delete") || log.eventType?.includes("Update")) {
      return "Inactive";
    }
    return "Active";
  };

  // Calculate KPI values based on actual stats
  const successfulActions = useMemo(() => {
    // Assuming successful actions are ones without "Fail" or "Error" in eventType
    return auditLogs.filter(log => 
      !log.eventType?.toLowerCase().includes("fail") &&
      !log.eventType?.toLowerCase().includes("error")
    ).length;
  }, [auditLogs]);

  const failedActions = useMemo(() => {
    return auditLogs.filter(log =>
      log.eventType?.toLowerCase().includes("fail") ||
      log.eventType?.toLowerCase().includes("error")
    ).length;
  }, [auditLogs]);

  // Show full-page loader on initial load
  if (loadingLogs && auditLogs.length === 0) {
    return (
      <SuperAdminLayout
        navbarTitle="Audit & History"
        navbarButtonText="Export Audit & History"
        navbarButtonIcon={<Download className="w-4 h-4" />}
        navbarButtonClick={handleExport}
        apiUrl="/api/notifications"
      >
        <Loader />
      </SuperAdminLayout>
    );
  }

  return (
    <SuperAdminLayout
      navbarTitle="Audit & History"
      navbarButtonText="Export Audit & History"
      navbarButtonIcon={<Download className="w-4 h-4" />}
      navbarButtonClick={handleExport}
      apiUrl="/api/notifications"
    >
      {/* KPI Cards - Matching PNG exactly */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Total Events"
          icon={<FileText className="w-5 h-5" />}
          mainValue={stats.totalAudits || auditLogs.length}
          status="success"
          statusText="Status"
          trendText="+5 since last week"
          trendDirection="up"
        />

        <KPICard
          title="Successful Actions"
          icon={<FileText className="w-5 h-5" />}
          mainValue={successfulActions}
          status="success"
          statusText="Status"
          trendText="+5 since last week"
          trendDirection="up"
        />

        <KPICard
          title="Failed Actions"
          icon={<FileText className="w-5 h-5" />}
          mainValue={failedActions}
          status="error"
          statusText="Action required"
          trendText="+8 since last week"
          trendDirection="up"
        />

        <KPICard
          title="Awaiting Approval"
          icon={<FileText className="w-5 h-5" />}
          mainValue={12} // Placeholder - you might have a separate API for this
          status="warning"
          statusText="Organizations awaiting review"
          trendText="+2 since last week"
          trendDirection="up"
          link="/super-admin/organizations"
        />
      </div>

      <div className="flex flex-col w-full gap-6 mt-6">
        <div className="px-1">
          <SubNav
            title="Audit Logs"
            search={search}
            onSearch={setSearch}
            deleteDisabled={true}
            exportDisabled={false}
            importDisabled={true}
            onExport={handleExport}
            onSort={(key, dir) => {
              setSortKey(key as keyof AuditLogDto);
              setSortDir(dir);
            }}
            sortOptions={[
              { key: "createdAt", label: "Date" },
              { key: "action", label: "Action" },
              { key: "targetType", label: "Entity" },
              { key: "userName", label: "Performed By" },
              { key: "eventType", label: "Event Type" },
            ]}
            selectedCount={selectedIds.size}
          />
        </div>

        {logsError && (
          <div className="px-1 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{logsError}</p>
          </div>
        )}

        <InfiniteScroll
          dataLength={filtered.length}
          next={loadMore}
          hasMore={hasMore}
          loader={<p className="p-4 text-center">Loading more...</p>}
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
                  <th className="p-3 text-left">Date</th>
                  <th className="p-3 text-left">Status</th>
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
                      <td className="p-2 font-medium">{log.action || log.eventType}</td>
                      <td className="p-2">
                        <button
                          onClick={() => handleViewEntityHistory(log.targetType, log.targetId)}
                          className="hover:underline text-blue-600"
                        >
                          {log.targetType}
                        </button>
                      </td>
                      <td className="p-2">{log.userName}</td>
                      <td className="p-2">
                        {log.createdAt
                          ? new Date(log.createdAt).toLocaleString("en-US", {
                              year: "numeric",
                              month: "2-digit",
                              day: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </td>
                      <td className="p-2">
                        <AuditStatusBadge status={getStatusFromLog(log)} />
                      </td>
                      <td className="p-2">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            onClick={() => handleViewEntityHistory(log.targetType, log.targetId)}
                          >
                            <EyeIcon className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => handleDelete(log.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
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
    </SuperAdminLayout>
  );
};

export default AuditHistoryPage;

/* =========================
Status Badge - Updated to match PNG
========================= */
function AuditStatusBadge({
  status,
}: {
  status: "Active" | "Inactive";
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        status === "Active"
          ? "bg-green-100 text-green-800"
          : "bg-gray-100 text-gray-800"
      }`}
    >
      {status}
    </span>
  );
}