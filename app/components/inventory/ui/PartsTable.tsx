"use client";

import React, { useMemo, useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import InfiniteScroll from "react-infinite-scroll-component";
import { apiClient } from "../libs/apiClient";
import { PartDto } from "../libs/types";
import ConfirmationDialog from "../../lib/ConfirmationDialog";
import { PartModal } from "./PartModal";
import { useToast } from "../../lib/ToastProvider";
import { FileEditIcon, FileIcon, Trash2 } from "lucide-react";

const PAGE_SIZE = 60;

interface PartPage {
  data: PartDto[];
  nextPage: boolean;
}

interface PartsTableProps {
  mode?: "api" | "test";
  search: string;
  sortKey: keyof PartDto;
  sortDir: "asc" | "desc";
  selectedIds: Set<string | number>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<string | number>>>;
  confirmOpen: boolean;
  setConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const PartsTable: React.FC<PartsTableProps> = ({
  mode = "api",
  search,
  sortKey,
  sortDir,
  selectedIds,
  setSelectedIds,
  confirmOpen,
  setConfirmOpen,
}) => {
  const qc = useQueryClient();
  const { push } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedPart, setSelectedPart] = useState<PartDto | undefined>(undefined);

  const columns = [
    { key: "id", label: "Part ID" },
    { key: "partNumber", label: "Part Number" },
    { key: "name", label: "Name" },
    { key: "location", label: "Location" },
    { key: "stockQty", label: "Stock Qty" },
    { key: "unit", label: "Unit" },
    { key: "status", label: "Status" },
  ];

  // Infinite query
  const infinite = useInfiniteQuery<PartPage, Error>({
    queryKey: ["parts", mode],
    queryFn: async ({ pageParam = 1 }) => {
      const currentPage = typeof pageParam === "number" ? pageParam : 1;
      if (mode === "test") {
        await new Promise((r) => setTimeout(r, 400));
        const testData: PartDto[] = Array.from({ length: PAGE_SIZE }, (_, i) => ({
          id: currentPage * 100 + i,
          partNumber: `PRT-${currentPage * 100 + i}`,
          name: `Test Part ${currentPage * 100 + i}`,
          location: `Test Part ${currentPage * 100 + i}`,
          stockQty: Math.floor(Math.random() * 100),
          unit: "pcs",
          status: ["Available", "Low Stock", "Out of Stock"][i % 3],
        }));
        return { data: testData, nextPage: currentPage < 3 };
      }

      return await apiClient.listParts(currentPage, PAGE_SIZE);
    },
    getNextPageParam: (lastPage) =>
      lastPage.nextPage ? lastPage.data.length / PAGE_SIZE + 1 : undefined,
    initialPageParam: 1,
    staleTime: 60 * 1000,
  });

  const items: PartDto[] = (infinite.data?.pages ?? []).flatMap((p) => p.data);

  // Filter + Sort
  const filtered = useMemo(() => {
    const f = items.filter(
      (i) =>
        i.name?.toLowerCase().includes(search.toLowerCase()) ||
        String(i.partNumber).toLowerCase().includes(search.toLowerCase()) ||
        String(i.status).toLowerCase().includes(search.toLowerCase())
    );
    const sorted = [...f].sort((a, b) => {
      const aVal = String(a[sortKey] ?? "").toLowerCase();
      const bVal = String(b[sortKey] ?? "").toLowerCase();
      return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });
    return sorted;
  }, [items, search, sortKey, sortDir]);

  // Delete mutation
  const deleteMut = useMutation({
    mutationFn: async (ids: (string | number)[]) => {
      if (mode === "test") {
        await new Promise((r) => setTimeout(r, 300));
        return ids;
      }
      await Promise.all(ids.map((id) => apiClient.deletePart(id)));
      return ids;
    },
    onSuccess: (ids) => {
      qc.setQueryData<{ pages: PartPage[] }>(["parts", mode], (old) => {
        if (!old) return old;
        const newPages = old.pages.map((p) => ({
          ...p,
          data: p.data.filter((d) => !ids.includes(d.id)),
        }));
        return { ...old, pages: newPages };
      });
      setSelectedIds(new Set());
      push({ type: "success", message: `Deleted ${ids.length} part(s)` });
    },
    onError: (err: Error) => push({ type: "error", message: `Delete failed: ${err.message}` }),
  });

  // Handlers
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

  const toggleSelect = (id: string | number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDeleteConfirmed = () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) {
      push({ type: "info", message: "No selection" });
      setConfirmOpen(false);
      return;
    }
    deleteMut.mutate(ids);
    setConfirmOpen(false);
  };

  return (
    <div className="flex flex-col h-full p-0 bg-white">
      <InfiniteScroll
        dataLength={filtered.length}
        next={() => infinite.fetchNextPage()}
        hasMore={!!infinite.hasNextPage}
        loader={<div className=""></div>}
        scrollableTarget="part-scrollable"
      >
        <div id="part-scrollable" className="max-h-[calc(100vh-200px)] overflow-y-auto">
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
              {infinite.isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                    </td>
                    <td colSpan={8} className="p-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-4 text-center text-gray-500">
                    No parts found
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={String(p.id)} className="border-b border-gray-500 hover:bg-gray-100">
                    <td className="p-1 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(p.id)}
                        onChange={() => toggleSelect(p.id)}
                      />
                    </td>
                    <td className="p-1">{p.id}</td>
                    <td className="p-1">{p.partNumber}</td>
                    <td className="p-1">{p.name}</td>
                    <td className="p-1">{p.location}</td>
                    <td className={`p-1 ${p.stockQty > 5 ? "bg-green-200" : "bg-red-200"}`}>{p.stockQty}</td>
                    <td className="p-1">{p.unit}</td>
                    <td className={`p-1 ${p.status === "In Stock" ? "bg-green-200" : "bg-red-200"}`}>{p.status}</td>
                    <td className="flex gap-2 p-1">
                      <button onClick={() => openView(p)} className="text-sm hover:bg-gray-100">
                        <FileIcon className={"text-gray-600"} width={15} height={15} />
                      </button>
                      <button onClick={() => openEdit(p)} className="text-sm hover:bg-gray-100">
                        <FileEditIcon className={"text-green-600"} width={15} height={15} />
                      </button>
                          <button
                        onClick={() => {
                          setSelectedIds(new Set([p.id]));
                          setConfirmOpen(true);
                        }}
                        className="text-sm text-red hover:bg-gray-100"
                      >
                        <Trash2 className={"text-red-600"} width={15} height={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </InfiniteScroll>

      <PartModal
        open={modalOpen}
        mode={modalMode}
        initial={selectedPart}
        onClose={() => setModalOpen(false)}
        onSave={async (payload) => {
          try {
            if (mode === "test") {
              push({ type: "success", message: "Test part saved (mock)" });
            } else if (modalMode === "create") {
              await apiClient.createPart(payload);
              push({ type: "success", message: "Part created" });
            } else if (modalMode === "edit") {
              await apiClient.updatePart(selectedPart?.id ?? payload.id!, payload);
              push({ type: "success", message: "Part updated" });
            }
            await qc.invalidateQueries({ queryKey: ["parts", mode] });
            setModalOpen(false);
            // modalOpen1 = false;
          } catch (err) {
            const e = err as Error;
            push({ type: "error", message: `Save failed: ${e.message}` });
          }
        }}
      />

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
