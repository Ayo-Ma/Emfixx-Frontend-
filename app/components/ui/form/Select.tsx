"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Check } from "lucide-react";

interface SelectProps {
  label?: string;
  options: (string | { value: string; label: string })[];
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  error?: string;
  name?: string;
  className?: string;
  conclassName?: string;
  disabled?: boolean;
}

export const Select: React.FC<SelectProps> = ({
  label,
  options,
  value,
  onChange,
  error,
  name,
  conclassName = "",
  className = "",
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // ✅ Accept string[] or object[]
  const normalizedOptions: { value: string; label: string }[] = options.map(
  (opt) =>
    typeof opt === "string"
      ? { value: opt, label: opt }
      : ({ value: opt.value, label: opt.label } as { value: string; label: string })
);


  const selectedLabel =
    normalizedOptions.find((o) => o.value === value)?.label ?? "Select...";

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  // Helper to simulate native onChange
  const handleSelect = (newValue: string) => {
    if (onChange && !disabled) {
      const syntheticEvent = {
        target: { name, value: newValue },
      } as unknown as React.ChangeEvent<HTMLSelectElement>;
      onChange(syntheticEvent);
    }
    setOpen(false);
  };

  return (
    <div ref={ref} className={`relative ${conclassName}`}>
      {label && (
        <label className="block mb-1 text-xs font-medium text-gray-700">
          {label}
        </label>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`relative gap-2 flex w-full items-center justify-between rounded-md border px-3 py-2 text-sm shadow-md transition-all duration-150
          focus:outline-none
          ${
            disabled
              ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
              : "bg-white text-gray-00 border-gray-100 focus:ring-2 focus:ring-blue-200"
          }
          
          ${error ? "border-red-500" : ""}
          ${className}`}
      >
        <span className="text-left truncate">{selectedLabel}</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          } ${disabled ? "text-gray-400" : "text-gray-500"}`}
          strokeWidth={1.5}
        />
      </button>

      {!disabled && open && (
        <div className="absolute left-0 z-10 w-full max-h-[150px] mt-1 overflow-y-auto bg-white border border-gray-200 rounded-md shadow-lg">
          {normalizedOptions.map((opt) => (
            <div
              key={opt.value}
              onClick={() => handleSelect(opt.value)}
              className={`flex cursor-pointer items-center justify-between px-3 py-2 text-sm transition-colors hover:bg-blue-50 ${
                value === opt.value
                  ? "bg-blue-100 text-blue-700 font-medium"
                  : "text-gray-700"
              }`}
            >
              {opt.label}
              {value === opt.value && (
                <Check className="w-4 h-4 ml-2 text-blue-500" />
              )}
            </div>
          ))}
        </div>
      )}

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};
