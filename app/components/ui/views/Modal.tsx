"use client";

import React from "react";
import { Button } from "../form";
import { XIcon } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  showSave: boolean;
  showFooter: boolean;
  onClose: () => void;
  onSave?: () => void;
  saveLabel?: string;
  saveIcon?: React.ReactNode;
  title?: string;
  size?: "sm" | "md" | "lg" | "xl" | "xxl";
  children: React.ReactNode;
  saveDisabled?: boolean;
}

const sizeClassMap = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
  xxl: "max-w-7xl",
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  size = "md",
  children,
  onSave, 
  saveIcon, 
  saveLabel, 
  showFooter, 
  showSave,
  saveDisabled = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-6">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className={`bg-gray-200 rounded-2xl shadow-lg w-full ${sizeClassMap[size]} max-h-[90vh] overflow-hidden relative flex flex-col`}
      >
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between px-4 py-3 bg-gray-200 border-b">
            <h4 className="text-lg font-semibold text-gray-800">{title}</h4>
            <button
              className="text-xl leading-none text-gray-500 hover:text-gray-700"
              onClick={onClose}
              aria-label="Close"
            >
              <XIcon/>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 px-6 overflow-y-auto">{children}</div>

        {/* Footer (optional) */}
        {showFooter && (
          <div className="flex justify-end gap-2 px-4 py-3 bg-gray-200 border-t">
            <Button icon={<XIcon/>} variant="outline" onClick={onClose}>
              Close
            </Button>
            
            {/* FIXED: Changed from !showSave to showSave */}
            {showSave && (  
              <Button 
                variant="primaryRound" 
                icon={saveIcon} 
                onClick={onSave}
                disabled={saveDisabled}
              >
                {saveLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};