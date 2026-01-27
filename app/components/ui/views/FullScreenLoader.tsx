"use client";

import { Loader } from "app/components/ui";

interface FullScreenLoaderProps {
  /** Tailwind text color for loader */
  color?: string;
  /** Loader size */
  size?: number;
  /** Optional extra classes */
  className?: string;
}

export default function FullScreenLoader({
  color = "text-[#00104c]",
  size = 80,
  className = "",
}: FullScreenLoaderProps) {
  return (
    <div
      className={`absolute inset-0 z-50 w-full h-full flex items-center justify-center bg-gray-100/90 backdrop-blur-sm ${className}`}
    >
      <Loader color={color} size={size} />
    </div>
  );
}
