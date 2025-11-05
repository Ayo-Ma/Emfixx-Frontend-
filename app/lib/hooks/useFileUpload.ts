"use client";

import { useState } from "react";
import { UploadService, UploadResponse } from "../services/UploadService";

type UploadFileState = {
  file: File;
  progress: number;
  url?: string;
  error?: boolean;
};

export const useFileUpload = (mode: "api" | "test" = "api") => {
  const [files, setFiles] = useState<UploadFileState[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const uploadFiles = async (selected: FileList): Promise<UploadResponse[]> => {
    setIsUploading(true);

    const uploadPromises = Array.from(selected).map(async (file) => {
      const fileState: UploadFileState = { file, progress: 0 };
      setFiles((prev) => [...prev, fileState]);

      try {
        const result = await UploadService.uploadFile(
          file,
          ({ progress }) =>
            setFiles((prev) =>
              prev.map((f) =>
                f.file.name === file.name ? { ...f, progress } : f
              )
            ),
          mode
        );

        setFiles((prev) =>
          prev.map((f) =>
            f.file.name === file.name ? { ...f, progress: 100, url: result.url } : f
          )
        );

        return result;
      } catch (error) {
        console.error("Upload failed for", file.name, error);
        setFiles((prev) =>
          prev.map((f) =>
            f.file.name === file.name ? { ...f, error: true } : f
          )
        );
        return {
          fileName: file.name,
          url: "",
          size: file.size,
          type: file.type,
        };
      }
    });

    const uploadedFiles = await Promise.all(uploadPromises);
    setIsUploading(false);
    return uploadedFiles;
  };

  const removeFile = (fileName: string) => {
    setFiles((prev) => prev.filter((f) => f.file.name !== fileName));
  };

  return { uploadFiles, files, isUploading, removeFile };
};
