import React from "react";
import Image from "next/image";

interface AvatarWithFallbackProps {
  name: string;
  src?: string;
  size?: number;
}

export const AvatarWithFallback: React.FC<AvatarWithFallbackProps> = ({ name, src, size = 40 }) => {
  const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase();

  return (
    <div
      className="flex items-center justify-center rounded-full bg-gray-300 text-gray-800 font-bold overflow-hidden"
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          width={size}
          height={size}
          className="w-full h-full object-cover rounded-full"
        />
      ) : (
        initials
      )}
    </div>
  );
};
