// components/inventory/SpecificationList.tsx
"use client";

import React from "react";
import { Spec } from "../libs/types";
import { Button, Input } from "app/components/ui";
import IconButton from "app/components/common/IconButton";
import { PlusIcon, Trash2 } from "lucide-react";

interface SpecificationListProps {
  specs: Spec[];
  setSpecs: (s: Spec[]) => void;
  disabled?: boolean;
}

export const SpecificationList: React.FC<SpecificationListProps> = ({
  specs,
  setSpecs,
  disabled = false,
}) => {
  const add = () => {
    if (disabled) return;
    setSpecs([...specs, { id: (Date.now()), type: "", value: "", unit: "" }]);
  };

  const update = (i: number, key: keyof Spec, val: string) => {
    if (disabled) return;
    const copy = [...specs];
    copy[i] = { ...copy[i], [key]: val };
    setSpecs(copy);
  };

  const remove = (i: number) => {
    if (disabled) return;
    setSpecs(specs.filter((_, idx) => idx !== i));
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <h6 className="text-sm font-semibold text-gray-800">Specifications</h6>
        {!disabled && <Button
          onClick={add}
          disabled={disabled}
          variant="primaryRound"
          icon={<PlusIcon size={18} />}
        >
          Add
        </Button>}
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="min-w-full text-sm text-left border-collapse">
          <thead className="font-semibold text-gray-700 bg-gray-200">
            <tr>
              <th className="w-1/2 px-4 py-1">Type</th>
              <th className="w-1/4 px-4 py-1">Value</th>
              <th className="w-1/4 px-4 py-1">Unit</th>
              <th className="w-10 px-4 py-1 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {specs.length > 0 ? (
              specs.map((s, i) => (
                <tr
                  key={s.id ?? i}
                  className="transition-colors border-t hover:bg-gray-50"
                >
                  <td className="px-1 py-1">
                    <Input
                      value={s.type}
                      onChange={(e) => update(i, "type", e.target.value)}
                      placeholder="Type"
                      disabled={disabled}
                      inputclassName="h-[16px]"
                    />
                  </td>
                  <td className="px-1 py-1">
                    <Input
                      value={s.value}
                      onChange={(e) => update(i, "value", e.target.value)}
                      placeholder="Value"
                      disabled={disabled}
                      inputclassName="h-[16px]"
                    />
                  </td>
                  <td className="px-1 py-1">
                    <Input
                      value={s.unit}
                      onChange={(e) => update(i, "unit", e.target.value)}
                      placeholder="Unit"
                      disabled={disabled}
                      inputclassName="h-[16px]"
                    />
                  </td>
                  <td className="px-1 py-1 text-center">
                    <IconButton
                      onClick={() => remove(i)}
                      disabled={disabled}
                      className={`${
                        disabled
                          ? "text-gray-400 cursor-not-allowed"
                          : "text-red-600 hover:text-red-800"
                      }`}
                      icon={<Trash2 size={18} />}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="py-4 italic text-center text-gray-500"
                >
                  No specifications added
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
