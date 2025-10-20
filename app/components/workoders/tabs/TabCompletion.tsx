// components/workorders/tabs/TabCompletion.tsx
import React from "react";
import { WorkOrderDto, CertificateSignatory } from "../libs/types";

interface Props {
  data: WorkOrderDto;
  setData: React.Dispatch<React.SetStateAction<WorkOrderDto>>;
  readOnly?: boolean;
}

const TabCompletion: React.FC<Props> = ({ data, setData, readOnly }) => {
  const addSignatory = () => {
    const next = [...(data.certificateSignatory || []), { id: `U-${Date.now()}`, name: "New Signatory", role: "" }];
    
    setData({ ...data, certificateSignatory: next });
  };

  const removeSignatory = (id: string) => {
   
    setData({ ...data, certificateSignatory: (data.certificateSignatory || []).filter((s: CertificateSignatory) => s.id !== id) });
  };

  return (
    <div>
      <div className="mb-3">
        <div className="text-sm font-semibold">Select Requirement on Completion</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <label className="flex items-center gap-2"><input type="checkbox" checked={data.completionNoteReq} disabled={readOnly} onChange={(e) => setData({ ...data, completionNoteReq: e.target.checked })} /> Completion Notes</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={data.actualLabourHourReq} disabled={readOnly} onChange={(e) => setData({ ...data, actualLabourHourReq: e.target.checked })} /> Actual Labour Hours</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={data.supervisorApprovalReq} disabled={readOnly} onChange={(e) => setData({ ...data, supervisorApprovalReq: e.target.checked })} /> Supervisor Approval</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={data.certificateReq} disabled={readOnly} onChange={(e) => setData({ ...data, certificateReq: e.target.checked })} /> Certificate of Completion</label>
        </div>
      </div>

      <div className="mt-2">
        <div className="flex items-center justify-between">
          <div>
            <label className="block mb-1">Certificate Signatories</label>
            <select className="input" disabled={readOnly}>
              <option value="">Select Signatory</option>
              <option value="USER-1">John Doe</option>
              <option value="USER-2">Jane Doe</option>
            </select>
          </div>
          {!readOnly && <button onClick={addSignatory} className="btn">+ Add Signatory</button>}
        </div>

        <div className="mt-3">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2">User ID</th>
                <th className="p-2">Signatory Name</th>
                <th className="p-2">Role</th>
                <th className="p-2">Priority</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(data.certificateSignatory || []).map((s: CertificateSignatory) => (
                <tr key={s.id}>
                  <td className="p-2">{s.id}</td>
                  <td className="p-2">{s.name}</td>
                  <td className="p-2">{s.role}</td>
                  <td className="p-2">{s.priority ?? ""}</td>
                  <td className="p-2">
                    {!readOnly && <button onClick={() => removeSignatory(s.id)} className="text-red-500">Delete</button>}
                  </td>
                </tr>
              ))}
              {!(data.certificateSignatory || []).length && <tr><td colSpan={5} className="p-4 text-gray-500">No signatories</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TabCompletion;
