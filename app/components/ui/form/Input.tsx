"use client";

import React, { useState, useRef } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  inputclassName?: string;
  icon?: React.ReactNode;
  icon2?: React.ReactNode;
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
  const inputRef = useRef<HTMLInputElement>(null);

  const isPasswordType = type === "password";
  const isDateType = type === "date";

  const inputType = isPasswordType
    ? showPassword
      ? "text"
      : "password"
    : type;

  const handleWrapperClick = () => {
    if (isDateType && inputRef.current) {
      try {
        inputRef.current.showPicker?.();
      } catch {
        inputRef.current.focus();
      }
    }
  };

  return (
    <div className="w-full">
      <div
        onClick={handleWrapperClick}
        className={`flex items-center max-h-[50px] w-full rounded-3xl border bg-white px-3 py-2 shadow-sm ${
          error ? "border-red-500" : "border-gray-300"
        } ${isDateType ? "cursor-pointer" : ""} ${className}`}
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
            ref={inputRef}
            type={inputType}
            className={`w-full border-none text-sm font-bold focus:outline-none ${
              isDateType ? "cursor-pointer" : ""
            } ${inputclassName}`}
            {...props}
          />
        </div>

        {/* Right-side icons */}
        <div className="flex items-center">
          {isPasswordType && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowPassword((prev) => !prev);
              }}
              className="text-gray-400 focus:outline-none"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
          {icon2 && <div className="flex items-center">{icon2}</div>}
        </div>
      </div>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};
