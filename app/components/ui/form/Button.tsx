"use client";

import React from "react";
import Link from "next/link";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  variant?: "primary" | "secondary" | "danger" | "outline" | "primaryRound";
  icon?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  href,
  variant = "primary",
  icon,
  className = "",
  disabled = false,
  ...props
}) => {
  const base = "flex items-center justify-center gap-2 px-4 py-2 transition";
  const styles = {
    primary:
      "bg-[#00104c] text-[#ffffff] hover:bg-[#00104c]/90 hover:text-white",
    primaryRound:
      "rounded-2xl bg-[#00104c] text-[#ffffff] hover:bg-[#00104c]/90 hover:text-white",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
    outline: "border  border-[#00104c] text-gray-800 hover:bg-gray-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  const content = (
    <>
      {icon && <span>{icon}</span>}
      <span className="text-sm font-medium">{children}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={`${base} ${styles[variant]} ${className}`}>
        {content}
      </Link>
    );
  }

  return (
    <button
      className={`${base} ${styles[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {content}
    </button>
  );
};
