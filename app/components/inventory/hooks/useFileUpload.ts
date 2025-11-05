"use client";

import { useState } from "react";

export interface UploadedFile {
  id: string;
  file: File;
  progress: number;
  url?: string;
  error?: string;
  type?: string;
  size?: number;
  fileName?: string;
}

// ✅ API Response Types
export interface ApiUploadResponse {
  url: string;
  name?: string;
  size?: number;
  type?: string;
  uploadedAt?: string;
}

export interface ApiDeleteResponse {
  success: boolean;
  message?: string;
  url?: string;
}

export type UploadMode = "api" | "local";

export const useFileUpload = (mode: UploadMode = "api") => {
  const [files, setFiles] = useState<UploadedFile[]>([]);

  // --- Upload a single file ---
  const uploadFile = async (file: File): Promise<ApiUploadResponse | null> => {
    const id = `${file.name}-${file.size}-${Date.now()}`;

    const newFile: UploadedFile = {
      id,
      file,
      progress: 0,
      size: file.size,
      type: file.type,
      fileName: file.name,
    };

    setFiles((prev) => [...prev, newFile]);

    if (mode === "api") {
      return new Promise((resolve, reject) => {
        const formData = new FormData();
        formData.append("file", file);

        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 100);
            setFiles((prev) =>
              prev.map((f) => (f.id === id ? { ...f, progress: percent } : f))
            );
          }
        });

        xhr.onreadystatechange = () => {
          if (xhr.readyState === 4) {
            if (xhr.status === 200) {
              try {
                const res: ApiUploadResponse = JSON.parse(xhr.responseText);
                setFiles((prev) =>
                  prev.map((f) =>
                    f.id === id ? { ...f, url: res.url, progress: 100 } : f
                  )
                );
                resolve(res);
              } catch (err) {
                reject(err);
              }
            } else {
              setFiles((prev) =>
                prev.map((f) =>
                  f.id === id ? { ...f, error: "Upload failed" } : f
                )
              );
              reject(new Error(`Upload failed with status ${xhr.status}`));
            }
          }
        };

        xhr.open("POST", "/api/upload");
        xhr.send(formData);
      });
    } else {
      // Local preview mode
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const url = e.target?.result as string;
          setFiles((prev) =>
            prev.map((f) =>
              f.id === id ? { ...f, url, progress: 100 } : f
            )
          );
          resolve({ url });
        };
        reader.readAsDataURL(file);
      });
    }
  };

  // --- Remove uploaded file by URL ---
  const removeFile = async (url: string): Promise<ApiDeleteResponse | null> => {
    if (!url) return null;

    let responseData: ApiDeleteResponse | null = null;

    if (mode === "api") {
      try {
        const res = await fetch("/api/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });

        responseData = (await res.json()) as ApiDeleteResponse;

        if (!res.ok || !responseData.success) {
          console.error("API delete failed:", responseData);
          throw new Error(responseData.message || "Delete failed");
        }
      } catch (err) {
        console.error("Error deleting from API:", err);
        throw err;
      }
    }

    setFiles((prev) => prev.filter((f) => f.url !== url));
    return responseData;
  };

  return {
    files,
    uploadFile,
    removeFile,
  };
};
