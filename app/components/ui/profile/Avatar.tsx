import React from "react";
import Image from "next/image";

interface AvatarProps {
  src?: string;
  alt?: string;
  size?: number;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ src, alt = "Avatar", size = 40, className }) => (
  <div className={`rounded-full overflow-hidden bg-gray-200 ${className}`} style={{ width: size, height: size }}>
    {src ? (
      <Image src={src} alt={alt} width={size} height={size} />
    ) : (
      <span className="flex items-center justify-center h-full w-full text-gray-500 text-sm">?</span>
    )}
  </div>
);
