"use client";

import React, { useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { FileIcon, FileEditIcon, Trash2 } from "lucide-react";
import { useToast } from "../ui/form/lib/ToastProvider";
import ConfirmationDialog from "../ui/form/lib/ConfirmationDialog";
import WorkOrderModal from "./WorkOrderModal";
import { WorkOrderDto, WorkOrderForm } from "./libs/types";
import { useWorkOrders } from "./hooks/useWorkOrders";

interface WorkOrdersTableProps {
  mode?: "api" | "test";
  search: string;
  sortKey: keyof WorkOrderDto;
  sortDir: "asc" | "desc";
  selectedIds: Set<number>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<number>>>;
  confirmOpen: boolean;
  setConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const columns = [
  { key: "id", label: "WO ID" },
  { key: "title", label: "Description" },
  { key: "type", label: "Type" },
  { key: "priority", label: "Priority" },
  { key: "assets", label: "Assets" },
  { key: "location", label: "Location" },
  { key: "status", label: "Status" },
];

export const WorkOrdersTable: React.FC<WorkOrdersTableProps> = ({
  search,
  sortKey,
  sortDir,
  selectedIds,
  setSelectedIds,
  confirmOpen,
  setConfirmOpen,
}) => {
  const { push } = useToast();

  // ✅ Use WorkOrders hook with mode awareness
  const {
    workOrders,
    isLoading,
    hasNextPage,
    isFetchingNext,
    fetchNextPage,
    createWorkOrder,
    updateWorkOrder,
    deleteWorkOrder,
    refetch,
  } = useWorkOrders();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedWO, setSelectedWO] = useState<WorkOrderDto | undefined>(undefined);

  // ✅ Search + sort memoization
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const f = workOrders.filter(
      (i) =>
        i.title?.toLowerCase().includes(q) ||
        String(i.id).toLowerCase().includes(q) ||
        i.type?.toLowerCase().includes(q) ||
        i.status?.toLowerCase().includes(q)
    );
    return f.sort((a, b) => {

      const aVal = String((a as unknown as Record<string, unknown>)[sortKey] ?? "").toLowerCase();
      const bVal = String((b as unknown as Record<string, unknown>)[sortKey] ?? "").toLowerCase();

      // const aVal = String((a as any)[sortKey] ?? "").toLowerCase();
      // const bVal = String((b as any)[sortKey] ?? "").toLowerCase();
      return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });
  }, [workOrders, search, sortKey, sortDir]);

  // const toggleSelect = (id: string | number) => {
  //   setSelectedIds((prev) => {
  //     const next = new Set(prev);
  //     next.has(id) ? next.delete(id) : next.add(id);
  //     return next;
  //   });
  // };

   const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ✅ Delete selected items
  const handleDeleteConfirmed = async () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) {
      push({ type: "info", message: "No selection" });
      setConfirmOpen(false);
      return;
    }

    try {
      for (const id of ids) await deleteWorkOrder(id);
      setSelectedIds(new Set());
      push({ type: "success", message: `Deleted ${ids.length} work order(s)` });
    } catch (err) {
      const e = err as Error;
      push({ type: "error", message: `Delete failed: ${e.message}` });
    }
    setConfirmOpen(false);
  };

  const openView = (wo: WorkOrderDto) => {
    setModalMode("view");
    setSelectedWO(wo);
    setModalOpen(true);
  };

  const openEdit = (wo: WorkOrderDto) => {
    setModalMode("edit");
    setSelectedWO(wo);
    setModalOpen(true);
  };

  const handleSave = async (payload: WorkOrderForm) => {
    try {
      if (modalMode === "create") {
        await createWorkOrder(payload);
        push({ type: "success", message: "Work order created" });
      } else if (modalMode === "edit") {
        await updateWorkOrder({ id: payload.id!, payload });
        push({ type: "success", message: "Work order updated" });
      }
      await refetch();
      setModalOpen(false);
    } catch (err) {
      const e = err as Error;
      push({ type: "error", message: `Save failed: ${e.message}` });
    }
  };

  return (
    <div className="flex flex-col h-full p-0 bg-white">
      {/* ✅ Infinite Scroll Container */}
      <InfiniteScroll
        dataLength={filtered.length}
        next={fetchNextPage}
        hasMore={!!hasNextPage}
        loader={isFetchingNext ? <p className="p-4 text-center">Loading...</p> : ""}
        scrollableTarget="wo-scrollable"
      >
        <div id="wo-scrollable" className="max-h-[calc(100vh-300px)] overflow-y-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 text-white bg-[#00104c] rounded-t-sm">
              <tr>
                <th className="w-10 p-2">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.size === filtered.length}
                    onChange={(e) =>
                      e.target.checked
                        ? setSelectedIds(new Set(filtered.map((i) => i.id)))
                        : setSelectedIds(new Set())
                    }
                  />
                </th>
                {columns.map((col) => (
                  <th key={col.key} className="p-1 text-left">
                    {col.label}
                  </th>
                ))}
                <th className="w-12 p-2 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading && !filtered.length ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={9} className="p-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-4 text-center text-gray-500">
                    No work orders found
                  </td>
                </tr>
              ) : (
                filtered.map((wo) => (
                  <tr key={wo.id} className="border-b border-gray-500 hover:bg-gray-100">
                    <td className="p-1 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(wo.id)}
                        onChange={() => toggleSelect(wo.id)}
                      />
                    </td>
                    <td className="p-1">{wo.id}</td>
                    <td className="p-1">{wo.title}</td>
                    <td className="p-1">{wo.type}</td>
                    <td
                      className={`p-1 ${
                        wo.priority === "Low"
                          ? "bg-green-200"
                          : wo.priority === "Medium"
                          ? "bg-yellow-100"
                          : "bg-red-200"
                      }`}
                    >
                      {wo.priority}
                    </td>
                    <td className="p-1">{wo.assets?.length ?? 0}</td>
                    <td className="p-1">{wo.location}</td>
                    <td
                      className={`p-1 ${
                        wo.status === "Completed"
                          ? "bg-green-200"
                          : wo.status === "In Progress"
                          ? "bg-yellow-100"
                          : wo.status === "Open"
                          ? "bg-gray-200"
                          : "bg-red-200"
                      }`}
                    >
                      {wo.status}
                    </td>
                    <td className="flex gap-2 p-1">
                      <button onClick={() => openView(wo)}>
                        <FileIcon className="text-gray-600" width={15} height={15} />
                      </button>
                      <button onClick={() => openEdit(wo)}>
                        <FileEditIcon className="text-green-600" width={15} height={15} />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedIds(new Set([wo.id]));
                          setConfirmOpen(true);
                        }}
                      >
                        <Trash2 className="text-red-600" width={15} height={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </InfiniteScroll>

      {/* ✅ Work Order Modal */}
      <WorkOrderModal
        open={modalOpen}
        mode={modalMode}
        initial={selectedWO}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />

      {/* ✅ Delete Confirmation */}
      <ConfirmationDialog
        open={confirmOpen}
        title="Delete work order(s)?"
        message={`Delete ${selectedIds.size} selected work order(s)?`}
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default WorkOrdersTable;
