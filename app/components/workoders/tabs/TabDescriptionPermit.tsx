// components/workorders/tabs/TabDescriptionPermit.tsx
import React from "react";
import { WorkOrderDto } from "../libs/types";

interface Props {
  data: WorkOrderDto;
  setData: React.Dispatch<React.SetStateAction<WorkOrderDto>>;
  readOnly?: boolean;
}

const TabDescriptionPermit: React.FC<Props> = ({ data, setData, readOnly }) => {
  return (
    <div>
      <label className="block mb-1">Work Description</label>
      <textarea
        className="input h-36 w-full"
        value={data.description}
        disabled={readOnly}
        onChange={(e) => setData({ ...data, description: e.target.value })}
      />

      <div className="grid grid-cols-3 gap-3 mt-3">
        <div>
          <label className="block mb-1">Checklist / Procedure</label>
          <input className="input w-full" value={data.checklist ?? ""} disabled={readOnly} onChange={(e) => setData({ ...data, checklist: e.target.value })} />
        </div>
        <div>
          <label className="block mb-1">Permit(s) Required</label>
          <select multiple className="input w-full" disabled={readOnly} value={data.permits} onChange={(e) => setData({ ...data, permits: Array.from(e.target.selectedOptions).map(o => o.value) })}>
            <option value="HotWork">Hot Work</option>
            <option value="LOTO">LOTO</option>
            <option value="ConfinedSpace">Confined Space</option>
          </select>
        </div>
        <div>
          <label className="block mb-1">Personnel Approval Required</label>
          <select multiple className="input w-full" disabled={readOnly} value={data.approvalPersonnel} onChange={(e) => setData({ ...data, approvalPersonnel: Array.from(e.target.selectedOptions).map(o => o.value) })}>
            <option value="mgr1">Maintenance Manager</option>
            <option value="sup1">Supervisor</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default TabDescriptionPermit;
