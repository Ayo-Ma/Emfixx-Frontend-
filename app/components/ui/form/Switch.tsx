"use client";

import React from "react";
import clsx from "clsx";

type SwitchProps = {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  size?: "sm" | "md";
  label?: string;
  labelPosition?: "left" | "right";
};

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  size = "md",
  label,
  labelPosition = "left",
}) => {
  const isSmall = size === "sm";

  const switchButton = (
    <button
      type="button"
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={clsx(
        "relative inline-flex items-center rounded-full transition-colors",
        checked ? "bg-green-700" : "bg-gray-300",
        disabled && "opacity-50 cursor-not-allowed",
        isSmall ? "w-9 h-5" : "w-11 h-6"
      )}
    >
      <span
        className={clsx(
          "inline-block bg-white rounded-full shadow transform transition-transform",
          checked
            ? isSmall
              ? "translate-x-4"
              : "translate-x-5"
            : "translate-x-1",
          isSmall ? "w-3.5 h-3.5" : "w-4 h-4"
        )}
      />
    </button>
  );

  if (!label) return switchButton;

  return (
    <div
      className={clsx(
        "flex items-center gap-2",
        disabled && "cursor-not-allowed"
      )}
    >
      {labelPosition === "left" && (
        <span className="block mb-1 text-xs font-medium text-gray-700">{label}</span>
      )}

      {switchButton}

      {labelPosition === "right" && (
        <span className="block mb-1 text-xs font-medium text-gray-700">{label}</span>
      )}
    </div>
  );
};