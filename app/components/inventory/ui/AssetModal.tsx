"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AssetForm, AssetStatus, Upload, assetDefaultForm } from "../libs/types";
import { validateAssetForm } from "../libs/apiClient";
import { useFormFields } from "../../../lib/hooks/useFormFields";
import { Modal, Input, Select } from "app/components/ui";
import { PlusIcon, PrinterIcon, SaveIcon } from "lucide-react";
import { GalleryUpload } from "app/components/common/GalleryImage";
import { LinkedPartsSelect } from "./LinkedPartsSelect";
import { SpecificationList } from "./SpecificationList";
import { FileUpload } from "../libs/FileUpload";
import { useAssets } from "../hooks/useAssets";
import ConfirmationDialog from "app/components/ui/form/lib/ConfirmationDialog";
import isEqual from "lodash/isEqual";



/* ---------------- Hybrid Options Hook ---------------- */
const useAssetOptions = (mode: "test" | "api" = "test") => {
  const [options, setOptions] = useState({
    category: [] as { value: string; label: string }[],
    facility: [] as { value: string; label: string }[],
    section: [] as { value: string; label: string }[],
    location: [] as { value: string; label: string }[],
    manufacturer: [] as { value: string; label: string }[],
    installedBy: [] as { value: string; label: string }[],
    maintenanceType: [] as { value: string; label: string }[],
    maintenanceFreq: [] as { value: string; label: string }[],
    criticality: [] as { value: string; label: string }[],
     supplier: [] as { value: string; label: string }[],
    assignedTo: [] as { value: string; label: string }[],
  });

  useEffect(() => {
    if (mode === "test") {
      setOptions({
        category: [
          { value: "Electrical", label: "Electrical" },
          { value: "Mechanical", label: "Mechanical" },
          { value: "HVAC", label: "HVAC" },
          { value: "Plumbing", label: "Plumbing" },
          { value: "Instrumentation", label: "Instrumentation" },
        ],
        facility: [
          { value: "Main Plant", label: "Main Plant" },
          { value: "Admin Block", label: "Admin Block" },
          { value: "Utility", label: "Utility" },
          { value: "Warehouse", label: "Warehouse" },
        ],
        section: [
          { value: "Production", label: "Production" },
          { value: "Maintenance", label: "Maintenance" },
          { value: "Quality", label: "Quality" },
          { value: "Stores", label: "Stores" },
        ],
        location: [
          { value: "Line 1", label: "Line 1" },
          { value: "Line 2", label: "Line 2" },
          { value: "Workshop", label: "Workshop" },
          { value: "Office", label: "Office" },
        ],
        manufacturer: [
          { value: "Siemens", label: "Siemens" },
          { value: "ABB", label: "ABB" },
          { value: "Schneider", label: "Schneider" },
          { value: "Honeywell", label: "Honeywell" },
        ],
        installedBy: [
          { value: "In-house", label: "In-house" },
          { value: "Vendor", label: "Vendor" },
          { value: "Contractor", label: "Contractor" },
        ],
        maintenanceType: [
          { value: "Preventive", label: "Preventive" },
          { value: "Corrective", label: "Corrective" },
          { value: "Predictive", label: "Predictive" },
        ],
        supplier: [
          { value: "Vendor A", label: "Vendor A" },
          { value: "Vendor B", label: "Vendor B" },
          { value: "Vendor C", label: "Vendor C" },
        ],
        maintenanceFreq: [
          { value: "Daily", label: "Daily" },
          { value: "Weekly", label: "Weekly" },
          { value: "Monthly", label: "Monthly" },
          { value: "Quarterly", label: "Quarterly" },
          { value: "Yearly", label: "Yearly" },
        ],
        criticality: [
          { value: "Low", label: "Low" },
          { value: "Medium", label: "Medium" },
          { value: "High", label: "High" },
        ],
        assignedTo: [
          { value: "John Doe", label: "John Doe" },
          { value: "Jane Doe", label: "Jane Doe" },
          { value: "Will Smith", label: "Will Smith" },
        ],
      });
    } else {
      // API mode (placeholder)
      const fetchOptions = async () => {
        try {
          const res = await fetch("/api/assets/options");
          const data = await res.json();
          setOptions(data);
        } catch (err) {
          console.error("Failed to fetch asset options:", err);
        }
      };
      fetchOptions();
    }
  }, [mode]);

  return options;
};
/* ---------------------------------------------------- */


