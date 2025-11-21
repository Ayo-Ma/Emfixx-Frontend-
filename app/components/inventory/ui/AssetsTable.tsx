"use client";

import React, { useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { FileEditIcon, FileIcon, Printer } from "lucide-react";
import { AssetDto } from "../libs/types";
import { useAssets } from "../hooks/useAssets";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import { AssetModal } from "./AssetModal";
import { useToast } from "app/components/ui/form/lib/ToastProvider";

interface AssetsTableProps {
  search: string;
  sortKey: keyof AssetDto;
  sortDir: "asc" | "desc";
  selectedIds: Set<number>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<number>>>;
  confirmOpen: boolean;
  setConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const AssetsTable: React.FC<AssetsTableProps> = ({
  search,
  sortKey,
  sortDir,
  selectedIds,
  setSelectedIds,
  confirmOpen,
  setConfirmOpen,
}) => {
  const { assets, isLoading, isFetchingNext, hasNextPage, fetchNextPage, deleteAssetsBulk } =
    useAssets();

  const { push } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedAsset, setSelectedAsset] = useState<AssetDto | undefined>(undefined);

  const columns = [
    { key: "id", label: "ID", className: "p-2 text-left" },
    { key: "number", label: "Asset Number", className: "p-2 text-left"  },
    { key: "name", label: "Asset Name", className: "p-2 text-left"  },
    { key: "location", label: "Location", className: "p-2 text-left"  },
    { key: "facility", label: "Facility", className: "p-2 text-left"  },
    { key: "section", label: "Section", className: "p-2 text-left"  },
    { key: "category", label: "Category", className: "p-2 text-left"  },
    { key: "status", label: "Status", className: "p-2 text-left w-[150px]"  },
  ];

  // ✅ Local filtering + sorting
  const filtered = useMemo(() => {
    const f = assets.filter(
      (i) =>
        i.name?.toLowerCase().includes(search.toLowerCase()) ||
        i.number?.toLowerCase().includes(search.toLowerCase()) ||
        i.category?.toLowerCase().includes(search.toLowerCase()) ||
        i.facility?.toLowerCase().includes(search.toLowerCase())
    );
    const sorted = [...f].sort((a, b) => {
      const aVal = String(a[sortKey] ?? "").toLowerCase();
      const bVal = String(b[sortKey] ?? "").toLowerCase();
      return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });
    return sorted;
  }, [assets, search, sortKey, sortDir]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ✅ Delete confirmed
  const handleDeleteConfirmed = async () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) {
      push({ type: "info", message: "No asset selected" });
      setConfirmOpen(false);
      return;
    }
    try {
      await deleteAssetsBulk(ids);
      setSelectedIds(new Set());
      setConfirmOpen(false);
    }  catch (err) {
      if (err instanceof Error) {
        push({ type: "error", message: err.message });
      } else {
        push({ type: "error", message: "Bulk delete failed" });
      }
    }

  };

  // ✅ CRUD modal controls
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

  return (
    <div className="flex flex-col h-full bg-white">
      <InfiniteScroll
        dataLength={filtered.length}
        next={fetchNextPage}
        hasMore={!!hasNextPage}
        loader={isFetchingNext ? <p className="p-4 text-center">Loading...</p> : ""}
        scrollableTarget="asset-scrollable"
      >
        <div id="asset-scrollable" className="max-h-[calc(100vh-300px)] overflow-y-auto">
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
                    No assets found
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr
                    key={String(a.id)}
                    className="transition border-b hover:bg-gray-100"
                  >
                    <td className="p-1 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(a.id)}
                        onChange={() => toggleSelect(a.id)}
                      />
                    </td>
                    <td className="p-1">{a.id}</td>
                    <td className="p-1">{a.number}</td>
                    <td className="p-1">{a.name}</td>
                    <td className="p-1">{a.location}</td>
                    <td className="p-1">{a.facility}</td>
                    <td className="p-1">{a.section}</td>
                    <td className="p-1">{a.category}</td>
                    <td
                      className={`p-1 font-medium ${
                        a.status === "Active"
                          ? "bg-green-200"
                          : a.status === "Inactive"
                          ? "bg-gray-200"
                          :  a.status === "Under Maintenance" ? "bg-blue-200"
                          : a.status === "Faulty" ? "bg-yellow-200"
                          : "bg-red-200"
                      }`}
                    >
                      {a.status}
                    </td>
                    <td className="flex gap-2 p-2">
                      <button onClick={() => openView(a)} title="View">
                        <FileIcon className="text-gray-600" width={15} height={15} />
                      </button>
                      <button onClick={() => openEdit(a)} title="Edit">
                        <FileEditIcon className="text-green-600" width={15} height={15} />
                      </button>
                      <button
                        onClick={() => {
                         window.open(`/inventory/asset/${a.id}`, "_blank");
                        }}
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

      {/* ✅ Asset Modal */}
      <AssetModal
        open={modalOpen}
        mode={modalMode}
        initial={selectedAsset}
        onClose={() => setModalOpen(false)}
      />

      {/* ✅ Delete Confirmation */}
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
