// components/inventory/ConfirmationDialog.tsx
import React from "react";
import { Button } from "../..";

type Props = {
  open: boolean;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

const ConfirmationDialog: React.FC<Props> = ({ open, title = "Confirm", message = "Are you sure?", confirmLabel = "Confirm", cancelLabel = "Cancel", onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md p-6 bg-white shadow-lg rounded-xl">
        <h4 className="mb-2 text-lg font-semibold">{title}</h4>
        <p className="mb-6 text-sm text-gray-600">{message}</p>
        <div className="flex justify-end gap-3">
          <Button variant="primaryRound" onClick={onCancel} className="px-4 py-2"> {cancelLabel} </Button>
          <Button variant="primaryRound" onClick={onConfirm} className="px-4 py-2 text-white bg-red-600 hover:bg-red-600/40">{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationDialog;
