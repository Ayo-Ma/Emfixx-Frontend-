"use client";

import React, { useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { FileEditIcon, FileIcon, Printer } from "lucide-react";
import { PartDto } from "../libs/types";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import { useParts } from "../hooks/useParts";
import { PartModal } from "./PartModal";

interface PartsTableProps {
  search: string;
  sortKey: keyof PartDto;
  sortDir: "asc" | "desc";
  selectedIds: Set<number>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<number>>>;
  confirmOpen: boolean;
  setConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const PartsTable: React.FC<PartsTableProps> = ({
  search,
  sortKey,
  sortDir,
  selectedIds,
  setSelectedIds,
  confirmOpen,
  setConfirmOpen,
}) => {
  const { parts, isLoading, isFetchingNext, hasNextPage, fetchNextPage, deletePartsBulk } =
    useParts();

  const { push } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedPart, setSelectedPart] = useState<PartDto | undefined>(undefined);

  const columns = [
    { key: "id", label: "ID" , className: "px-1 py-2 text-left"},
    { key: "number", label: "Part No." , className: "px-1 py-2 text-left"},
    { key: "name", label: "Part Name" , className: "px-1 py-2 text-left"},
    { key: "location", label: "Location", className: "px-1 py-2 text-left" },
    { key: "facility", label: "Facility", className: "px-1 py-2 text-left" },
    { key: "category", label: "Category", className: "px-1 py-2 text-left" },
    { key: "shelfNumber", label: "Shelf No.", className: "px-1 py-2 text-left" },
    { key: "stockQty", label: "Stock Qty" , className: "px-1 py-2 w-[100px] text-left"},
    { key: "unit", label: "Unit" , className: "px-1 py-2 w-[50px] text-left"},
    { key: "status", label: "Status" , className: "px-1 py-2 text-left w-[120px]"},
  ];

  // ✅ Filter + Sort
  const filtered = useMemo(() => {
    const f = parts.filter(
      (i) =>
        i.name?.toLowerCase().includes(search.toLowerCase()) ||
        i.number?.toLowerCase().includes(search.toLowerCase()) ||
        i.status?.toLowerCase().includes(search.toLowerCase()) ||
        i.location?.toLowerCase().includes(search.toLowerCase())
    );
    const sorted = [...f].sort((a, b) => {
      const aVal = String(a[sortKey] ?? "").toLowerCase();
      const bVal = String(b[sortKey] ?? "").toLowerCase();
      return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });
    return sorted;
  }, [parts, search, sortKey, sortDir]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ✅ Delete Confirmed
  const handleDeleteConfirmed = async () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) {
      push({ type: "info", message: "No part selected" });
      setConfirmOpen(false);
      return;
    }

    try {
      await deletePartsBulk(ids);
      setSelectedIds(new Set());
      setConfirmOpen(false);
      push({ type: "success", message: `Deleted ${ids.length} part(s)` });
    } catch (err) {
      if (err instanceof Error) {
        push({ type: "error", message: err.message });
      } else {
        push({ type: "error", message: "Bulk delete failed" });
      }
    }
  };

  // ✅ CRUD modal control
  const openEdit = (part: PartDto) => {
    setModalMode("edit");
    setSelectedPart(part);
    setModalOpen(true);
  };

  const openView = (part: PartDto) => {
    setModalMode("view");
    setSelectedPart(part);
    setModalOpen(true);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <InfiniteScroll
        dataLength={filtered.length}
        next={fetchNextPage}
        hasMore={!!hasNextPage}
        loader={isFetchingNext ? "" : ""}
        scrollableTarget="part-scrollable"
      >
        <div id="part-scrollable" className="max-h-[calc(100vh-300px)] overflow-y-auto">
          <table className="min-w-full text-sm border">
            <thead className="sticky top-0 text-white bg-[#00104c]">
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
                  <th key={col.key} className={col.className}>
                    {col.label}
                  </th>
                ))}
                <th className="w-20 p-2 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={columns.length + 1} className="p-3">
                      <div className="h-4 bg-gray-200 rounded" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="p-4 text-center text-gray-500">
                    No parts found
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={String(p.id)} className="transition border-b hover:bg-gray-100">
                    <td className="p-1 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(p.id)}
                        onChange={() => toggleSelect(p.id)}
                      />
                    </td>
                    <td className="p-1">{p.id}</td>
                    <td className="p-1">{p.number}</td>
                    <td className="p-1">{p.name}</td>
                    <td className="p-1">{p.location}</td>
                    <td className="p-1">{p.facility}</td>
                    <td className="p-1">{p.category}</td>
                    <td className="p-1">{p.shelfNumber}</td>
                    <td className="p-1">{p.stockQty}</td>
                    <td className="p-1">{p.unit}</td>

                    {/* ✅ Status column (same logic style as AssetTable) */}
                    <td
                      className={`p-1 font-medium ${
                        p.status === "In Stock"
                          ? "bg-green-200"
                          : p.status === "Low Stock"
                          ? "bg-yellow-200"
                          : p.status === "Out of Stock"
                          ? "bg-red-200"
                          : p.status === "Reserved"
                          ? "bg-blue-200"
                          : p.status === "Defective"
                          ? "bg-gray-200"
                          : "bg-white"
                      }`}
                    >
                      {p.status}
                    </td>

                    {/* ✅ Actions column (same layout as AssetTable) */}
                    <td className="flex gap-2 p-2">
                      <button onClick={() => openView(p)} title="View">
                        <FileIcon className="text-gray-600" width={15} height={15} />
                      </button>
                      <button onClick={() => openEdit(p)} title="Edit">
                        <FileEditIcon className="text-green-600" width={15} height={15} />
                      </button>
                      <button
                        onClick={() => window.open(`/inventory/part/${p.id}`, "_blank")}
                        title="Print"
                      >
                        <Printer className="text-[#00104c]" width={15} height={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </InfiniteScroll>

      {/* ✅ Part Modal */}
      <PartModal
        open={modalOpen}
        mode={modalMode}
        initial={selectedPart}
        onClose={() => setModalOpen(false)}
      />

      {/* ✅ Delete Confirmation */}
      <ConfirmationDialog
        open={confirmOpen}
        title="Delete parts?"
        message={`Delete ${selectedIds.size} selected part(s)?`}
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
