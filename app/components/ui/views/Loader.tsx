import React from "react";

interface LoaderProps {
  size?: number; // in pixels
  color?: string; // direct hex/rgb/hsl color
  colorClass?: string; // Tailwind text color class (optional)
}

export const Loader: React.FC<LoaderProps> = ({
  size = 80,
  color = "#00104c",
  colorClass = "",
}) => (
  <div className="flex items-center justify-center">
    <div
      className={`relative ${colorClass}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Static gray triangle base */}
        <polygon
          points="50,10 90,85 10,85"
          fill="none"
          stroke="#d1d5db" /* Tailwind gray-300 */
          strokeWidth="16"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Animated glowing stroke */}
        <polygon
          points="50,10 90,85 10,85"
          fill="none"
          stroke="url(#travelGradient)"
          strokeWidth="16"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-travel"
          style={{ color }}
        />
        <defs>
          <linearGradient id="travelGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.3" />
            <stop offset="25%" stopColor="currentColor" stopOpacity="0.8" />
            <stop offset="50%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="75%" stopColor="currentColor" stopOpacity="0.8" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.3" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  </div>
);
