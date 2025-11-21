"use client";

import React, { useEffect, useRef, useState } from "react";
import { Upload, X} from "lucide-react";
import { useFileUpload } from "../hooks/useFileUpload";

export interface ExistingDoc {
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: string;
  progress?: number;
}

interface FileUploadProps {
  onUploaded?: (docs: ExistingDoc[]) => void;
  mode?: "api" | "local";
  disabled?: boolean;
  initialDocs?: ExistingDoc[];
  label?: string;
  maxFiles?: number;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onUploaded,
  mode = "api",
  disabled = false,
  initialDocs = [],
  label = "Documents",
  maxFiles = 5,
}) => {
  const [docs, setDocs] = useState<ExistingDoc[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastEmittedRef = useRef<string>("");

  const { uploadFile, removeFile } = useFileUpload(mode);
  const allowedTypes = ["application/pdf"];
  const maxSize = 2 * 1024 * 1024; // 2MB

  // --- Load initial docs
  useEffect(() => {
    if (initialDocs.length > 0) {
      const mapped = initialDocs.map((doc) => ({
        ...doc,
        progress: 100,
      }));
      setDocs(mapped);
    }
  }, [initialDocs]);

  // --- Notify parent on changes
  useEffect(() => {
    if (!onUploaded) return;
    const pureDocs = docs.map(({ ...rest }) => rest);
    const joined = JSON.stringify(pureDocs);
    if (joined !== lastEmittedRef.current) {
      lastEmittedRef.current = joined;
      onUploaded(pureDocs);
    }
  }, [docs, onUploaded]);

  // --- Validation
  const validateFiles = (files: File[]) => {
    const valid: File[] = [];
    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        alert(`❌ ${file.name} is not a PDF file.`);
        continue;
      }
      if (file.size > maxSize) {
        alert(`⚠️ ${file.name} exceeds 2MB limit.`);
        continue;
      }
      valid.push(file);
    }
    return valid;
  };

  // --- Handle Add
  const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (!files.length) return;

    const validFiles = validateFiles(files);
    if (!validFiles.length) return;

    const allowed = maxFiles - docs.length;
    const toUpload = validFiles.slice(0, allowed);

    setUploading(true);
    try {
      const uploaded: ExistingDoc[] = [];
      for (const file of toUpload) {
        const res = await uploadFile(file);
       
        if (!res || !res.url) {
        console.warn(`⚠️ Skipping file: ${file.name}, upload returned null/invalid response.`);
        continue;
      }
        uploaded.push({
          name: res.name || file.name,
          url: res.url,
          type: res.type || file.type,
          size: res.size || file.size,
          uploadedAt: res.uploadedAt || new Date().toISOString(),
          progress: 100,
        });
      }
      setDocs((prev) => [...prev, ...uploaded]);
    } catch (err) {
      console.error("Upload error:", err);
      alert("❌ Upload failed. Please try again.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // --- Handle Remove
  const handleRemove = async (url: string) => {
    setUploading(true);
    try {
      if (mode === "api" && url) {
        await removeFile(url);
      }
       setDocs((prev) => prev.filter((doc) => doc.url !== url));
    } catch (err) {
      console.error("Delete error:", err);
      alert("❌ Failed to delete file.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {/* --- Label + Upload Button --- */}
      <div className="flex gap-4 item-center">
        <label className="text-sm font-bold ">{label}</label>

        {!disabled && <div
          onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
          className="flex items-center justify-center w-full h-8 px-4 transition-colors border-2 border-gray-300 border-dashed cursor-pointer rounded-xl hover:border-blue-400 hover:bg-blue-50"
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".pdf"
            multiple
            onChange={handleSelect}
          />
          <div className="flex items-center text-gray-500">
            <Upload className="w-5 h-5 mb-0.5 mr-2" />
            <span className="text-sm">Upload PDF(s)</span>
          </div>
        </div>}
      </div>

      {/* --- Document List --- */}
      <div className="flex flex-wrap gap-2">
        {docs.map((doc, i) => (
          <div
            key={doc.url || i}
            className="relative p-3 w-[200px] transition border border-gray-200 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
            onClick={() => doc.url && uploading && window.open(doc.url, "_blank")}
          >
            <div className="flex justify-between">
              <span className="mr-2 text-sm font-medium text-gray-700 truncate">
                {doc.name}
              </span>
             { !disabled && <div className="flex">
                <X
                className="w-4 h-4 text-gray-500 cursor-pointer hover:text-red-500"
                onClick={(e) =>  {
                  e.stopPropagation();
                  handleRemove(doc.url);
                }}
              />
              </div>}
              
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 mt-2 overflow-hidden bg-gray-200 rounded-full">
              <div
                className={`h-2 transition-all duration-300 ${
                  doc.progress === 100 ? "bg-green-500" : "bg-yellow-400"
                }`}
                style={{ width: `${doc.progress ?? 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