type Props = {
  open: boolean;
  mode: "create" | "edit" | "view";
  initial?: AssetForm;
  onClose: () => void;
  onSave?: (payload: AssetForm) => Promise<void> | void;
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

  const tabs = [
    { id: "loc", label: "Asset Location" },
    { id: "spec", label: "Specifications & Link Part(s)" },
    { id: "main", label: "Tracking & Maintenance" },
  ];

const assetOptions = useAssetOptions("test");
const [confirmClose, setConfirmClose] = useState(false);
const [pendingClose, setPendingClose] = useState(false);



  const { form, setField, resetForm, setForm } = useFormFields<AssetForm>(
    assetDefaultForm
  );
const { createAsset, updateAsset } = useAssets();
  const [errors, setErrors] = useState<Partial<Record<keyof AssetForm, string>>>(
    {}
  );
  const [activeTab, setActiveTab] = useState(tabs[0].id);

 useEffect(() => {
  if (open) {
    if (initial) {
      setForm({
        ...assetDefaultForm,
        ...initial,
        documents: initial.documents || [],
        specs: initial.specs || [],
      });
    } else {
      setForm(assetDefaultForm);
    }
    setErrors({});
  }
}, [open, initial, setForm]);


const handleGalleryChange = useCallback(
  (images: Upload[]) => {
    setField("images", images);
  },
  [setField]
);

const handleFileUploadChange  = useCallback(
  (documents: Upload[]) => {
    setField("documents", documents);
  },
  [setField]
);

const handleSave = async () => {
  const { isValid, errors: validationErrors } = validateAssetForm(form);
  setErrors(validationErrors);
  if (!isValid) return;
  if (isView && form.id) {
  window.open(`/inventory/asset/${form.id}`, "_blank");
  return;
}

    try {
      if (form.id === 0) {
        // CREATE
       const res = await createAsset(form);
       if(res){
        resetForm();
        onClose();
      }

      } else {
        // UPDATE
        await updateAsset({ id: form.id, payload: form });
        onClose();
      }

      // Optional: Reset or close modal after save
      await onSave?.(form);
    } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("Asset save failed:", error.message);
    } else {
      console.error("Asset save failed:", error);
    }
    }
};

