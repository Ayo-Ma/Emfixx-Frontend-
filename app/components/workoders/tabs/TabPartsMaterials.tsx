// components/workorders/tabs/TabPartsMaterials.tsx
import React from "react";
import { PartRef, WorkOrderDto } from "../libs/types";
interface Props {
  data: WorkOrderDto;
  setData: React.Dispatch<React.SetStateAction<WorkOrderDto>>;
  readOnly?: boolean;
}

const TabPartsMaterials: React.FC<Props> = ({ data, setData, readOnly }) => {
  const addPart = () => {
    const next = [...(data.parts || []), { id: `PART-${Date.now()}`, name: "New Part", qty: 1 }];
    setData({ ...data, parts: next });
  };

  const removePart = (id: string) => {
    setData({ ...data, parts: (data.parts || []).filter((p: PartRef) => p.id !== id) });
  };

  return (
    <div>
      <div className="flex gap-3 items-center mb-3">
        <label className="block">Required Spare Parts</label>
        {!readOnly && <button onClick={addPart} className="btn">+ Add Part</button>}
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2">Part ID</th>
              <th className="p-2">Part Name</th>
              <th className="p-2">Qty</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(data.parts || []).map((p: PartRef) => (
              <tr key={p.id} className="border-b">
                <td className="p-2">{p.id}</td>
                <td className="p-2">{p.name}</td>
                <td className="p-2">{p.qty}</td>
                <td className="p-2">
                  {!readOnly && <button onClick={() => removePart(p.id)} className="text-red-500">Delete</button>}
                </td>
              </tr>
            ))}
            {!(data.parts || []).length && (
              <tr><td colSpan={4} className="p-4 text-gray-500">No parts added</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4">
        <label className="block mb-1">Consumables / Tools Needed</label>
        <textarea className="input w-full h-24" value={data.consumableTools ?? ""} disabled={readOnly} onChange={(e) => setData({ ...data, consumableTools: e.target.value })} />
      </div>
    </div>
  );
};

export default TabPartsMaterials;
