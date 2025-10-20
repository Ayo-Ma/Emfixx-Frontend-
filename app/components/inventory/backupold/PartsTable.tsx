"use client";

import React, { useMemo, useState } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  InfiniteData,
} from "@tanstack/react-query";
import InfiniteScroll from "react-infinite-scroll-component";
import { apiClient } from "../libs/apiClient";
import { PartDto } from "../libs/types";
import ConfirmationDialog from "../../lib/ConfirmationDialog";
import { PartModal } from "../ui/PartModal";
import { useToast } from "../../lib/ToastProvider";
import { SubNav } from "../../common/SubNav";

const PAGE_SIZE = 20;

interface PartPage {
  data: PartDto[];
  nextPage: boolean;
}

interface PartsTableProps {
  mode?: "api" | "test";
}

export const PartsTable: React.FC<PartsTableProps> = ({ mode = "api" }) => {
  const qc = useQueryClient();
  const { push } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedPart, setSelectedPart] = useState<PartDto | undefined>(undefined);
  const [selectedIds, setSelectedIds] = useState<Set<string | number>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<keyof PartDto>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const columns = [
    { key: "name", label: "Name" },
    { key: "partNumber", label: "Part Number" },
    { key: "stockQty", label: "Stock Qty" },
    { key: "unit", label: "Unit" },
    { key: "status", label: "Status" },
  ];

  // ✅ Infinite Query with correct typing
  const infinite = useInfiniteQuery<PartPage, Error>({
    queryKey: ["parts", mode],
    queryFn: async ({ pageParam }): Promise<PartPage> => {
      const currentPage = typeof pageParam === "number" ? pageParam : 1;

      if (mode === "test") {
        await new Promise((r) => setTimeout(r, 300));
        const testData: PartDto[] = Array.from({ length: PAGE_SIZE }, (_, i) => ({
          id: currentPage * 100 + i,
          name: `Test Part ${currentPage * 100 + i}`,
          partNumber: `PRT-${currentPage * 100 + i}`,
          stockQty: Math.floor(Math.random() * 200),
          unit: ["pcs", "box", "kg"][i % 3],
          status: ["Available", "Low", "Out of Stock"][i % 3],
          linkedAssets: [],
          documents: [],
          specs: [],
        }));
        return { data: testData, nextPage: currentPage < 3 };
      }

      return await apiClient.listParts(currentPage, PAGE_SIZE);
    },
    getNextPageParam: (lastPage, pages) =>
      lastPage.nextPage ? pages.length + 1 : undefined,
    initialPageParam: 1,
    staleTime: 60 * 1000,
  });

  const items: PartDto[] = (infinite.data?.pages ?? []).flatMap((p) => p.data);

  // ✅ Local filter + sort
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const f = items.filter((i) =>
      [i.name, i.partNumber, i.status, String(i.stockQty), i.unit]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );

    const sorted = [...f].sort((a, b) => {
      const aVal = String(a[sortKey] ?? "").toLowerCase();
      const bVal = String(b[sortKey] ?? "").toLowerCase();
      return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });

    return sorted;
  }, [items, search, sortKey, sortDir]);

  // ✅ Delete mutation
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
      qc.setQueryData<InfiniteData<PartPage>>(["parts", mode], (old) => {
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
    onError: (err: Error) =>
      push({ type: "error", message: `Delete failed: ${err.message}` }),
  });

  // ✅ CRUD handlers
  const openCreate = () => {
    setModalMode("create");
    setSelectedPart(undefined);
    setModalOpen(true);
  };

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

  const handleImport = () => push({ type: "info", message: "Import not yet implemented" });

  const handleExport = () => {
    const csv = [
      ["Name", "Part Number", "Stock Qty", "Unit", "Status"],
      ...filtered.map((p) => [
        p.name,
        p.partNumber ?? "",
        String(p.stockQty ?? ""),
        p.unit ?? "",
        p.status ?? "",
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "parts_export.csv";
    a.click();
  };

  return (
    <div className="p-4 bg-white border rounded-lg shadow-sm">
      <SubNav
        title="Parts"
        search={search}
        onSearch={setSearch}
        onAdd={openCreate}
        onDelete={() => setConfirmOpen(true)}
        deleteDisabled={!selectedIds.size}
        onImport={handleImport}
        onExport={handleExport}
        onSort={(key, dir) => {
          setSortKey(key as keyof PartDto);
          setSortDir(dir);
        }}
        selectedCount={selectedIds.size}
      />

      <div id="part-scrollable" style={{ height: 520, overflow: "auto" }}>
        <InfiniteScroll
          dataLength={filtered.length}
          next={() => void infinite.fetchNextPage()}
          hasMore={!!infinite.hasNextPage}
          loader={
            <div className="p-3 text-center text-gray-500">Loading more parts...</div>
          }
          scrollableTarget="part-scrollable"
        >
          <table className="min-w-full text-sm border border-gray-200 rounded">
            <thead className="sticky top-0 bg-gray-50">
              <tr>
                <th className="w-12 p-2">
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
                  <th
                    key={col.key}
                    onClick={() => {
                      if (sortKey === col.key) {
                        setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                      } else {
                        setSortKey(col.key as keyof PartDto);
                        setSortDir("asc");
                      }
                    }}
                    className="p-2 cursor-pointer select-none"
                  >
                    {col.label}
                    {sortKey === col.key && (sortDir === "asc" ? " ↑" : " ↓")}
                  </th>
                ))}
                <th className="p-2 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {infinite.isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                    </td>
                    <td colSpan={6} className="p-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-gray-500">
                    No parts found
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={String(p.id)} className="border-b hover:bg-gray-50">
                    <td className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(p.id)}
                        onChange={() => toggleSelect(p.id)}
                      />
                    </td>
                    <td className="p-2">{p.name}</td>
                    <td className="p-2">{p.partNumber ?? p.id}</td>
                    <td className="p-2">{p.stockQty ?? 0}</td>
                    <td className="p-2">{p.unit ?? ""}</td>
                    <td className="p-2 font-medium">{p.status ?? ""}</td>
                    <td className="flex gap-2 p-2">
                      <button
                        onClick={() => openView(p)}
                        className="px-2 py-1 text-sm border rounded hover:bg-gray-100"
                      >
                        View
                      </button>
                      <button
                        onClick={() => openEdit(p)}
                        className="px-2 py-1 text-sm border rounded hover:bg-gray-100"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </InfiniteScroll>
      </div>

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