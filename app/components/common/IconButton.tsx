"use client";

import React from "react";
import { useRouter } from "next/navigation";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  href?: string; // Optional navigation link
}

const IconButton: React.FC<IconButtonProps> = ({
  icon,
  href,
  onClick,
  className = "",
  ...props // all normal button props like disabled, type, title, etc.
}) => {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick) onClick(e);
    if (href) router.push(href);
  };

  return (
    <button
      onClick={handleClick}
      {...props} // spread normal button props (disabled, type, etc.)
      className={`relative transition rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {icon}
    </button>
  );
};

export default IconButton;
