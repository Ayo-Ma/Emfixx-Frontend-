"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  inputclassName?: string;
  icon?: React.ReactNode;   // Left icon
  icon2?: React.ReactNode;  // Right icon (checkmark, etc.)
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  icon2,
  className = "",
  inputclassName = "",
  type = "text",
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordType = type === "password";
  const inputType = isPasswordType ? (showPassword ? "text" : "password") : type;

  return (
    <div className="w-full">
      <div
        className={`flex items-center max-h-[50px] w-full rounded-3xl border bg-white px-3 py-2 shadow-sm ${
          error ? "border-red-500" : "border-gray-300"
        }  ${className}`}
      >
        {/* Left icon */}
        {icon && (
          <div className="flex items-center pr-3 mr-3 text-gray-400 border-r border-gray-300">
            {icon}
          </div>
        )}

        {/* Input + label */}
        <div className="flex flex-col w-full">
          {label && <p className="text-xs text-gray-500">{label}</p>}
          <input
            type={inputType}
            className={`w-full border-none text-sm font-bold focus:outline-none ${inputclassName}`}
            {...props}
          />
        </div>

        {/* Right-side icons (password toggle + icon2) */}
        <div className="flex items-center ">
          {isPasswordType && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-gray-400 focus:outline-none"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
          {icon2 && <div className="flex items-center">{icon2}</div>}
        </div>
      </div>

      {/* Error message */}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};
