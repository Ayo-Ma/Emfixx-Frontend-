"use client";

import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, className = "", ...props }) => (
 <div className="w-full">
      <div
        className= "flex items-center h-[50px] w-full rounded-3xl border border-gray-300 bg-white px-4 py-3 shadow-sm" >
       {/* Icon with vertical line */}
      {icon && (
        <div className="flex items-center text-gray-400 mr-3 pr-3 border-r border-gray-300">
          {icon}
        </div>
      )}
      <div className="w-full flex flex-col p-1 gap-1">
        {/* Label */}
        {label && <p className="mt-1 xxs-text text-gray-500">{label}</p>}
        {/* Input field */}
         <input
        className={`h-[30px] w-full border-none p-0 xs-text font-bold ${error ? "border-red-500" : "border-black"} ${className}`}
        {...props}
            />
      </div>
        
      </div>
      {/* Error message */}
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
);
