// components/workorders/tabs/TabResourcePersonnel.tsx
import React from "react";
import { WorkOrderDto } from "../libs/types";


interface Props {
  data: WorkOrderDto;
  setData: React.Dispatch<React.SetStateAction<WorkOrderDto>>;
  readOnly?: boolean;
}

const TabResourcePersonnel: React.FC<Props> = ({ data, setData, readOnly }) => {
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block mb-1">Assign Personnel / Teams</label>
          <select multiple className="input w-full" disabled={readOnly} value={data.assignedPersonnel} onChange={(e) => setData({ ...data, assignedPersonnel: Array.from(e.target.selectedOptions).map(o => o.value) })}>
            <option value="tech1">Technician 1</option>
            <option value="teamA">Team A</option>
          </select>
        </div>

        <div>
          <label className="block mb-1">Shift Assignment</label>
          <select className="input w-full" disabled={readOnly} value={data.shiftAssigned ?? ""} onChange={(e) => setData({ ...data, shiftAssigned: e.target.value })}>
            <option value="">Select Shift</option>
            <option value="Day">Day</option>
            <option value="Night">Night</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-3">
        <div>
          <label className="block mb-1">Assign Supervisor / PIC</label>
          <input className="input w-full" disabled={readOnly} value={data.supervisor ?? ""} onChange={(e) => setData({ ...data, supervisor: e.target.value })} />
        </div>
        <div>
          <label className="block mb-1">External Contractor (if outsourced)</label>
          <input className="input w-full" disabled={readOnly} value={data.externalContractor ?? ""} onChange={(e) => setData({ ...data, externalContractor: e.target.value })} />
        </div>
      </div>
    </div>
  );
};

export default TabResourcePersonnel;
