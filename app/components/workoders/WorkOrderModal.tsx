// components/workorders/WorkOrderModal.tsx
"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Modal, Input, Select } from "../ui";
import { PlusIcon, SaveIcon, PrinterIcon } from "lucide-react";
import { useToast } from "../ui/form/lib/ToastProvider";
import { useFormFields } from "app/lib/hooks/useFormFields";
import isEqual from "lodash/isEqual";
import { GalleryUpload } from "app/components/common/GalleryImage";

import { WorkOrderDto, workOrderDefaultForm, WorkOrderForm, WorkOrderStatus } from "./libs/types";
import ConfirmationDialog from "../ui/form/lib/ConfirmationDialog";
import { Upload } from "../inventory/libs/types";
import TabAssetLocation from "./tabs/TabAssetLocation";
import TabDescriptionPermit from "./tabs/TabDescriptionPermit";
import TabPlanningScheduling from "./tabs/TabPlanningScheduling";
import TabResourcePersonnel from "./tabs/TabResourcePersonnel";
import TabPartsMaterials from "./tabs/TabPartsMaterials";
import TabCompletion from "./tabs/TabCompletion";



/* ---------------- Hybrid Options Hook ---------------- */
const useWOOptions = (mode: "test" | "api" = "test") => {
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

/* ------------------------------------------
   Component
------------------------------------------ */
interface Props {
  open: boolean;
  mode: "create" | "edit" | "view";
  initial?: WorkOrderDto;
  onClose: () => void;
  onSave: (payload: WorkOrderDto) => Promise<void>;
}

const tabs = [
  { id: "asset", label: "Asset & Location" },
  { id: "desc", label: "Description & Permit" },
  { id: "plan", label: "Planning & Scheduling" },
  { id: "res", label: "Resource & Personnel" },
  { id: "parts", label: "Parts & Materials" },
  { id: "comp", label: "Completion" },
];

export const WorkOrderModal: React.FC<Props> = ({
  open,
  mode,
  initial,
  onClose,
  onSave,
}) => {
  const { push } = useToast();

  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [confirmClose, setConfirmClose] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  const STATUS_OPTIONS: WorkOrderStatus[] = [
  "Open",
  "In Progress",
  "Completed",
  "Closed",
];


  /* ------------------------------------------
     Form State
  ------------------------------------------ */
  const { form, setField, setForm, resetForm } =
    useFormFields<WorkOrderForm>(workOrderDefaultForm);

  useEffect(() => {
    if (open) {
      if (initial) {
        setForm({ ...workOrderDefaultForm, ...initial });
      } else {
        setForm(workOrderDefaultForm);
      }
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


  // const handleSave = async () => {
  //   const { isValid, errors: validationErrors } = validateAssetForm(form);
  //   setErrors(validationErrors);
  //   if (!isValid) return;
  //   if (isView && form.id) {
  //   window.open(`/inventory/asset/${form.id}`, "_blank");
  //   return;
  // }
  
  //     try {
  //       if (form.id === 0) {
  //         // CREATE
  //        const res = await createAsset(form);
  //        if(res){
  //         resetForm();
  //         onClose();
  //       }
  
  //       } else {
  //         // UPDATE
  //         await updateAsset({ id: form.id, payload: form });
  //         onClose();
  //       }
  
  //       // Optional: Reset or close modal after save
  //       await onSave?.(form);
  //     } catch (error: unknown) {
  //     if (error instanceof Error) {
  //       console.error("Asset save failed:", error.message);
  //     } else {
  //       console.error("Asset save failed:", error);
  //     }
  //     }
  // };

  if (!open) return null;

  /* ------------------------------------------
     Modal OnClose with unsaved-changes warning
  ------------------------------------------ */
  const handleModalClose = () => {
    const base = initial || workOrderDefaultForm;
    const hasChanges = !isEqual(form, base);

    if (hasChanges) {
      setConfirmClose(true);
      setPendingClose(true);
      return;
    }

    resetForm();
    onClose();
  };

  /* ------------------------------------------
     Render
  ------------------------------------------ */
  return (
    <div>
    <Modal
      isOpen={open}
      onClose={handleModalClose}
      title={
        isCreate
          ? "Create Work Order"
          : isEdit
          ? `Edit Work Order | ${initial?.id}`
          : `Work Order Details | ${initial?.id}`
      }
      size="xl"
      showFooter={true}
      showSave={false}
      saveLabel={
        isCreate ? "Create" : isView ? "Print" : "Save Changes"
      }
      saveIcon={
        isCreate ? <PlusIcon /> : isView ? <PrinterIcon /> : <SaveIcon />
      }
      // onSave={handleSave}
    >
      <div className="flex flex-col gap-4 p-4">

        {/* ----------------------------------
           Top Section: Image + Main Fields
        ---------------------------------- */}
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-1">
            <div className="flex items-center justify-center bg-gray-100 rounded h-36 w-36">
              <div className="text-center">Image</div>
            </div>
          </div>

          <div className="flex flex-col col-span-2 gap-3">
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Work Order Title"
                className="flex-1 input"
                value={form.title}
                onChange={(e) => setField("title", e.target.value)}
                disabled={isView}
              />

              <Select
                className="w-full"
                value={form.status}
                options={STATUS_OPTIONS}
                onChange={(e) =>
                  setField("status", e.target.value as WorkOrderStatus)
                }
                disabled={isView}
              />


            </div>

            <div className="grid grid-cols-3 gap-3">
              <select
                className="input"
                value={form.type}
                onChange={(e) => setField("type", e.target.value)}
                disabled={isView}
              >
                <option value="">Select Type</option>
                <option>Corrective</option>
                <option>Preventive</option>
              </select>

              <select
                className="input"
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                disabled={isView}
              >
                <option value="">Select Category</option>
              </select>

              <select
                className="input"
                value={form.priority}
                onChange={(e) => setField("priority", e.target.value)}
                disabled={isView}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>
        </div>

        {/* ----------------------------------
           Tabs Header
        ---------------------------------- */}
        <div className="flex gap-2 pb-2 border-b">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1 rounded ${
                activeTab === t.id ? "bg-white shadow" : "text-gray-500"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ----------------------------------
           Tabs Body
        ---------------------------------- */}
        <div className="mt-2 bg-white p-4 min-h-[220px] border rounded">
          {activeTab === "asset" && (
            <TabAssetLocation
              data={form}
              setData={setForm}
              readOnly={isView}
            />
          )}
          {activeTab === "desc" && (
            <TabDescriptionPermit
              data={form}
              setData={setForm}
              readOnly={isView}
            />
          )}
          {activeTab === "plan" && (
            <TabPlanningScheduling
              data={form}
              setData={setForm}
              readOnly={isView}
            />
          )}
          {activeTab === "res" && (
            <TabResourcePersonnel
              data={form}
              setData={setForm}
              readOnly={isView}
            />
          )}
          {activeTab === "parts" && (
            <TabPartsMaterials
              data={form}
              setData={setForm}
              readOnly={isView}
            />
          )}
          {activeTab === "comp" && (
            <TabCompletion
              data={form}
              setData={setForm}
              readOnly={isView}
            />
          )}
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

export default WorkOrderModal;
