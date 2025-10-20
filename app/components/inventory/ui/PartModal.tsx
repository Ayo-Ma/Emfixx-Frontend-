"use client";
import React, { useEffect } from "react";
import { PartDto } from "../libs/types";
import { SpecificationList } from "./SpecificationList";
import { FileUpload } from "../libs/FileUpload";
import { useFormFields } from "../../../lib/hooks/useFormFields";

type Props = {
  open: boolean;
  mode: "create" | "edit" | "view";
  initial?: PartDto;
  onClose: () => void;
  onSave?: (payload: PartDto) => Promise<void> | void;
  assetsList?: { id: string | number; name: string }[];
};

export const PartModal: React.FC<Props> = ({
  open,
  mode,
  initial,
  onClose,
  onSave,
  assetsList = [],
}) => {
  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  // ✅ Initialize form using the shared hook
  const { form, setField, resetForm, setForm } = useFormFields<PartDto>(
    initial ?? {
      id: "",
      name: "",
      location: "",
      partNumber: "",
      unit: "",
      stockQty: 0,
      status: "In Stock",
      specs: [],
      documents: [],
      linkedAssets: [],
    }
  );

  // Reset form whenever modal opens or initial changes
  useEffect(() => {
    if (open) {
      setForm(
        initial ?? {
          id: "",
          name: "",
          location: "",
          partNumber: "",
          unit: "",
          stockQty: 0,
          status: "In Stock",
          specs: [],
          documents: [],
          linkedAssets: [],
        }
      );
    }
  }, [open, initial, setForm]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-6">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-4xl p-6 bg-white shadow-xl rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">
            {isCreate
              ? "Add New Part"
              : isEdit
              ? `Edit Part | ${form.partNumber || form.id}`
              : `Part Details | ${form.partNumber || form.id}`}
          </h3>
          <button onClick={onClose} className="text-gray-600 hover:text-black">
            ✕
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Left side */}
          <div className="flex items-start gap-4">
            {/* Image placeholder */}
            <div className="flex items-center justify-center bg-gray-100 rounded-md w-28 h-28">
              Image
            </div>

            <div className="flex-1">
              {/* Name + Status */}
              <div className="flex items-center gap-2 mb-2">
                <label className="block w-20 text-sm">Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  disabled={isView}
                  className="flex-1 px-3 py-2 border rounded"
                  placeholder="Part Name"
                />

                <label className="block w-24 ml-4 text-sm">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setField("status", e.target.value)}
                  disabled={isView}
                  className="px-3 py-2 border rounded"
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>

              {/* Part No + Qty */}
              <div className="flex items-center gap-2 mb-2">
                <label className="block w-20 text-sm">Part No</label>
                <input
                  value={form.partNumber}
                  onChange={(e) => setField("partNumber", e.target.value)}
                  disabled={isView}
                  className="flex-1 px-3 py-2 border rounded"
                  placeholder="Part Number"
                />

                <label className="block w-20 ml-4 text-sm">Stock Qty</label>
                <input
                  type="number"
                  value={form.stockQty ?? ""}
                  onChange={(e) => setField("stockQty", Number(e.target.value))}
                  disabled={isView}
                  className="px-3 py-2 border rounded w-36"
                  placeholder="Qty"
                />
              </div>

              {/* Documents */}
              <div className="flex items-center gap-2">
                <label className="block w-20 text-sm">Documents</label>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <input
                      value={(form.documents || []).join(", ")}
                      disabled
                      className="flex-1 px-3 py-2 border rounded"
                    />
                    <FileUpload
                      onUploaded={(url) =>
                        setField("documents", [...(form.documents || []), url])
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right side */}
          <div>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={form.unit || ""}
                onChange={(e) => setField("unit", e.target.value)}
                disabled={isView}
                placeholder="Unit"
                className="px-3 py-2 border rounded"
              />

              {/* Linked Assets dropdown */}
              <div className="flex gap-2">
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value)
                      setField("linkedAssets", [
                        ...(form.linkedAssets || []),
                        e.target.value,
                      ]);
                  }}
                  disabled={isView}
                  className="w-full px-3 py-2 border rounded"
                >
                  <option value="">Select Asset</option>
                  {assetsList.map((a) => (
                    <option key={a.id} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() =>
                    setField("linkedAssets", [
                      ...(form.linkedAssets || []),
                      "New Asset",
                    ])
                  }
                  disabled={isView}
                  className="px-3 py-1 border rounded"
                >
                  + Add
                </button>
              </div>
            </div>

            <div className="mt-4">
              <label className="block mb-2 text-sm">Part Specifications</label>
              <SpecificationList
                specs={form.specs ?? []}
                setSpecs={(s) => setField("specs", s)}
              />
            </div>
          </div>

          {/* Linked Assets List + Footer */}
          <div className="grid grid-cols-2 col-span-2 gap-4">
            <div>
              <label className="block mb-2 text-sm">Linked Assets</label>
              <div className="space-y-2">
                {(form.linkedAssets || []).map((a, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2 border rounded"
                  >
                    <div className="text-sm">{a}</div>
                    {!isView && (
                      <button
                        onClick={() =>
                          setField(
                            "linkedAssets",
                            (form.linkedAssets || []).filter(
                              (_, idx) => idx !== i
                            )
                          )
                        }
                        className="text-red-600"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  resetForm();
                  onClose();
                }}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>

              {!isView && (
                <button
                  onClick={() => onSave?.(form)}
                  className="px-4 py-2 text-white bg-indigo-700 rounded hover:bg-indigo-800"
                >
                  {isCreate ? "Add Part" : "Save Changes"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
