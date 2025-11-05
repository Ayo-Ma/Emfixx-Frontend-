// components/workorders/WorkOrderModal.tsx
"use client";

import React, { useEffect, useState } from "react";
import { Modal } from "../ui/views/Modal"; // assume you have a modal component like this; swap if you use something else
import { useToast } from "../ui/form/lib/ToastProvider";
import TabAssetLocation from "./tabs/TabAssetLocation";
import TabDescriptionPermit from "./tabs/TabDescriptionPermit";
import TabPlanningScheduling from "./tabs/TabPlanningScheduling";
import TabResourcePersonnel from "./tabs/TabResourcePersonnel";
import TabPartsMaterials from "./tabs/TabPartsMaterials";
import TabCompletion from "./tabs/TabCompletion";
import { WorkOrderDto } from "./libs/types";
import { PlusIcon, SaveIcon } from "lucide-react";

interface Props {
  open: boolean;
  mode: "create" | "edit" | "view";
  initial?: WorkOrderDto | undefined;
  onClose: () => void;
  onSave: (payload: WorkOrderDto) => Promise<void>;
}

const emptyWO = (): WorkOrderDto => ({
  id: `WO-${Date.now()}`,
  title: "",
  type: "",
  category: "",
  status: "Pending",
  priority: "Medium",
  requestedBy: "",
  requestedDate: new Date().toISOString(),
  location: "",
  facility: "",
  section: "",
  assets: [],
  description: "",
  checklist: "",
  permits: [],
  approvalPersonnel: [],
  startDate: undefined,
  endDate: undefined,
  duration: "",
  completionDate: undefined,
  plannedDowntime: false,
  downtimeDuration: "",
  scheduleMethod: "",
  linkedPM: "",
  newPmStartDate: undefined,
  newPmInterval: undefined,
  newPmIntervalUnit: "",
  newPmEndDate: undefined,
  assignedPersonnel: [],
  shiftAssigned: "",
  supervisor: "",
  externalContractor: "",
  consumableTools: "",
  parts: [],
  completionNoteReq: false,
  actualLabourHourReq: false,
  supervisorApprovalReq: false,
  certificateReq: false,
  certificateSignatory: [],
});

const tabs = [
  { id: "asset", label: "Asset & Location" },
  { id: "desc", label: "Description & Permit" },
  { id: "plan", label: "Planning & Scheduling" },
  { id: "res", label: "Resource & Personnel" },
  { id: "parts", label: "Parts & Materials" },
  { id: "comp", label: "Completion" },
];

const WorkOrderModal: React.FC<Props> = ({ open, mode, initial, onClose, onSave }) => {
  const { push } = useToast();
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [data, setData] = useState<WorkOrderDto>(emptyWO());

  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  useEffect(() => {
    if (open) {
      setData(initial ? { ...initial } : emptyWO());
      setActiveTab(tabs[0].id);
    }
  }, [open, initial]);

  const readOnly = mode === "view";

  const handleSave = async () => {
    try {
      await onSave(data);
    } catch (err) {
      const e = err as Error;
      push({ type: "error", message: `Save failed: ${e.message}` });
    }
  };

  return (


   <Modal
        isOpen={open}
        onClose={onClose}
        title={isCreate ? "Create Work Order" : isEdit ? "Edit Work Order" : "View Work Order"}
        size="xl"
                showSave={isView}
                saveLabel={isCreate ? "Create" : "Save Changes"}
                showFooter={true}
                saveIcon={isCreate ? <PlusIcon/> : <SaveIcon/>}
                onSave={handleSave} // ✅ Fix: wrap in arrow function
            >

      <div className="p-4">
        <div className="grid items-start grid-cols-3 gap-4">
          <div className="col-span-1">
            {/* Left image box */}
            <div className="flex items-center justify-center bg-gray-100 rounded h-36 w-36">
              <div className="text-center">Image</div>
            </div>
          </div>
          <div className="col-span-2">
            {/* top fields row - title, status, etc */}
            <div className="flex gap-3 mb-3">
              <input
                type="text"
                className="flex-1 input"
                placeholder="Work Order Title"
                value={data.title}
                onChange={(e) => setData({ ...data, title: e.target.value })}
                disabled={readOnly}
              />
              <select className="w-48 input" value={data.status} onChange={(e) => setData({ ...data, status: e.target.value })} disabled={readOnly}>
                <option>Pending</option>
                <option>Scheduled</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <select value={data.type} onChange={(e) => setData({ ...data, type: e.target.value })} disabled={readOnly} className="input">
                <option value="">Select Type</option>
                <option>Corrective</option>
                <option>Preventive</option>
              </select>
              <select value={data.category} onChange={(e) => setData({ ...data, category: e.target.value })} disabled={readOnly} className="input">
                <option value="">Select Category</option>
              </select>
              <select value={data.priority} onChange={(e) => setData({ ...data, priority: e.target.value })} disabled={readOnly} className="input">
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4">
          {/* Tabs */}
          <div className="flex gap-2 pb-2 border-b">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setActiveTab(t.id)} className={`px-3 py-1 rounded ${activeTab === t.id ? "bg-white shadow" : "text-gray-500"}`}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-4 bg-white p-4 min-h-[220px] border rounded">
            {activeTab === "asset" && <TabAssetLocation data={data} setData={setData} readOnly={readOnly} />}
            {activeTab === "desc" && <TabDescriptionPermit data={data} setData={setData} readOnly={readOnly} />}
            {activeTab === "plan" && <TabPlanningScheduling data={data} setData={setData} readOnly={readOnly} />}
            {activeTab === "res" && <TabResourcePersonnel data={data} setData={setData} readOnly={readOnly} />}
            {activeTab === "parts" && <TabPartsMaterials data={data} setData={setData} readOnly={readOnly} />}
            {activeTab === "comp" && <TabCompletion data={data} setData={setData} readOnly={readOnly} />}
          </div>
        </div>

        {/* <div className="flex justify-end gap-3 mt-4">
          <button onClick={onClose} className="btn btn-ghost">Cancel</button>
          {!readOnly && <button onClick={handleSave} className="btn btn-primary">Save</button>}
        </div> */}
      </div>
    </Modal>
  );
};

export default WorkOrderModal;
