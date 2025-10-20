// components/inventory/SpecificationList.tsx
import React from "react";
import { Spec } from "../libs/types";

export const SpecificationList: React.FC<{ specs: Spec[]; setSpecs: (s: Spec[]) => void }> = ({ specs, setSpecs }) => {
  const add = () => setSpecs([...specs, { id: String(Date.now()), type: "", value: "", unit: "" }]);
  const update = (i: number, key: keyof Spec, val: string) => {
    const copy = [...specs];
    copy[i] = { ...copy[i], [key]: val };
    setSpecs(copy);
  };
  const remove = (i: number) => setSpecs(specs.filter((_, idx) => idx !== i));

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <div className="flex-1 text-sm text-gray-600">Type</div>
        <div className="text-sm text-gray-600 w-28">Value</div>
        <div className="text-sm text-gray-600 w-28">Unit</div>
        <button onClick={add} className="px-3 py-1 text-sm text-white bg-indigo-600 rounded">+ Add</button>
      </div>

      <div className="space-y-2">
        {specs.map((s, i) => (
          <div key={s.id ?? i} className="flex items-center gap-2">
            <input value={s.type} onChange={(e) => update(i, "type", e.target.value)} className="flex-1 px-3 py-2 border rounded" placeholder="Type" />
            <input value={s.value} onChange={(e) => update(i, "value", e.target.value)} className="px-3 py-2 border rounded w-28" placeholder="Value" />
            <input value={s.unit} onChange={(e) => update(i, "unit", e.target.value)} className="px-3 py-2 border rounded w-28" placeholder="Unit" />
            <button onClick={() => remove(i)} className="px-2 text-red-600">🗑</button>
          </div>
        ))}
        {specs.length === 0 && <div className="text-sm text-gray-500">No specifications added</div>}
      </div>
    </div>
  );
};
