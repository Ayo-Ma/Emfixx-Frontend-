
"use client";

import React from "react";

type Variant = "default" | "success" | "warning" | "danger" | "info";

interface SummaryCardProps {
  icon: React.ReactNode;
  title: string;
  value: number | string;
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  default: "bg-gray-50 text-gray-900 border border-gray-200",
  success: "bg-green-50 text-green-700 border border-green-200",
  warning: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  danger: "bg-red-50 text-red-700 border border-red-200",
  info: "bg-blue-50 text-blue-700 border border-blue-200",
};

export const SummaryCard: React.FC<SummaryCardProps> = ({
  icon,
  title,
  value,
  variant = "default",
}) => {
  const colorClass = variantClasses[variant];

  return (
    <div
      className={`rounded-lg shadow-sm hover:shadow-md transition-all p-4 flex items-center justify-between ${colorClass}`}
    >
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
      <div className="text-3xl">{icon}</div>
    </div>
  );
};

