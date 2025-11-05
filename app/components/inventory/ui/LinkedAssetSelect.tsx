"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { Eye, Trash2, Plus } from "lucide-react";
import { Button } from "app/components/ui";
import IconButton from "app/components/common/IconButton";
import { useAssets } from "../hooks/useAssets";

type LinkedAssetSelectProps = {
  onChange?: (ids: string[]) => void;
};

export const LinkedAssetSelect: React.FC<LinkedAssetSelectProps> = ({
  onChange
}) => {
  // ✅ Reusable hook with pagination + CRUD
  const {
    assets,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    refetch,
  } = useAssets(); // Pass mode & page size

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [linkedAssets, setLinkedAssets] = useState<typeof assets>([]);
  const [isOpen, setIsOpen] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // ✅ Infinite scroll to fetch more assets
  useEffect(() => {
    if (!isOpen || !hasNextPage || !loadMoreRef.current) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) fetchNextPage();
    });

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [isOpen, fetchNextPage, hasNextPage]);

  // 🔹 Filter assets by name or asset number
  const filteredAssets = useMemo(() => {
    const searchLower = search.toLowerCase();
    return assets.filter(
      (a) =>
        a.number?.toLowerCase().includes(searchLower) ||
        a.name?.toLowerCase().includes(searchLower)
    );
  }, [assets, search]);

  // 🔹 Toggle asset selection
  const handleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // 🔹 Add selected assets to linked list
  const handleAddSelected = () => {
    const newAssets = assets.filter((a) => selectedIds.includes(String(a.id)));
    const merged = [
      ...linkedAssets,
      ...newAssets.filter((a) => !linkedAssets.some((la) => la.id === a.id)),
    ];
    setLinkedAssets(merged);
    setSelectedIds([]);
    setIsOpen(false);
    onChange?.(merged.map((a) => String(a.id)));
  };

  // 🔹 Remove linked asset
  const handleDelete = (id: number) => {
    const updated = linkedAssets.filter((a) => a.id !== id);
    setLinkedAssets(updated);
    onChange?.(updated.map((a) => String(a.id)));
  };

  // 🔹 Toggle dropdown & refetch assets if opening
  const handleOpen = async () => {
    if (!isOpen) await refetch();
    setIsOpen(!isOpen);
  };

  return (
    <div className="space-y-4">
      {/* 🔹 Select & Add */}
      <div className="flex items-start w-full gap-2">
        <div className="relative w-full">
          <button
            onClick={handleOpen}
            className="flex items-center justify-between w-full px-4 py-2 bg-gray-200 border rounded-md hover:bg-gray-50"
          >
            {selectedIds.length > 0
              ? `${selectedIds.length} asset(s) selected`
              : "Select Linked Assets"}
            <span className="text-gray-500">▾</span>
          </button>

          {isOpen && (
            <div className="absolute z-50 w-full mt-[-10px] bg-white border rounded-lg shadow-lg">
              <div className="p-2 border-b">
                <input
                  type="text"
                  placeholder="Search assets..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-2 py-1 text-sm border border-gray-400 rounded-md"
                />
              </div>

              <div className="overflow-y-auto" style={{ maxHeight: "160px" }}>
                {isLoading && (
                  <div className="py-2 text-sm text-center text-gray-500">
                    Loading assets...
                  </div>
                )}

                {isError && (
                  <div className="py-2 text-sm text-center text-red-500">
                    Failed to load assets
                  </div>
                )}

                {!isLoading && filteredAssets.length > 0 && (
                  <table className="w-full text-sm border-collapse">
                    <thead className="sticky top-0 bg-gray-100">
                      <tr>
                        <th className="w-8 px-3 py-1 text-left border-b"></th>
                        <th className="px-3 py-1 text-left border-b">
                          Asset No
                        </th>
                        <th className="px-3 py-1 text-left border-b">Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAssets.map((asset) => {
                        const isSelected = selectedIds.includes(String(asset.id));
                        return (
                          <tr
                            key={asset.id}
                            onClick={() => handleSelect(String(asset.id))}
                            className={`cursor-pointer ${
                              isSelected
                                ? "bg-blue-50 hover:bg-blue-100"
                                : "hover:bg-gray-50"
                            }`}
                          >
                            <td className="px-3 py-1 text-center border-b">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => handleSelect(String(asset.id))}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </td>
                            <td className="px-3 py-1 font-medium border-b">
                              {asset.number}
                            </td>
                            <td className="px-3 py-1 text-gray-700 border-b">
                              {asset.name}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {!isLoading && filteredAssets.length === 0 && (
                  <div className="p-3 text-sm text-center text-gray-500">
                    No assets found
                  </div>
                )}

                {/* Infinite scroll trigger */}
                {hasNextPage && <div ref={loadMoreRef} className="h-6" />}
              </div>
            </div>
          )}
        </div>

        <Button
          onClick={handleAddSelected}
          disabled={selectedIds.length === 0}
          icon={<Plus size={16} />}
          variant="primaryRound"
        >
          Add
        </Button>
      </div>

      {/* 🔹 Linked Assets Table */}
      {linkedAssets.length > 0 && (
        <div className="overflow-x-auto border rounded-lg">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 text-left border-b">Asset Number</th>
                <th className="px-3 py-2 text-left border-b">Name</th>
                <th className="px-3 py-2 text-center border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {linkedAssets.map((asset) => (
                <tr key={asset.id} className="border-b hover:bg-gray-50">
                  <td className="px-3 py-2">{asset.number}</td>
                  <td className="px-3 py-2">{asset.name}</td>
                  <td className="flex justify-center gap-2 px-3 py-2 text-center">
                    <IconButton
                      title="View Asset"
                      icon={<Eye size={16} />}
                      className="text-[#00104c] hover:text-blue-700"
                    />
                    <IconButton
                      title="Delete Asset"
                      onClick={() => handleDelete(asset.id)}
                      icon={<Trash2 size={16} />}
                      className="text-red-500 hover:text-red-700"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
