// components/inventory/FileUpload.tsx
"use client";

import React, { useRef, useState } from "react";
import { apiClient } from "./apiClient"; // ✅ Adjust path as needed
import { useToast } from "../../lib/ToastProvider"; // ✅ Adjust path as needed

interface FileUploadProps {
  onUploaded?: (url: string) => void;
  accept?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onUploaded,
  accept = ".pdf,.doc,.docx,.xls,.xlsx,.csv",
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { push } = useToast();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // ✅ Ensure apiClient.uploadFile returns { url: string }
      const res = await apiClient.uploadFile(file);
      if (res?.url) {
        onUploaded?.(res.url);
        push({ type: "success", message: "File uploaded successfully." });
      } else {
        throw new Error("Invalid response from server.");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unexpected upload error";
      push({ type: "error", message: `Upload failed: ${message}` });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <label
      className={`inline-flex items-center gap-2 px-3 py-1 border rounded cursor-pointer ${
        uploading ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      <span className="text-sm text-blue-700">
        {uploading ? "Uploading..." : "Upload File"}
      </span>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={handleUpload}
        accept={accept}
        disabled={uploading}
      />
    </label>
  );
};
