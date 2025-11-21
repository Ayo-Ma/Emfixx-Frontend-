"use client";

import React, { useEffect, useRef, useState } from "react";
import { Plus, Eye, RefreshCw, X, PlusCircle, Loader2 } from "lucide-react";
import Image from "next/image";

export interface AssetImage {
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: string;
}

interface GalleryImage extends AssetImage {
  id: number;
  preview: string;
  uploading?: boolean;
}

interface GalleryUploadProps {
  initialImages?: AssetImage[];
  onChange?: (images: AssetImage[]) => void;
  maxImages?: number;
}

export const GalleryUpload: React.FC<GalleryUploadProps> = ({
  initialImages = [],
  onChange,
  maxImages = 3,
}) => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const lastImagesRef = useRef<string>("");

  const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
  const maxSize = 1 * 1024 * 1024; // 1MB

  // Load existing images
  useEffect(() => {
    if (initialImages.length > 0) {
      const mapped = initialImages.map((img) => ({
        id: Date.now() + Math.random(),
        preview: img.url,
        ...img,
      }));
      setImages(mapped);
    }
  }, [initialImages]);

  // Notify parent on change
  useEffect(() => {
    if (!onChange) return;
    const structured: AssetImage[] = images.map((img) => ({
      name: img.name,
      url: img.url || img.preview,
      type: img.type,
      size: img.size,
      uploadedAt: img.uploadedAt,
    }));

    const joined = JSON.stringify(structured);
    if (lastImagesRef.current !== joined) {
      lastImagesRef.current = joined;
      onChange(structured);
    }
  }, [images, onChange]);

  // --- API Helpers ---
  const uploadFile = async (file: File): Promise<AssetImage> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Upload failed");

    return {
      name: data.name,
      url: data.url,
      type: data.type,
      size: data.size,
      uploadedAt: data.uploadedAt,
    };
  };

  const deleteFile = async (url: string): Promise<void> => {
    await fetch("/api/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
  };

  // --- Validation ---
  const validateFiles = (files: File[]) => {
    const valid: File[] = [];
    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        alert(`❌ Invalid type: ${file.name}`);
        continue;
      }
      if (file.size > maxSize) {
        alert(`⚠️ ${file.name} is too large. Max 1MB.`);
        continue;
      }
      valid.push(file);
    }
    return valid;
  };

  // --- Add Images ---
  const handleAddImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (!files.length) return;

    const validFiles = validateFiles(files);
    if (!validFiles.length) return;

    const allowed = maxImages - images.length;
    const newFiles = validFiles.slice(0, allowed);

    setUploading(true);
    try {
      const uploaded: GalleryImage[] = [];
      for (const file of newFiles) {
        const res = await uploadFile(file);
        uploaded.push({
          id: Date.now() + Math.random(),
          preview: res.url,
          ...res,
        });
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  // --- Replace Active Image ---
  const handleReplaceMain = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || activeIndex < 0) return;

    const validFiles = validateFiles([file]);
    if (!validFiles.length) return;

    const validFile = validFiles[0];
    const oldUrl = images[activeIndex]?.url;

    setUploading(true);
    try {
      if (oldUrl) await deleteFile(oldUrl);
      const uploaded = await uploadFile(validFile);

      const newImg: GalleryImage = {
        id: Date.now() + Math.random(),
        preview: uploaded.url,
        ...uploaded,
      };

      setImages((prev) =>
        prev.map((img, idx) => (idx === activeIndex ? newImg : img))
      );
    } catch (err) {
      console.error("Replace upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  // --- Remove Image ---
  const handleRemove = async (index: number) => {
    const target = images[index];
    setUploading(true);
    try {
      if (target.url) await deleteFile(target.url);
      setImages((prev) => {
        const newImgs = prev.filter((_, i) => i !== index);
        if (activeIndex >= newImgs.length) setActiveIndex(newImgs.length - 1);
        return newImgs;
      });
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setUploading(false);
    }
  };

  const mainImage = images[activeIndex];

  return (
    <div className="flex flex-col items-center space-y-3">
      {/* MAIN IMAGE */}
      <div className="relative flex items-center justify-center w-40 h-40 overflow-hidden bg-gray-100 border border-gray-300 rounded-lg">
        {uploading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70">
            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        )}

        {mainImage ? (
          <>
            <Image
              src={mainImage.url || mainImage.preview}
              alt="Main"
              className="object-cover w-full h-full"
              width={160}
              height={160}
            />
            <div className="absolute inset-0 flex items-center justify-center gap-3 transition opacity-0 bg-black/40 hover:opacity-100">
              {images.length < maxImages && (
                <label
                  htmlFor="galleryAdd"
                  className="p-2 text-sm rounded-full cursor-pointer bg-white/80 hover:bg-white"
                >
                  <PlusCircle className="w-4 h-4 text-gray-800" />
                  <input
                    id="galleryAdd"
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    multiple
                    className="hidden"
                    onChange={handleAddImages}
                  />
                </label>
              )}
              <button
                onClick={() => setShowPreview(true)}
                className="p-2 rounded-full bg-white/80 hover:bg-white"
                title="View"
              >
                <Eye className="w-4 h-4 text-gray-800" />
              </button>

              <label
                htmlFor="replaceMain"
                className="p-2 rounded-full cursor-pointer bg-white/80 hover:bg-white"
                title="Change"
              >
                <RefreshCw className="w-4 h-4 text-gray-800" />
              </label>
              <input
                id="replaceMain"
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                className="hidden"
                onChange={handleReplaceMain}
              />
            </div>

            <button
              type="button"
              onClick={() => handleRemove(activeIndex)}
              className="absolute flex items-center justify-center w-6 h-6 text-xs text-gray-700 rounded-full top-1 right-1 bg-white/80 hover:bg-white"
            >
              <X className="w-4 h-4" />
            </button>
          </>
        ) : (
          <label
            htmlFor="galleryAdd"
            className="flex flex-col items-center justify-center text-gray-400 cursor-pointer"
          >
            <Plus className="w-10 h-10" />
            <span className="mt-1 text-xs">Add Images</span>
            <input
              id="galleryAdd"
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              multiple
              className="hidden"
              onChange={handleAddImages}
            />
          </label>
        )}
      </div>

      {/* THUMBNAILS */}
      {images.length > 1 && (
        <div className="flex justify-center gap-2">
          {images.map((img, i) => (
            <div
              key={img.id}
              onClick={() => setActiveIndex(i)}
              className={`w-10 h-8 rounded-md overflow-hidden border-2 cursor-pointer ${
                i === activeIndex
                  ? "border-blue-500"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url || img.preview}
                alt="Thumb"
                className="object-cover w-full h-full"
                width={40}
                height={32}
              />
            </div>
          ))}
        </div>
      )}

      {/* PREVIEW MODAL */}
      {showPreview && mainImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          onClick={() => setShowPreview(false)}
        >
          <Image
            src={mainImage.url || mainImage.preview}
            alt="Preview"
            fill
            className="object-contain rounded-lg shadow-2xl"
            sizes="100vw"
          />
        </div>
      )}
    </div>
  );
};
