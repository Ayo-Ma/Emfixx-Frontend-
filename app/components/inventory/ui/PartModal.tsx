"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  PartDto,
  PartForm,
  Upload,
  partDefaultForm,
} from "../libs/types";
import { validatePartForm } from "../libs/apiClient";
import { useFormFields } from "../../../lib/hooks/useFormFields";
import { Modal, Input, Select } from "app/components/ui";
import { GalleryUpload } from "app/components/common/GalleryImage";
import { FileUpload } from "../libs/FileUpload";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import { useParts } from "../hooks/useParts";

import { PlusIcon, SaveIcon, PrinterIcon } from "lucide-react";
import { SpecificationList } from "./SpecificationList";
import { LinkedAssetsSelect } from "./LinkedAssetSelect";

/* ---------------- Hybrid Options Hook ---------------- */
const usePartOptions = (mode: "test" | "api" = "test") => {
  const [options, setOptions] = useState({
    category: [] as { value: string; label: string }[],
    facility: [] as { value: string; label: string }[],
    section: [] as { value: string; label: string }[],
    location: [] as { value: string; label: string }[],
    manufacturer: [] as { value: string; label: string }[],
    supplier: [] as { value: string; label: string }[],
    unit: [] as { value: string; label: string }[],
    shelfNumber: [] as { value: string; label: string }[],
    installedBy: [] as { value: string; label: string }[],
    currency: [] as { value: string; label: string }[],
    status: [] as { value: string; label: string }[],
  });

  useEffect(() => {
    if (mode === "test") {
      setOptions({
        category: [
          { value: "Mechanical", label: "Mechanical" },
          { value: "Electrical", label: "Electrical" },
          { value: "Hydraulic", label: "Hydraulic" },
        ],
         currency: [
          { value: "NGN", label: "NGN" },
          { value: "USD", label: "USD" },
          { value: "EUR", label: "EUR" },
        ],

        status: [
          { value: "Out of Stock", label: "Out of Stock" },
          { value: "Low Stock", label: "Low Stock" },
          { value: "In Stock", label: "In Stock" },
          { value: "Reserved", label: "Reserved" },
          { value: "Defective", label: "Defective" },
        ],

        facility: [
          { value: "Main Plant", label: "Main Plant" },
          { value: "Remote Site", label: "Remote Site" },
          { value: "Workshop", label: "Workshop" },
        ],

        section: [
          { value: "Production", label: "Production" },
          { value: "Maintenance", label: "Maintenance" },
          { value: "Utilities", label: "Utilities" },
        ],
        location: [
          { value: "Ubit", label: "Ubit" },
          { value: "Inim", label: "Inim" },
          { value: "Erha", label: "Erha" },
        ],

        manufacturer: [
          { value: "SKF", label: "SKF" },
          { value: "ABB", label: "ABB" },
          { value: "Festo", label: "Festo" },
          { value: "Siemens", label: "Siemens" },
        ],
        shelfNumber: [
          { value: "S-1", label: "S-1" },
          { value: "S-2", label: "S-2" },
          { value: "S-3", label: "S-3" },
          { value: "S-4", label: "S-4" },
          { value: "S-5", label: "S-5" },
          { value: "S-6", label: "S-6" },
          { value: "S-7", label: "S-7" },
          { value: "S-8", label: "S-8" },
          { value: "S-9", label: "S-9" },
          { value: "S-10", label: "S-10" },
        ],

        supplier: [
          { value: "SKF", label: "SKF" },
          { value: "ABB", label: "ABB" },
          { value: "Festo", label: "Festo" },
        ],
      unit: [
        { value: "pcs", label: "pcs" },            // pieces – most common
        { value: "set", label: "set" },            // assembly sets
        { value: "kg", label: "kg" },              // mass
        { value: "g", label: "g" },                // small mass items
        { value: "ltr", label: "ltr" },            // lubricants, fluids
        { value: "ml", label: "ml" },              // small fluids
        { value: "m", label: "m" },                // cables, hoses
        { value: "mm", label: "mm" },              // gaskets, shims
        { value: "roll", label: "roll" },          // tapes, cables
        { value: "box", label: "box" },            // packaged items
        { value: "pack", label: "pack" },          // multiple items
        { value: "tube", label: "tube" },          // grease, chemical tubes
        { value: "can", label: "can" },            // oil cans
        { value: "bottle", label: "bottle" },      // chemicals
        { value: "pair", label: "pair" },          // bearings, gloves
      ],
      installedBy: [
          // Vendors
          { value: "SKF Service Team", label: "SKF Service Team" },
          { value: "ABB Field Support", label: "ABB Field Support" },
          { value: "Festo Technical Crew", label: "Festo Technical Crew" },
          { value: "Siemens Service Partner", label: "Siemens Service Partner" },

          // OEM Engineers
          { value: "OEM Engineer - Electrical", label: "OEM Engineer - Electrical" },
          { value: "OEM Engineer - Mechanical", label: "OEM Engineer - Mechanical" },
          { value: "OEM Hydraulic Specialist", label: "OEM Hydraulic Specialist" },

          // Person Names
          { value: "John Adeyemi", label: "John Adeyemi" },
          { value: "Emeka Okafor", label: "Emeka Okafor" },
          { value: "Samuel Peters", label: "Samuel Peters" },
          { value: "Ibrahim Musa", label: "Ibrahim Musa" },
          { value: "Chinedu Eze", label: "Chinedu Eze" },
        ],
      });

    }
  }, [mode]);

  return options;
};
/* ---------------------------------------------------- */

