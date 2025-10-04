"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;   // Left icon
  icon2?: React.ReactNode;  // Right icon (e.g. checkmark, status, etc.)
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  icon2,
  className = "",
  type = "text",
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordType = type === "password";
  const inputType = isPasswordType ? (showPassword ? "text" : "password") : type;

  return (
    <div className="w-full">
      <div
        className={`flex items-center h-[50px] w-full rounded-3xl border bg-white px-4 py-3 shadow-sm ${
          error ? "border-red-500" : "border-gray-300"
        }`}
      >
        {/* Left icon with divider */}
        {icon && (
          <div className="flex items-center pr-3 mr-3 text-gray-400 border-r border-gray-300">
            {icon}
          </div>
        )}

        {/* Input + label */}
        <div className="flex flex-col w-full gap-0 p-1">
          {label && <p className="mt-1 text-gray-500 xs-text">{label}</p>}
          <input
            type={inputType}
            className={`h-[30px] w-full border-none mt-0 pt-0 pb-0 mb-1 xs-text font-bold focus:outline-none ${className}`}
            {...props}
          />
        </div>

        {/* Right-side icon logic */}
        {isPasswordType ? (
          // Password visibility toggle
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="flex items-center ml-2 text-gray-400 focus:outline-none"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        ) : (
          // ✅ Custom right icon (e.g. green check)
          icon2 && <div className="flex items-center ml-2">{icon2}</div>
        )}
      </div>

      {/* Error message */}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};
