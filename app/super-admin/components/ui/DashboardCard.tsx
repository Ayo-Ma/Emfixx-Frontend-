'use client';

import { ReactNode } from "react";

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  description?: string;
  className?: string;
}

export default function DashboardCard({
  title,
  value,
  icon,
  description,
  className = "",
}: DashboardCardProps) {
  return (
    <div
      className={`rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md ${className}`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        {icon && (
          <div className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-xl bg-blue-50">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-4">
        <h3 className="text-3xl font-semibold text-gray-900">
          {value}
        </h3>

        {description && (
          <p className="mt-1 text-sm text-gray-500">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
