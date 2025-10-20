"use client";

import React from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: () => void;
  saveLabel?: string;
  saveIcon?: React.ReactNode;
  title?: string;
  size?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const sizeClassMap = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  size = "md",
  children,
  footer,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-6">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        className={`bg-white rounded-2xl shadow-lg w-full ${sizeClassMap[size]} max-h-[90vh] overflow-hidden relative flex flex-col`}
      >
        {/* Header */}
        {(title) && (
          <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
            {title && <h2 className="text-lg font-semibold text-gray-800">{title}</h2>}
            <button
              className="text-xl leading-none text-gray-500 hover:text-gray-700"
              onClick={onClose}
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 p-6 overflow-y-auto">{children}</div>

        {/* Footer (optional) */}
        {footer && (
          <div className="flex justify-end gap-2 px-4 py-3 border-t bg-gray-50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
