"use client";

import React, { useMemo, useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import InfiniteScroll from "react-infinite-scroll-component";
import { apiClient } from "../libs/apiClient";
import { AssetDto } from "../libs/types";
import ConfirmationDialog from "../../lib/ConfirmationDialog";
import { AssetModal } from "../ui/AssetModal";
import { useToast } from "../../lib/ToastProvider";
import { SubNav } from "../../common/SubNav";

const PAGE_SIZE = 20;

interface AssetPage {
  data: AssetDto[];
  nextPage: boolean;
}

interface AssetsTableProps {
  mode?: "api" | "test";
}

export const AssetsTable: React.FC<AssetsTableProps> = ({ mode = "api" }) => {
  const qc = useQueryClient();
  const { push } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedAsset, setSelectedAsset] = useState<AssetDto | undefined>(undefined);
  const [selectedIds, setSelectedIds] = useState<Set<string | number>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<keyof AssetDto>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  // 🔹 Columns configuration
  const columns = [
    { key: "assetId", label: "Asset ID" },
    { key: "name", label: "Name" },
    { key: "type", label: "Type" },
    { key: "location", label: "Location" },
    { key: "status", label: "Status" },
  ];

  // ✅ FIXED: Explicitly type the pageParam as number
  const infinite = useInfiniteQuery<AssetPage, Error>({
    queryKey: ["assets", mode],
    queryFn: async ({ pageParam = 1 }: { pageParam?: unknown }) => {
  const currentPage = typeof pageParam === "number" ? pageParam : 1;
      if (mode === "test") {
        await new Promise((r) => setTimeout(r, 400));
        const testData: AssetDto[] = Array.from({ length: PAGE_SIZE }, (_, i) => ({
          id: currentPage * 100 + i,
          assetId: `AST-${currentPage * 100 + i}`,
          name: `Test Asset ${currentPage * 100 + i}`,
          type: ["Motor", "Pump", "Compressor"][i % 3],
          status: ["Active", "Inactive", "Maintenance"][i % 3],
        }));
        return { data: testData, nextPage: currentPage < 3 };
      }

      // ✅ Explicitly cast currentPage as number
      return await apiClient.listAssets(currentPage, PAGE_SIZE);
    },
    getNextPageParam: (lastPage) => (lastPage.nextPage ? lastPage.data.length / PAGE_SIZE + 1 : undefined),
    initialPageParam: 1,
    staleTime: 60 * 1000,
  });

  const items: AssetDto[] = (infinite.data?.pages ?? []).flatMap((p) => p.data);

  // 🔹 Local filter & sort
  const filtered = useMemo(() => {
    const f = items.filter(
      (i) =>
        i.name?.toLowerCase().includes(search.toLowerCase()) ||
        String(i.assetId).toLowerCase().includes(search.toLowerCase()) ||
        String(i.type).toLowerCase().includes(search.toLowerCase())
    );
    const sorted = [...f].sort((a, b) => {
      const aVal = String(a[sortKey] ?? "").toLowerCase();
      const bVal = String(b[sortKey] ?? "").toLowerCase();
      return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });
    return sorted;
  }, [items, search, sortKey, sortDir]);

  // 🔹 Delete mutation
  const deleteMut = useMutation({
    mutationFn: async (ids: (string | number)[]) => {
      if (mode === "test") {
        await new Promise((r) => setTimeout(r, 300));
        return ids;
      }
      await Promise.all(ids.map((id) => apiClient.deleteAsset(id)));
      return ids;
    },
    onSuccess: (ids) => {
    qc.setQueryData<{ pages: AssetPage[]; pageParams?: unknown[] }>(["assets", mode], (old) => {
  if (!old) return old;
  const newPages = old.pages.map((p) => ({
    ...p,
    data: p.data.filter((d) => !ids.includes(d.id)),
  }));
  return { ...old, pages: newPages };
});
      setSelectedIds(new Set());
      push({ type: "success", message: `Deleted ${ids.length} asset(s)` });
    },
    onError: (err: Error) => push({ type: "error", message: `Delete failed: ${err.message}` }),
  });

  // 🔹 CRUD handlers
  const openCreate = () => {
    setModalMode("create");
    setSelectedAsset(undefined);
    setModalOpen(true);
  };

  const openEdit = (asset: AssetDto) => {
    setModalMode("edit");
    setSelectedAsset(asset);
    setModalOpen(true);
  };

  const openView = (asset: AssetDto) => {
    setModalMode("view");
    setSelectedAsset(asset);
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
      ["Asset ID", "Name", "Type", "Status"],
      ...filtered.map((a) => [a.assetId, a.name, a.type, a.status]),
    ]
      .map((e) => e.join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "assets_export.csv";
    a.click();
  };

  return (
    <div className="p-4 bg-white border rounded-lg shadow-sm">
      {/* 🔹 SubNav */}
      <SubNav
        title="Assets"
        search={search}
        onSearch={setSearch}
        onAdd={openCreate}
        onDelete={() => setConfirmOpen(true)}
        deleteDisabled={!selectedIds.size}
        onImport={handleImport}
        onExport={handleExport}
        onSort={(key, dir) => {
          setSortKey(key as keyof AssetDto);
          setSortDir(dir);
        }}
        selectedCount={selectedIds.size}
      />

      <div id="asset-scrollable" style={{ height: 520, overflow: "auto" }}>
        <InfiniteScroll
          dataLength={filtered.length}
          next={() => infinite.fetchNextPage()}
          hasMore={!!infinite.hasNextPage}
          loader={<div className="p-3 text-center text-gray-500">Loading more assets...</div>}
          scrollableTarget="asset-scrollable"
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
                        setSortKey(col.key as keyof AssetDto);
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
                    <td colSpan={5} className="p-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-500">
                    No assets found
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr key={String(a.id)} className="border-b hover:bg-gray-50">
                    <td className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(a.id)}
                        onChange={() => toggleSelect(a.id)}
                      />
                    </td>
                    <td className="p-2">{a.assetId ?? a.id}</td>
                    <td className="p-2">{a.name}</td>
                    <td className="p-2">{a.type}</td>
                    <td className="p-2 font-medium">{a.status}</td>
                    <td className="flex gap-2 p-2">
                      <button
                        onClick={() => openView(a)}
                        className="px-2 py-1 text-sm border rounded hover:bg-gray-100"
                      >
                        View
                      </button>
                      <button
                        onClick={() => openEdit(a)}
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

      <AssetModal
        open={modalOpen}
        mode={modalMode}
        initial={selectedAsset}
        onClose={() => setModalOpen(false)}
        onSave={async (payload) => {
          try {
            if (mode === "test") {
              push({ type: "success", message: "Test asset saved (mock)" });
            } else if (modalMode === "create") {
              await apiClient.createAsset(payload);
              push({ type: "success", message: "Asset created" });
            } else if (modalMode === "edit") {
              await apiClient.updateAsset(selectedAsset?.id ?? payload.id!, payload);
              push({ type: "success", message: "Asset updated" });
            }
            await qc.invalidateQueries({ queryKey: ["assets", mode] });
            setModalOpen(false);
          } catch (err) {
            const e = err as Error;
            push({ type: "error", message: `Save failed: ${e.message}` });
          }
        }}
      />

      <ConfirmationDialog
        open={confirmOpen}
        title="Delete assets?"
        message={`Delete ${selectedIds.size} selected asset(s)?`}
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
