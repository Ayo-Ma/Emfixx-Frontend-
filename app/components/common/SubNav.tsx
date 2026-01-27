"use client";

import React from "react";
import { Trash2, Upload, Download, ArrowUpDown, Search } from "lucide-react";
import { Input } from "../ui/form/Input";
import { Select } from "../ui";

export interface SubNavProps {
  title: string;
  search: string;
  onSearch: (v: string) => void;
  onDelete?: () => void;
  deleteDisabled?: boolean;
  onImport?: () => void;
  importDisabled?: boolean;
  onExport?: () => void;
  exportDisabled?: boolean;
  onSort?: (key: string, dir: "asc" | "desc") => void;
  selectedCount?: number;
  sortOptions?: { key: string; label: string }[];
}

export const SubNav: React.FC<SubNavProps> = ({
  title = "Asset",
  search = "",
  onSearch = () => {},
  onDelete = () => {},
  deleteDisabled = false,
  onImport = () => {},
  importDisabled = false,
  onExport = () => {},
  exportDisabled = false,
  onSort = () => {},
  selectedCount = 0,
  sortOptions = [
    { key: "id", label: "ID" },
    { key: "number", label: "Number" },
    { key: "name", label: "Name1" },
    { key: "facility", label: "Facility" },
    { key: "location", label: "Location" },
    { key: "category", label: "Category" },
    { key: "status", label: "Status" },
    { key: "stockQty", label: "Stock Qty" },
  ],
}) => {
  const [sortKey, setSortKey] = React.useState(sortOptions[0]?.key || "name");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");

  const toggleSortDir = () => {
    const newDir = sortDir === "asc" ? "desc" : "asc";
    setSortDir(newDir);
    onSort?.(sortKey, newDir);
  };

  const handleSortChange = (key: string) => {
    setSortKey(key);
    onSort?.(key, sortDir);
  };

  return (
    <div className="flex w-full h-[32px] gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Input
        type="text"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder={`Search ${title.toLowerCase()}...`}
        icon2={<Search size={16} className="text-gray-400" />}
        className="h-[32px] rounded-lg"
      />

      <Select
        value={sortKey}
        onChange={(e) => handleSortChange(e.target.value)}
        options={sortOptions.map((opt) => ({
          value: opt.key,
          label: `Sort by ${opt.label}`,
        }))}
        className="h-[32px] w-40"
        conclassName="min-w-[220px]"
      />

      <button
        onClick={toggleSortDir}
        className="p-2 text-gray-600 border rounded-lg hover:bg-gray-200"
        title="Toggle Sort Direction"
      >
        <ArrowUpDown size={16} />
      </button>

      {onDelete && (
        <button
          onClick={onDelete}
          disabled={deleteDisabled}
          className={`flex items-center gap-1 px-3 py-1 text-sm border rounded-lg ${
            deleteDisabled
              ? "opacity-50 cursor-not-allowed"
              : "hover:bg-red-100 hover:text-red-600 border-red-300"
          }`}
        >
          <Trash2 className="text-red-600" size={14} /> Delete
          {selectedCount > 0 && (
            <span className="ml-1 text-xs text-red-600">
              ({selectedCount})
            </span>
          )}
        </button>
      )}

      {onImport && (
        <button
          onClick={onImport}
          disabled={importDisabled}
          className={`flex items-center gap-1 px-3 py-1 text-sm border rounded-lg ${
            importDisabled
              ? "opacity-50 cursor-not-allowed"
              : "hover:bg-gray-200"
          }`}
        >
          <Upload size={14} /> Import
        </button>
      )}

      {onExport && (
        <button
          onClick={onExport}
          disabled={exportDisabled}
          className={`flex items-center gap-1 px-3 py-1 text-sm border rounded-lg ${
            exportDisabled
              ? "opacity-50 cursor-not-allowed"
              : "hover:bg-gray-200"
          }`}
        >
          <Download size={14} /> Export
        </button>
      )}
    </div>
  );
};