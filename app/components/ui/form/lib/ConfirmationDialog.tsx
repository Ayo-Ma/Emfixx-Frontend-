// app/components/ui/form/lib/ConfirmationDialog.tsx
import React from "react";
import { Button } from "../..";
import { Loader2 } from "lucide-react";

type Props = {
  open: boolean;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: "info" | "warning" | "danger" | "success";
  loading?: boolean;
};

const ConfirmationDialog: React.FC<Props> = ({ 
  open, 
  title = "Confirm", 
  message = "Are you sure?", 
  confirmLabel = "Confirm", 
  cancelLabel = "Cancel",
  variant = "info",
  loading = false,
  onConfirm, 
  onCancel 
}) => {
  if (!open) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case "danger":
        return {
          confirmButton: "bg-red-600 hover:bg-red-700 text-white border-red-600",
          icon: "text-red-600"
        };
      case "warning":
        return {
          confirmButton: "bg-yellow-600 hover:bg-yellow-700 text-white border-yellow-600",
          icon: "text-yellow-600"
        };
      case "success":
        return {
          confirmButton: "bg-green-600 hover:bg-green-700 text-white border-green-600",
          icon: "text-green-600"
        };
      case "info":
      default:
        return {
          confirmButton: "bg-blue-600 hover:bg-blue-700 text-white border-blue-600",
          icon: "text-blue-600"
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md p-6 bg-white shadow-lg rounded-xl">
        <h4 className="mb-2 text-lg font-semibold text-center">{title}</h4>
        <p className="mb-6 text-sm text-gray-600 text-center">{message}</p>
        
        <div className="flex justify-end gap-3">
          <Button 
            variant="outline" 
            onClick={onCancel} 
            className="px-4 py-2"
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button 
            variant="primary"
            onClick={onConfirm} 
            className={`px-4 py-2 ${styles.confirmButton}`}
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin h-4 w-4" />
                Processing...
              </div>
            ) : (
              confirmLabel
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationDialog;