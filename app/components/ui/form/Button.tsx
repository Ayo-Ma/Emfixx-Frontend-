"use client";

import React from "react";
import Link from "next/link";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  variant?: "primary" | "secondary" | "danger";
  icon?: React.ReactNode;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  href,
  variant = "primary",
  icon,
  className = "",
  ...props
}) => {
  const base = "flex items-center justify-center gap-2 w-full px-4 py-2 rounded-3xl transition";
  const styles = {
    primary: "bg-[#00104c] text-white hover:bg-[#00104c]/90",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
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
    <button className={`${base} ${styles[variant]} ${className}`} {...props}>
      {content}
    </button>
  );
};