if (!open) return null;

  /* ------------------------------------------
     Modal OnClose with unsaved-changes warning
  ------------------------------------------ */
  const handleModalClose = () => {
    const base = initial || assetDefaultForm;
    const hasChanges = !isEqual(form, base);

    if (hasChanges) {
      setConfirmClose(true);
      setPendingClose(true);
      return;
    }

    resetForm();
    onClose();
  };

  return (
    <div>
    <Modal
        isOpen={open}
        onClose={handleModalClose}
        title={
          isCreate
            ? "Add New Asset"
            : isEdit
            ? `Edit Asset | ${initial?.number || initial?.id}`
            : `Asset Details | ${initial?.number || initial?.id}`
        }
        size="xl"
        showFooter={true}
        showSave={false}
        saveLabel={isCreate ? "Add Asset" : isView ? "Print" : "Save Changes"}
        saveIcon={isCreate ? <PlusIcon /> : isCreate ? <PrinterIcon /> : <SaveIcon />}
        onSave={handleSave}
      >

      <div className="flex flex-col">
        {/* ---------- Main Info Section ---------- */}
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
                  placeholder="Asset Number"
                  className="h-[32px]"
                />
              </div>

              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-fit">Category:</label>
                  <Select
                  value={form.category}
                  onChange={(e) => setField("category", e.target.value)}
                  options={assetOptions.category}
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
                    setField("status", e.target.value as AssetStatus)
                  }
                  options={[
                    { value: "Active", label: "Active" },
                    { value: "Inactive", label: "Inactive" },
                    { value: "Under Maintenance", label: "Under Maintenance" },
                    { value: "Decommissioned", label: "Decommissioned" },
                  ]}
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
                  placeholder="Asset Name"
                  error={errors.name}
                  className="h-[32px]"
                />
              </div>

              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-fit">Supplier/Vendor:</label>
                    <Select
                      value={form.supplier}
                       onChange={(e) => setField("supplier", e.target.value)}
                      options={assetOptions.supplier}
                      className="h-[32px] w-full"
                      conclassName="w-full"
                      disabled={isView}
                    />
              </div>
            </div>

            {/* Row 3 */}
            <div className="flex items-center w-full gap-4">
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-fit">Manufacturer:</label>
                <Input
                  value={form.manufacturer}
                  onChange={(e) => setField("manufacturer", e.target.value)}
                  placeholder="Manufacturer"
                  disabled={isView}
                  className="h-[32px]"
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
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-fit">Serial:</label>
                <Input
                  value={form.serial}
                  onChange={(e) => setField("serial", e.target.value)}
                  placeholder="Serial No"
                  disabled={isView}
                  className="h-[32px]"
                />
              </div>

              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-fit">Criticality:</label>
               <Select
                  value={form.criticality}
                  onChange={(e) => setField("criticality", e.target.value)}
                  options={assetOptions.criticality}
                  className="h-[32px] w-full"
                  conclassName="w-full"
                  disabled={isView}
                />
              </div>
            </div>

            {/* Row 5 */}
            <div className="flex items-center w-full gap-4">
              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-[120px]">Installed By:</label>
               <Select
                  value={form.installedBy}
                  onChange={(e) => setField("installedBy", e.target.value)}
                  options={assetOptions.installedBy}
                  disabled={isView}
                  className="h-[32px] w-full"
                  conclassName="w-full"
                />
              </div>

              <div className="flex items-center flex-1 gap-2">
                <label className="text-sm font-bold w-fit">Operator:</label>
                <Select
                  value={form.assignedTo}
                  onChange={(e) => setField("assignedTo", e.target.value)}
                  options={assetOptions.assignedTo}
                  disabled={isView}
                  className="h-[32px] w-full"
                  conclassName="w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Tabs ---------- */}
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

          <div className="mt-0 bg-white p-4 rounded-b-md overflow-y-auto min-h-[320px]">
            {/* LOCATION TAB */}
           <div className={`${activeTab === "loc" ? "block" : "hidden"}`}>
              <div className="flex items-center w-full h-full gap-4">
                <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-fit">Location:</label>
                 <Select
                    value={form.location}
                    onChange={(e) => setField("location", e.target.value)}
                    options={assetOptions.location}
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
                    options={assetOptions.facility}
                    disabled={isView}
                    className="h-[32px] w-full"
                    conclassName="w-full"
                  />
                </div>

                <div className="flex items-center flex-1 gap-2">
                  <label className="text-sm font-bold w-fit">Section:</label>
                  <Select
                    value={form.section}
                    onChange={(e) => setField("section", e.target.value)}
                    options={assetOptions.section}
                    disabled={isView}
                    className="h-[32px] w-full"
                    conclassName="w-full"
                  />
                </div>
              </div>
            </div>

            {/* SPEC TAB */}
            <div className={`${activeTab === "spec" ? "block" : "hidden"}`}>
              <div className="flex flex-col gap-3">
                <div className="flex justify-between w-full gap-4">
                  <SpecificationList
                    specs={form.specs ?? []}
                    setSpecs={(specs) => setField("specs", specs)}
                    disabled={isView}
                  />
                  <div className="w-full">
                  <LinkedPartsSelect
                    Parts={form.parts}
                    setParts={(parts) => setField("parts", parts)}
                    disabled={isView}
                  />
                  </div>
                </div>
              </div>
            </div>

            {/* MAINTENANCE TAB */}
            <div className={`${activeTab === "main" ? "block" : "hidden"}`}>
            
              <div className="flex flex-col gap-2">
                <div className="flex items-center w-full h-full gap-4">
                  <div className="flex items-center w-full gap-2">
                    <label className="text-sm font-bold w-[150px]">Installed Date:</label>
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
                  <div className="flex items-center w-full gap-2">
                    <label className="text-sm font-bold w-[160px]">Purchase Date:</label>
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
                  
                </div>

                <div className="flex items-center w-full gap-4">

                   <div className="flex items-center w-full gap-2">
                    <label className="text-sm font-bold w-[230px]">Maintenance Type:</label>
                    <Select
                      value={form.maintenanceType}
                      onChange={(e) =>
                        setField("maintenanceType", e.target.value)
                      }
                      options={assetOptions.maintenanceType}
                      disabled={isView}
                      className="h-[32px] w-full"
                      conclassName="w-full"
                    />
                  </div>
                  <div className="flex items-center w-full gap-2">
                    <label className="text-sm font-bold w-[230px]">Maintenance Freq.:</label>
                    <Input
                      value={form.maintenanceFreq}
                      onChange={(e) =>
                        setField("maintenanceFreq", e.target.value)
                      }
                      placeholder="e.g. Monthly, Quarterly"
                      disabled={isView}
                      className={`px-3 py-2 border rounded ${
                        errors.maintenanceFreq ? "border-red-500" : ""
                      }`}
                    />
                  </div>
                
                 
                </div>

                <div className="flex items-center w-full gap-4">

                   <div className="flex items-center w-full gap-2">
                    <label className="text-sm font-bold w-[120px]">Last Service:</label>
                    <Input
                      type="date"
                      value={form.lastServiceDate || ""}
                      onChange={(e) =>
                        setField("lastServiceDate", e.target.value)
                      }
                      disabled={isView}
                      className="px-3 py-2 border rounded"
                    />
                  </div>
                  
                  <div className="flex items-center w-full gap-2">
                    <label className="text-sm font-bold w-[130px]">Next Service:</label>
                    <Input
                      type="date"
                      value={form.nextServiceDate || ""}
                      onChange={(e) =>
                        setField("nextServiceDate", e.target.value)
                      }
                      disabled={isView}
                      className="px-3 py-2 border rounded"
                    />
                  </div>              
                  
                </div>
                  <div className="flex flex-col mt-2">
                  <FileUpload
                  label="Datasheets/Manuals:"
                    initialDocs={form.documents || []}
                    onUploaded={handleFileUploadChange}
                    disabled={isView}
                  />
                </div>
               
              </div>
            
          
              
            </div>
          </div>
        </div>
      </div>
    </Modal>

{/* ✅ Unsaved Changes Confirmation */}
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
