"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useAssets } from "../hooks/useAssets";
import { Eye, Trash2, Plus } from "lucide-react";
import { Button } from "app/components/ui";
import IconButton from "app/components/common/IconButton";
import { Linked } from "../libs/types";

type LinkedAssetsSelectProps = {
  Assets: Linked[];
  setAssets: (as: Linked[]) => void;
  disabled?: boolean;
};

export const LinkedAssetsSelect: React.FC<LinkedAssetsSelectProps> = ({
  Assets,
  setAssets,
  disabled = false,
}) => {
  const { assets, isLoading, isError, refetch } = useAssets();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [linkedAssets, setLinkedAssets] = useState<typeof Assets>([]);
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Auto-close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        isOpen &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setSelectedIds([]);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Sync incoming linked assets (for edit mode)
  useEffect(() => {
    if (Assets?.length > 0 && linkedAssets.length === 0) {
      const prelinked = Assets.map((a) => ({
        id: a.id,
        name: a.name,
        number: a.number,
      }));
      setLinkedAssets(prelinked);
    }
  }, [Assets, linkedAssets.length]);

  // Filter assets
  const filteredAssets = useMemo(() => {
    return assets.filter(
      (a) =>
        a.number?.toLowerCase().includes(search.toLowerCase()) ||
        a.name?.toLowerCase().includes(search.toLowerCase())
    );
  }, [assets, search]);

  const handleSelect = (id: string) => {
    if (disabled) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleAddSelected = () => {
    if (disabled) return;

    const newAssets = assets.filter((a) =>
      selectedIds.includes(String(a.id))
    );

    const uniqueNewAssets = newAssets.filter(
      (a) => !linkedAssets.some((la) => la.id === a.id)
    );

    if (uniqueNewAssets.length === 0) {
      setSelectedIds([]);
      setIsOpen(false);
      return;
    }

    const updatedLinked: Linked[] = [
      ...linkedAssets,
      ...uniqueNewAssets.map((a) => ({
        id: a.id,
        name: a.name ?? "",
        number: a.number ?? "",
      })),
    ];

    setLinkedAssets(updatedLinked);
    setAssets(updatedLinked);
    setSelectedIds([]);
    setIsOpen(false);
  };

  const handleDelete = (id: number) => {
    if (disabled) return;

    const updated = linkedAssets.filter((a) => a.id !== id);
    setLinkedAssets(updated);
    setAssets(updated);
  };

  const handleOpen = async () => {
    if (disabled) return;
    setIsOpen(!isOpen);
    if (!isOpen) await refetch();
  };

  return (
    <div className="space-y-4" ref={dropdownRef}>
      <div className="flex items-center justify-between mb-2">
        <h6 className="text-sm font-semibold text-gray-800">Linked Assets</h6>

        {!disabled && (
          <Button
            onClick={handleAddSelected}
            disabled={selectedIds.length === 0}
            icon={<Plus size={16} />}
            variant="primaryRound"
          >
            {selectedIds.length > 0
              ? "Add Selected Asset(s)"
              : "Add"}
          </Button>
        )}
      </div>

      {/* Select Dropdown */}
      {!disabled && (
        <div className="flex items-start w-full gap-2">
          <div className="relative w-full">
            <button
              onClick={handleOpen}
              disabled={disabled}
              className="flex items-center justify-between w-full px-4 py-2 bg-gray-200 border rounded-md hover:bg-gray-50"
            >
              {selectedIds.length > 0
                ? `${selectedIds.length} asset(s) selected`
                : "Select Assets"}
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

                <div className="overflow-y-auto" style={{ maxHeight: "120px" }}>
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
                            Number
                          </th>
                          <th className="px-3 py-1 text-left border-b">
                            Name
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAssets.map((asset) => {
                          const isSelected = selectedIds.includes(
                            String(asset.id)
                          );

                          const alreadyLinked = linkedAssets.some(
                            (la) => la.id === asset.id
                          );

                          return (
                            <tr
                              key={asset.id}
                              onClick={() =>
                                !alreadyLinked &&
                                handleSelect(String(asset.id))
                              }
                              className={`cursor-pointer ${
                                alreadyLinked
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                  : isSelected
                                  ? "bg-blue-50 hover:bg-blue-100"
                                  : "hover:bg-gray-50"
                              }`}
                            >
                              <td className="px-3 py-1 text-center border-b">
                                {!alreadyLinked && (
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() =>
                                      handleSelect(String(asset.id))
                                    }
                                    onClick={(e) => e.stopPropagation()}
                                  />
                                )}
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
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Linked Assets Table */}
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
                    {!disabled && (
                      <>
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
                      </>
                    )}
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