type Props = {
  open: boolean;
  mode: "create" | "edit" | "view";
  initial?: PartDto;
  onClose: () => void;
  onSave?: (payload: PartForm) => Promise<void> | void;
};

export const PartModal: React.FC<Props> = ({
  open,
  mode,
  initial,
  onClose,
  onSave,
}) => {
  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const tabs = [
    { id: "loc", label: "Part Location" },
    { id: "spec", label: "Specifications & Linked Assets" },
    { id: "stock", label: "Stock & Documents" },
  ];

  const partOptions = usePartOptions("test");
  const { form, setField, resetForm, setForm } = useFormFields<PartForm>(partDefaultForm);
  const { createPart, updatePart } = useParts();
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [errors, setErrors] = useState<Partial<Record<keyof PartForm, string>>>({});
  const [confirmClose, setConfirmClose] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  useEffect(() => {
    if (open) {
      if (initial) {
        setForm({ ...partDefaultForm, ...initial });
      } else {
        setForm(partDefaultForm);
      }
      setErrors({});
    }
  }, [open, initial, setForm]);

  const handleGalleryChange = useCallback(
    (images: Upload[]) => setField("images", images),
    [setField]
  );

  const handleFileUploadChange = useCallback(
    (documents: Upload[]) => setField("documents", documents),
    [setField]
  );

  const handleSave = async () => {
    const { isValid, errors: validationErrors } = validatePartForm(form);
    setErrors(validationErrors);
    if (!isValid) return;

    try {
      if (form.id === 0) {
        await createPart(form);
      } else {
        await updatePart({ id: form.id, payload: form });
      }
      onSave?.(form);
      resetForm();
      onClose();
    } catch (err) {
      console.error("Part save failed:", err);
    }
  };

  if (!open) return null;

  return (
    <div>
      <Modal
        isOpen={open}
        onClose={() => {
          const baseForm = initial || partDefaultForm;
          const hasChanges = JSON.stringify(form) !== JSON.stringify(baseForm);
          if (hasChanges) {
            setConfirmClose(true);
            setPendingClose(true);
            return;
          }
          resetForm();
          onClose();
        }}
        title={
          isCreate
            ? "Add New Part"
            : isEdit
            ? `Edit Part | ${initial?.number || initial?.id}`
            : `Part Details | ${initial?.number || initial?.id}`
        }
        size="xl"
        showFooter={true}
        showSave={false}
        saveLabel={isCreate ? "Add Part" : isView ? "Print" : "Save Changes"}
        saveIcon={isCreate ? <PlusIcon /> : isView ? <PrinterIcon /> : <SaveIcon />}
        onSave={handleSave}
      >
        <div className="flex flex-col">
          {/* ---------- GENERAL INFO ---------- */}
          <div className="flex gap-4">
            <GalleryUpload
              initialImages={form.images || []}
              onChange={handleGalleryChange}
            />

            <div className="flex flex-col w-full h-full gap-4">
              {/* Row 1 */}
              <div className="flex items-center w-full gap-4">
                <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-fit">Tag/No:</label>
                  <Input
                    value={form.number}
                    onChange={(e) => setField("number", e.target.value)}
                    disabled={isView}
                    placeholder="Part Number"
                  />
                </div>
                
                <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-fit">Category:</label>
                    <Select
                      value={form.category}
                      onChange={(e) => setField("category", e.target.value)}
                      options={partOptions.category}
                      className="h-[32px] w-full"
                      conclassName="w-full"
                      disabled={isView}
                    />
                </div>
               <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-fit">Status:</label>
                   <Select
                    value={form.status}
                    onChange={(e) =>
                      setField("status", e.target.value)
                    }
                    options={partOptions.status}
                    className="h-[32px] w-full"
                    conclassName="w-full"
                    disabled={isView}
                  />
                </div>
                
              </div>

              {/* Row 2 */}
              <div className="flex items-center w-full gap-4">
                <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-fit">Name:</label>
                  <Input
                    value={form.name}
                    onChange={(e) => setField("name", e.target.value)}
                    disabled={isView}
                    placeholder="Part Name"
                    error={errors.name}
                    className="h-[32px]"
                  />
                </div>
  
                <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-fit">Supplier/Vendor:</label>
                  <Select
                    value={form.supplier}
                     onChange={(e) => setField("supplier", e.target.value)}
                    options={partOptions.supplier}
                    className="h-[32px] w-full"
                    conclassName="w-full"
                    disabled={isView}
                  />
                </div>
              </div>

              {/* Row 3 - Manufacturer/Supplier/Model/Serial */}
                  
              <div className="flex items-center w-full gap-4">
                <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-fit">Manufacturer:</label>
                   <Select
                    value={form.manufacturer}
                     onChange={(e) => setField("manufacturer", e.target.value)}
                    options={partOptions.manufacturer}
                    className="h-[32px] w-full"
                    conclassName="w-full"
                    disabled={isView}
                  />
                </div>
  
                <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-fit">Model:</label>
                  <Input
                    value={form.modelNo}
                    onChange={(e) => setField("modelNo", e.target.value)}
                    placeholder="Model No"
                    disabled={isView}
                    className="h-[32px]"
                  />
                </div>
              </div>
  
              {/* Row 4 */}
              <div className="flex items-center w-full gap-4">
                <div className="flex items-center w-full gap-2">
                  <label className="text-sm font-bold w-fit">Serial:</label>
                  <Input
                    value={form.serial}
                    onChange={(e) => setField("serial", e.target.value)}
                    placeholder="Serial No"
                    disabled={isView}
                    className="h-[32px] w-full"
                  />
                </div>
                <div className="flex items-center w-full gap-2">
                  <label className="text-sm font-bold w-[120px]">Stock Qty.:</label>
                  <Input
                    value={form.stockQty}
                    type="number"
                    onChange={(e) => setField("stockQty", Number(e.target.value))}
                    disabled={isView}
                    className="h-[32px] w-full"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm font-bold w-fit">Unit:</label>
                  <Select
                    value={form.unit}
                     onChange={(e) => setField("unit", e.target.value)}
                    options={partOptions.unit}
                    className="h-[32px] w-full"
                    conclassName="w-[100px]"
                    disabled={isView}
                  />
                </div>
              </div>
              {/* Row 5 */}
              <div className="flex items-center w-full gap-4">
                 <div className="flex items-center w-full gap-2">
                  <label className="text-sm font-bold w-fit">Purchased:</label>
                  <Input
                    type="date"
                    value={form.purchaseDate || ""}
                    onChange={(e) =>
                      setField("purchaseDate", e.target.value)
                    }
                    disabled={isView}
                    className="px-3 py-2 border rounded"
                  />
                </div>
  
                <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-fit">Installed:</label>
                  <Input
                    type="date"
                    value={form.installedDate || ""}
                    onChange={(e) => setField("installedDate", e.target.value)}
                    disabled={isView}
                    className={`px-3 py-2 border rounded ${
                      errors.installedDate ? "border-red-500" : ""
                    }`}
                  />
                </div>
                 <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-[90px]">Installed By:</label>
                  <Select
                    value={form.installedBy}
                    onChange={(e) => setField("installedBy", e.target.value)}
                    options={partOptions.installedBy}
                    disabled={isView}
                    className="h-[32px]"
                    conclassName="w-[180px]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ---------- TABS ---------- */}
          <div className="mt-6">
            <div className="flex gap-2 pb-0">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3 py-1 rounded-t-md ${
                    activeTab === t.id ? "bg-white" : "text-gray-600"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="mt-0 bg-white p-4 rounded-b-md overflow-y-auto min-h-[300px]">
              {/* LOCATION TAB */}
              <div className={`${activeTab === "loc" ? "block" : "hidden"}`}>
                <div className="flex items-center w-full gap-4">
                  <div className="flex items-center flex-1 gap-2">
                    <label className="text-sm font-bold w-fit">Location:</label>
                    <Select
                      value={form.location}
                      onChange={(e) => setField("location", e.target.value)}
                      options={partOptions.location}
                      disabled={isView}
                      className="h-[32px] w-full"
                      conclassName="w-full"
                    />
                  </div>
  
                  <div className="flex items-center flex-1 gap-2">
                    <label className="text-sm font-bold w-fit">Facility:</label>
                    <Select
                      value={form.facility}
                      onChange={(e) => setField("facility", e.target.value)}
                      options={partOptions.facility}
                      disabled={isView}
                      className="h-[32px] w-full"
                      conclassName="w-full"
                    />
                  </div>
  
                 
                </div>
                <div className="flex items-center w-full gap-4 mt-4">
                 <div className="flex items-center flex-1 gap-2">
                    <label className="text-sm font-bold w-fit">Section:</label>
                    <Select
                      value={form.section}
                      onChange={(e) => setField("section", e.target.value)}
                      options={partOptions.section}
                      disabled={isView}
                      className="h-[32px] w-full"
                      conclassName="w-full"
                    />
                  </div>
                  <div className="flex items-center flex-1 gap-2">
                    <label className="text-sm font-bold w-[80px]">Shelf No.:</label>
                    <Select
                      value={form.shelfNumber}
                      onChange={(e) => setField("shelfNumber", e.target.value)}
                      options={partOptions.shelfNumber}
                      disabled={isView}
                      className="h-[32px] w-full"
                      conclassName="w-full"
                    />
                  </div>
                  </div>

              </div>
              

              {/* SPECIFICATIONS TAB */}
              <div className={`${activeTab === "spec" ? "block" : "hidden"}`}>
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between w-full gap-4">
                    <SpecificationList
                      specs={form.specs ?? []}
                      setSpecs={(specs) => setField("specs", specs)}
                      disabled={isView}
                    />
                    <div className="w-full">
                    <LinkedAssetsSelect
                      Assets={form.linkedAssets}
                      setAssets={(linkedAssets) => setField("linkedAssets", linkedAssets)}
                      disabled={isView}
                    />
                    </div>
                  </div>
                </div>
              </div>

              {/* STOCK & PURCHASE TAB */}
              <div className={`${activeTab === "stock" ? "block" : "hidden"}`}>
              <div className="flex items-center w-full gap-4">

                 
                
                <div className="flex items-center w-full gap-2">
                  <label className="text-sm font-bold w-[150px]">Reorder Level:</label>
                  <Input
                    type="number"
                    value={form.reorderLevel}
                    onChange={(e) =>
                      setField("reorderLevel", Number(e.target.value))
                    }
                    disabled={isView}
                    className= " h-[32px] px-3 py-2 border rounded"
                  />
                </div>     
                <div className="flex items-center w-full gap-2">
                  <label className="text-sm font-bold w-[150px]">Purchase Cost:</label>
                  <Input
                    type="number"
                    value={form.cost}
                    onChange={(e) =>
                      setField("cost", Number(e.target.value))
                    }
                    disabled={isView}
                    className="px-3 h-[32px] py-2 border rounded"
                  />
                </div>  
                <div className="flex items-center gap-2 w-fit">
                  <Select
                      value={form.currency}
                      onChange={(e) => setField("currency", e.target.value)}
                      options={partOptions.currency}
                      disabled={isView}
                      className="h-[32px] w-full"
                      conclassName="w-[100px]"
                    />
                </div>              
                
              </div>
                <div className="flex flex-col mt-2">
                <FileUpload
                label="Documents:"
                  initialDocs={form.documents || []}
                  onUploaded={handleFileUploadChange}
                  disabled={isView}
                />
              </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* UNSAVED CHANGES CONFIRMATION */}
      <ConfirmationDialog
        open={confirmClose}
        title="Discard changes?"
        message="You have unsaved changes. Are you sure you want to close without saving?"
        onConfirm={() => {
          setConfirmClose(false);
          resetForm();
          if (pendingClose) {
            setPendingClose(false);
            onClose();
          }
        }}
        onCancel={() => {
          setConfirmClose(false);
          setPendingClose(false);
        }}
      />
    </div>
  );
};
