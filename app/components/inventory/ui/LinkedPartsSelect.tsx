"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useParts } from "../hooks/useParts";
import { Eye, Trash2, Plus } from "lucide-react";
import { Button } from "app/components/ui";
import IconButton from "app/components/common/IconButton";
import { Linked } from "../libs/types";

type LinkedPartsSelectProps = {
  Parts: Linked[];
  setParts: (pt: Linked[]) => void;
  disabled?: boolean;
};

export const LinkedPartsSelect: React.FC<LinkedPartsSelectProps> = ({
  Parts,
  setParts,
  disabled = false,
}) => {
  const { parts, isLoading, isError, refetch } = useParts();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [linkedParts, setLinkedParts] = useState<typeof Parts>([]);
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Auto-close on click outside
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

  // Sync incoming linked parts when editing
  useEffect(() => {
    if (Parts?.length > 0 && linkedParts.length === 0) {
      const prelinked = Parts.map((p) => ({
        id: p.id,
        name: p.name,
        number: p.number,
      }));
      setLinkedParts(prelinked);
    }
  }, [Parts, linkedParts.length]);

  // Filtered parts based on search
  const filteredParts = useMemo(() => {
    return parts.filter(
      (p) =>
        p.number?.toLowerCase().includes(search.toLowerCase()) ||
        p.name?.toLowerCase().includes(search.toLowerCase())
    );
  }, [parts, search]);

  const handleSelect = (id: string) => {
    if (disabled) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleAddSelected = () => {
    if (disabled) return;

    const newParts = parts.filter((p) => selectedIds.includes(String(p.id)));

    const uniqueNewParts = newParts.filter(
      (p) => !linkedParts.some((lp) => lp.id === p.id)
    );

    if (uniqueNewParts.length === 0) {
      setSelectedIds([]);
      setIsOpen(false);
      return;
    }

    const updatedLinked: Linked[] = [
      ...linkedParts,
      ...uniqueNewParts.map((p) => ({
        id: p.id,
        name: p.name ?? "",
        number: p.number ?? "",
      })),
    ];

    setLinkedParts(updatedLinked);
    setParts(updatedLinked);
    setSelectedIds([]);
    setIsOpen(false);
  };

  const handleDelete = (id: number) => {
    if (disabled) return;
    const updated = linkedParts.filter((p) => p.id !== id);
    setLinkedParts(updated);
    setParts(updated);
  };

  const handleOpen = async () => {
    if (disabled) return;
    setIsOpen(!isOpen);
    if (!isOpen) await refetch();
  };

  return (
    <div className="space-y-4" ref={dropdownRef}>
      <div className="flex items-center justify-between mb-2">
        <h6 className="text-sm font-semibold text-gray-800">
          Maintenance Parts
        </h6>
        {!disabled && (
          <Button
            onClick={handleAddSelected}
            disabled={selectedIds.length === 0}
            icon={<Plus size={16} />}
            variant="primaryRound"
          >
            {selectedIds.length > 0
              ? "Add Selected Part(s)"
              : "Add"}
          </Button>
        )}
      </div>

      {!disabled && (
        <div className="flex items-start w-full gap-2">
          <div className="relative w-full">
            <button
              onClick={handleOpen}
              disabled={disabled}
              className="flex items-center justify-between w-full px-4 py-2 bg-gray-200 border rounded-md hover:bg-gray-50"
            >
              {selectedIds.length > 0
                ? `${selectedIds.length} part(s) selected`
                : "Select Parts"}
              <span className="text-gray-500">▾</span>
            </button>

            {isOpen && (
              <div className="absolute z-50 w-full mt-[-10px] bg-white border rounded-lg shadow-lg">
                <div className="p-2 border-b">
                  <input
                    type="text"
                    placeholder="Search parts..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-400 rounded-md"
                  />
                </div>

                <div className="overflow-y-auto" style={{ maxHeight: "120px" }}>
                  {isLoading && (
                    <div className="py-2 text-sm text-center text-gray-500">
                      Loading parts...
                    </div>
                  )}

                  {isError && (
                    <div className="py-2 text-sm text-center text-red-500">
                      Failed to load parts
                    </div>
                  )}

                  {!isLoading && filteredParts.length > 0 && (
                    <table className="w-full text-sm border-collapse">
                      <thead className="sticky top-0 bg-gray-100">
                        <tr>
                          <th className="w-8 px-3 py-1 text-left border-b"></th>
                          <th className="px-3 py-1 text-left border-b">
                            Number
                          </th>
                          <th className="px-3 py-1 text-left border-b">Name</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredParts.map((part) => {
                          const isSelected = selectedIds.includes(String(part.id));
                          const alreadyLinked = linkedParts.some(
                            (lp) => lp.id === part.id
                          );
                          return (
                            <tr
                              key={part.id}
                              onClick={() =>
                                !alreadyLinked && handleSelect(String(part.id))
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
                                      handleSelect(String(part.id))
                                    }
                                    onClick={(e) => e.stopPropagation()}
                                  />
                                )}
                              </td>
                              <td className="px-3 py-1 font-medium border-b">
                                {part.number}
                              </td>
                              <td className="px-3 py-1 text-gray-700 border-b">
                                {part.name}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}

                  {!isLoading && filteredParts.length === 0 && (
                    <div className="p-3 text-sm text-center text-gray-500">
                      No parts found
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {linkedParts.length > 0 && (
        <div className="overflow-x-auto border rounded-lg">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 text-left border-b">Part Number</th>
                <th className="px-3 py-2 text-left border-b">Name</th>
                <th className="px-3 py-2 text-center border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {linkedParts.map((part) => (
                <tr key={part.id} className="border-b hover:bg-gray-50">
                  <td className="px-3 py-2">{part.number}</td>
                  <td className="px-3 py-2">{part.name}</td>
                  <td className="flex justify-center gap-2 px-3 py-2 text-center">
                    {!disabled && (
                      <>
                        <IconButton
                          title="View Part"
                          icon={<Eye size={16} />}
                          className="text-[#00104c] hover:text-blue-700"
                        />
                        <IconButton
                          title="Delete Part"
                          onClick={() => handleDelete(part.id)}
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
