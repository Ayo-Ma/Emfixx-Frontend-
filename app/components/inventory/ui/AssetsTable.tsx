"use client";

import React, { useMemo, useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import InfiniteScroll from "react-infinite-scroll-component";
import { apiClient } from "../libs/apiClient";
import { AssetDto } from "../libs/types";
import ConfirmationDialog from "../../lib/ConfirmationDialog";
import { AssetModal } from "./AssetModal";
import { useToast } from "../../lib/ToastProvider";
import { FileEditIcon, FileIcon, Trash2 } from "lucide-react";



const PAGE_SIZE = 60;

interface AssetPage {
  data: AssetDto[];
  nextPage: boolean;
}

interface AssetsTableProps {
  mode?: "api" | "test";
  search: string;
  sortKey: keyof AssetDto;
  sortDir: "asc" | "desc";
  selectedIds: Set<string | number>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<string | number>>>;
  confirmOpen: boolean;
  setConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const AssetsTable: React.FC<AssetsTableProps> = ({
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
  const [selectedAsset, setSelectedAsset] = useState<AssetDto | undefined>(undefined);

  const columns = [
     { key: "id", label: "Asset ID" },
    { key: "assetNumber", label: "Asset Number" },
    { key: "name", label: "Name" },
     { key: "location", label: "Location" },
    { key: "type", label: "Type" }, 
    { key: "status", label: "Status" },
  ];

  // Infinite query
  const infinite = useInfiniteQuery<AssetPage, Error>({
    queryKey: ["assets", mode],
    queryFn: async ({ pageParam = 1 }: { pageParam?: unknown }) => {
      const currentPage = typeof pageParam === "number" ? pageParam : 1;
      if (mode === "test") {
        await new Promise((r) => setTimeout(r, 400));
        const testData: AssetDto[] = Array.from({ length: PAGE_SIZE }, (_, i) => ({
          id: currentPage * 100 + i,
          assetNumber: `AST-${currentPage * 100 + i}`,
          name: `Test Asset ${currentPage * 100 + i}`,
          location: ["Facility 1", "Facility 2", "Facility 3"][i % 3],
          type: ["Motor", "Pump", "Compressor"][i % 3],
          status: ["Active", "Inactive", "Maintenance"][i % 3],
        }));
        return { data: testData, nextPage: currentPage < 3 };
      }

      return await apiClient.listAssets(currentPage, PAGE_SIZE);
    },
    getNextPageParam: (lastPage) => (lastPage.nextPage ? lastPage.data.length / PAGE_SIZE + 1 : undefined),
    initialPageParam: 1,
    staleTime: 60 * 1000,
  });

  const items: AssetDto[] = (infinite.data?.pages ?? []).flatMap((p) => p.data);

  // Local filter and sort
  const filtered = useMemo(() => {
    const f = items.filter(
      (i) =>
        i.name?.toLowerCase().includes(search.toLowerCase()) ||
        String(i.assetNumber).toLowerCase().includes(search.toLowerCase()) ||
        String(i.type).toLowerCase().includes(search.toLowerCase())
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
      await Promise.all(ids.map((id) => apiClient.deleteAsset(id)));
      return ids;
    },
    onSuccess: (ids) => {
      qc.setQueryData<{ pages: AssetPage[] }>(["assets", mode], (old) => {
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

  // CRUD Handlers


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

  return (
    <div className="flex flex-col h-full p-0 bg-white">
      {/* <div  className="h-full" style={{height:520, overflow: "auto" }}> */}
        <InfiniteScroll className=""
          dataLength={filtered.length}
          next={() => infinite.fetchNextPage()}
          hasMore={!!infinite.hasNextPage}
          loader={<div className=""></div>}
          scrollableTarget="asset-scrollable"
        >
          <div id="asset-scrollable" className="max-h-[calc(100vh-200px)] overflow-y-auto"> {/* Spacer */}
          <table className="min-w-full text-sm ">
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
                    <td colSpan={7} className="p-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-gray-500">
                    No assets found
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr key={String(a.id)} className="border-b border-gray-500 hover:bg-gray-100">
                    <td className="p-1 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(a.id)}
                        onChange={() => toggleSelect(a.id)}
                      />
                    </td>
                    <td className="p-1">{a.id}</td>
                    <td className="p-1">{a.assetNumber}</td>
                    <td className="p-1">{a.name}</td>
                    <td className="p-1">{a.location}</td>
                    <td className="p-1">{a.type}</td>
                    <td className={`p-1 ${a.status === "Active" ? "bg-green-200" : a.status === "Inactive" ? "bg-red-200": "bg-blue-200"}`}>{a.status}</td>
                    <td className="flex gap-2 p-1">
                      <button
                        onClick={() => openView(a)}
                        className="text-sm hover:bg-gray-100"
                      >
                        <FileIcon className={"text-gray-600"} width={15} height={15} />
                      </button>
                      <button
                        onClick={() => openEdit(a)}
                        className="text-sm hover:bg-gray-100"
                      >
                        <FileEditIcon className={"text-green-600"} width={15} height={15}/>
                      </button>
                       <button
                        onClick={() => {
                          setSelectedIds(new Set([a.id]));
                          setConfirmOpen(true);
                        }}
                        className="text-sm hover:bg-gray-100"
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
      {/* </div> */}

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
