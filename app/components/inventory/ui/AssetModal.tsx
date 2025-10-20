"use client";
import React, { useEffect } from "react";
import { AssetDto } from "../libs/types";
import { SpecificationList } from "./SpecificationList";
import { FileUpload } from "../libs/FileUpload";
import { useFormFields } from "../../../lib/hooks/useFormFields"; // <-- Reusable typed hook
import { Button, Modal } from "app/components/ui";
import { SaveIcon } from "lucide-react";

type Props = {
  open: boolean;
  mode: "create" | "edit" | "view";
  initial?: AssetDto;
  onClose: () => void;
  onSave?: (payload: AssetDto) => Promise<void> | void;
};

export const AssetModal: React.FC<Props> = ({
  open,
  mode,
  initial,
  onClose,
  onSave,
}) => {
  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  // ✅ Initialize form using reusable hook
  const { form, setField, resetForm, setForm } = useFormFields<AssetDto>(
    initial ?? {
      id: "",
      assetNumber: "",
      name: "",
      type: "",
      status: "Active",
      facility: "",
      location: "",
      manufacturer: "",
      modelNo: "",
      serial: "",
      specs: [],
      documents: [],
      parts: [],
    }
  );

  // ✅ Reset form whenever modal opens or initial changes
  useEffect(() => {
    if (open) {
      setForm(
        initial ?? {
          id: "",
          assetNumber: "",
          name: "",
          type: "",
          status: "Active",
          facility: "",
          location: "",
          manufacturer: "",
          modelNo: "",
          serial: "",
          specs: [],
          documents: [],
          parts: [],
        }
      );
    }
  }, [open, initial, setForm]);

  if (!open) return null;

  return (
   
          <Modal
                isOpen={open}
                onClose={onClose}
                title={isCreate ? "Add New Asset" : isEdit ? `Edit Asset | ${form.assetNumber || form.id}` :  `Asset Details | ${form.assetNumber || form.id}`}
                size="xl"
                footer={
                    !isView && (
                    <>
                        <Button   variant="outline" onClick={() => {
                                    resetForm();
                                    onClose();
                                  }} className="px-4 py-2 border rounded hover:bg-gray-100">
                        Close
                        </Button>
                        <Button variant="primaryRound" onClick={() => onSave?.(form)} className="px-4 py-2 text-white bg-blue-700 rounded hover:bg-blue-800">
                        <SaveIcon/> Save
                        </Button>
                    </>
                    )
                }
            >
        {/* Main Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Left section */}
          <div className="flex items-start gap-4">
            {/* Placeholder for image */}
            <div className="flex items-center justify-center bg-gray-100 rounded-md w-28 h-28">
              Image
            </div>

            <div className="flex-1">
              {/* Name & Status */}
              <div className="flex items-center gap-2 mb-2">
                <label className="block w-20 text-sm">Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  disabled={isView}
                  className="flex-1 px-3 py-2 border rounded"
                  placeholder="Asset Name"
                />

                <label className="block w-20 ml-4 text-sm">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setField("status", e.target.value)}
                  disabled={isView}
                  className="px-3 py-2 border rounded"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Type & Asset ID */}
              <div className="flex items-center gap-2 mb-2">
                <label className="block w-20 text-sm">Type</label>
                <input
                  value={form.type || ""}
                  onChange={(e) => setField("type", e.target.value)}
                  disabled={isView}
                  className="flex-1 px-3 py-2 border rounded"
                  placeholder="Select Type"
                />
                <label className="block w-20 ml-4 text-sm">Asset ID</label>
                <input
                  value={form.assetNumber || ""}
                  onChange={(e) => setField("assetNumber", e.target.value)}
                  disabled={isView || !isCreate}
                  className="w-56 px-3 py-2 border rounded"
                  placeholder="Asset ID"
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
                value={form.facility || ""}
                onChange={(e) => setField("facility", e.target.value)}
                disabled={isView}
                placeholder="Facility"
                className="px-3 py-2 border rounded"
              />
              <input
                value={form.location || ""}
                onChange={(e) => setField("location", e.target.value)}
                disabled={isView}
                placeholder="Location"
                className="px-3 py-2 border rounded"
              />
              <input
                value={form.manufacturer || ""}
                onChange={(e) => setField("manufacturer", e.target.value)}
                disabled={isView}
                placeholder="Manufacturer"
                className="px-3 py-2 border rounded"
              />
              <input
                value={form.modelNo || ""}
                onChange={(e) => setField("modelNo", e.target.value)}
                disabled={isView}
                placeholder="Model No."
                className="px-3 py-2 border rounded"
              />
              <input
                value={form.serial || ""}
                onChange={(e) => setField("serial", e.target.value)}
                disabled={isView}
                placeholder="Serial Number"
                className="px-3 py-2 border rounded"
              />
            </div>

            <div className="mt-4">
              <label className="block mb-2 text-sm">Asset Specifications</label>
              <SpecificationList
                specs={form.specs ?? []}
                setSpecs={(s) => setField("specs", s)}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end col-span-2 gap-3 mt-4">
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
                {isCreate ? "Add Asset" : "Save Changes"}
              </button>
            )}
          </div>
        </div>
    </Modal>
  );
};
