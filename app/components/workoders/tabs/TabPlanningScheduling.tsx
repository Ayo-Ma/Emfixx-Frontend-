// components/workorders/tabs/TabPlanningScheduling.tsx
import React from "react";
import { WorkOrderDto } from "../libs/types";

interface Props {
  data: WorkOrderDto;
  setData: React.Dispatch<React.SetStateAction<WorkOrderDto>>;
  readOnly?: boolean;
}

const TabPlanningScheduling: React.FC<Props> = ({ data, setData, readOnly }) => {
  return (
    <div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block mb-1">Start Date</label>
          <input type="date" className="input w-full" disabled={readOnly} value={data.startDate?.slice(0,10) ?? ""} onChange={(e) => setData({ ...data, startDate: e.target.value })} />
        </div>
        <div>
          <label className="block mb-1">Target Completion</label>
          <input type="date" className="input w-full" disabled={readOnly} value={data.endDate?.slice(0,10) ?? ""} onChange={(e) => setData({ ...data, endDate: e.target.value })} />
        </div>
        <div>
          <label className="block mb-1">Duration (hrs/day)</label>
          <input className="input w-full" disabled={readOnly} value={data.duration ?? ""} onChange={(e) => setData({ ...data, duration: e.target.value })} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div>
          <label className="block mb-1">Planned Downtime</label>
          <select className="input w-full" disabled={readOnly} value={data.plannedDowntime ? "Yes" : "No"} onChange={(e) => setData({ ...data, plannedDowntime: e.target.value === "Yes" })}>
            <option value="No">No</option>
            <option value="Yes">Yes</option>
          </select>
        </div>
        <div>
          <label className="block mb-1">Downtime Duration</label>
          <input className="input w-full" disabled={readOnly} value={data.downtimeDuration ?? ""} onChange={(e) => setData({ ...data, downtimeDuration: e.target.value })} />
        </div>
        <div>
          <label className="block mb-1">Scheduling Method</label>
          <select className="input w-full" disabled={readOnly} value={data.scheduleMethod ?? ""} onChange={(e) => setData({ ...data, scheduleMethod: e.target.value })}>
            <option value="">Select Method</option>
            <option value="Manual">Manual</option>
            <option value="Recurring">Recurring</option>
          </select>
        </div>
      </div>

      <div className="mt-4 border-t pt-3">
        <div className="text-sm font-semibold mb-2">Create New Preventive Maintenance Schedule</div>
        <div className="grid grid-cols-4 gap-3">
          <input type="date" className="input" disabled={readOnly} value={data.newPmStartDate?.slice(0,10) ?? ""} onChange={(e) => setData({ ...data, newPmStartDate: e.target.value })} />
          <input type="number" className="input" disabled={readOnly} value={data.newPmInterval ?? ""} onChange={(e) => setData({ ...data, newPmInterval: Number(e.target.value) })} />
          <select className="input" disabled={readOnly} value={data.newPmIntervalUnit ?? ""} onChange={(e) => setData({ ...data, newPmIntervalUnit: e.target.value })}>
            <option value="Day">Day</option>
            <option value="Week">Week</option>
            <option value="Month">Month</option>
            <option value="Year">Year</option>
          </select>
          <input type="date" className="input" disabled={readOnly} value={data.newPmEndDate?.slice(0,10) ?? ""} onChange={(e) => setData({ ...data, newPmEndDate: e.target.value })} />
        </div>
      </div>
    </div>
  );
};

export default TabPlanningScheduling;
