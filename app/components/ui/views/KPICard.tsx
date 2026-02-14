"use client";

import React from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { tr } from "zod/v4/locales";

type Status = "success" | "warning" | "error";

interface KPICardProps {
  title: string;
  icon: React.ReactNode;

  loading?: boolean;

  status?: Status;
  statusText?: string;
  statusValue?: string | number;

  mainValue?: string | number;

  trendText?: string;
  trendValue?: string | number;
  trendDirection?: "up" | "down";

  link?: string;
  className?: string;
}

export function KPICard({
  title,
  icon,
  loading = false,
  status = "success",
  statusText,
  statusValue,
  mainValue,
  trendText,
  trendValue,
  trendDirection = "up" ,
  
  link,
  className = "",
}: KPICardProps) {
  const statusIcon =
    status === "success" ? (
      <CheckCircle2 className="w-4 h-4 text-green-500" />
    ) : status === "warning" ? (
      <AlertTriangle className="w-4 h-4 text-yellow-500" />
    ) : (
      <XCircle className="w-4 h-4 text-red-500" />
    );

  const trendIcon =
    trendDirection === "up" ? (
      <TrendingUp className="w-3.5 h-3.5 text-green-500" />
    ) : (
      <TrendingDown className="w-3.5 h-3.5 text-red-500" />
    );

  const shimmer = (
    <div className="space-y-3 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="w-1/3 h-3 bg-gray-200 rounded" />
        <div className="w-5 h-5 bg-gray-200 rounded-full" />
      </div>
      <div className="flex items-center gap-2 mt-2">
        <div className="w-4 h-3 bg-gray-200 rounded" />
        <div className="w-1/2 h-3 bg-gray-200 rounded" />
      </div>
      <div className="w-1/4 h-6 mt-4 bg-gray-200 rounded" />
      <div className="w-2/3 h-3 mt-3 bg-gray-200 rounded" />
    </div>
  );

  return (
    <div
      className={`w-full h-[130px] bg-white border border-gray-200 rounded-2xl shadow-sm p-4 ${className}`}
    >
      {loading ? (
        shimmer
      ) : (
        <>
          <div className="flex items-start justify-between mb-1">
            <p className="text-sm font-semibold text-gray-700">{title}</p>
            <div className="text-gray-400">{icon}</div>
          </div>

          {(statusText || statusValue) && (
            <div className="flex items-center gap-2 mb-3 text-xs text-gray-500">
              {statusIcon}
              <span>
                {statusText}
                {statusValue !== undefined && (
                  <>
                    {" "}
                    by <strong>{statusValue}</strong>
                  </>
                )}
              </span>
            </div>
          )}

          <div className="text-2xl font-semibold text-[#00104c] leading-none">
            {mainValue ?? "—"}
          </div>

          <div className="flex items-center justify-between mt-2">
            {trendText ? (
              <div className="flex items-center gap-1">
                {trendIcon}
                <span className="text-xs text-gray-500">{trendText}</span>
              </div>
            ) : (
              <div />
            )}

            {trendValue !== undefined && (
              <span
                className={`text-xs font-medium ${trendDirection === "up" ? "text-green-500" : "text-red-500"}`}
              >
                {trendValue}
              </span>
            )}

            {link && (
              <Link
                href={link}
                className="text-xs font-medium text-[#00104c] hover:text-blue-800"
              >
                View more
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
