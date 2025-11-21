// components/workorders/WorkOrderModal.tsx
"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Modal } from "../ui/views/Modal";
import { PlusIcon, SaveIcon, PrinterIcon } from "lucide-react";
import { useToast } from "../ui/form/lib/ToastProvider";
import { useFormFields } from "app/lib/hooks/useFormFields";
import isEqual from "lodash/isEqual";

import TabAssetLocation from "./tabs/TabAssetLocation";
import TabDescriptionPermit from "./tabs/TabDescriptionPermit";
import TabPlanningScheduling from "./tabs/TabPlanningScheduling";
import TabResourcePersonnel from "./tabs/TabResourcePersonnel";
import TabPartsMaterials from "./tabs/TabPartsMaterials";
import TabCompletion from "./tabs/TabCompletion";

import { WorkOrderDto, workOrderDefaultForm } from "./libs/types";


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

  /* ------------------------------------------
     Form State
  ------------------------------------------ */
  const { form, setField, setForm, resetForm } =
    useFormFields<WorkOrderDto>(workOrderDefault());

  useEffect(() => {
    if (open) {
      if (initial) {
        setForm({ ...workOrderDefault(), ...initial });
      } else {
        setForm(workOrderDefault());
      }
    }
  }, [open, initial, setForm]);

  const handleSave = async () => {
    try {
      await onSave(form);
      push({ type: "success", message: "Work Order saved successfully" });
      resetForm();
      onClose();
    } catch (error) {
      const e = error as Error;
      push({ type: "error", message: `Save failed: ${e.message}` });
    }
  };

  if (!open) return null;

  /* ------------------------------------------
     Modal OnClose with unsaved-changes warning
  ------------------------------------------ */
  const handleModalClose = () => {
    const base = initial || workOrderDefault();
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
      onSave={handleSave}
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

              <select
                className="w-48 input"
                value={form.status}
                onChange={(e) => setField("status", e.target.value)}
                disabled={isView}
              >
                <option>Pending</option>
                <option>Scheduled</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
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
  );
};

export default WorkOrderModal;
