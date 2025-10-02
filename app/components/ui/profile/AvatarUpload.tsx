"use client";

import React, { useRef } from "react";
import Image from "next/image";

interface AvatarUploadProps {
  src?: string;
  onChange: (file: File) => void;
}

export const AvatarUpload: React.FC<AvatarUploadProps> = ({ src, onChange }) => {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col items-center">
      <div
        onClick={() => fileRef.current?.click()}
        className="w-20 h-20 rounded-full overflow-hidden bg-gray-200 cursor-pointer"
      >
      
        {src ? (
          <Image
            src={src}
            alt="Avatar"
            className="w-full h-full object-cover"
            width={80}
            height={80}
            style={{ objectFit: "cover" }}
          />
        ) : (
          <span className="flex items-center justify-center h-full text-gray-500">+</span>
        )}
      
      </div>
      <input type="file" ref={fileRef} className="hidden" accept="image/*" onChange={(e) => e.target.files && onChange(e.target.files[0])} />
      <p className="text-xs text-gray-500 mt-1">Click to upload</p>
    </div>
  );
};
