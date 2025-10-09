"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";

interface KPICardProps {
  title?: string;
  icon: React.ReactNode;
  apiUrl?: string;
  testMode?: boolean;
  className?: string;
  link?: string; // ✅ "View more" link

  // Optional manual overrides
  status?: "success" | "warning" | "error";
  statusText?: string;
  statusValue?: string | number;
  mainValue?: string | number;
  trendText?: string;
  trendDirection?: "up" | "down";
}

interface KPIData {
  status?: "success" | "warning" | "error" | string;
  statusText?: string;
  statusValue?: string | number;
  mainValue?: string | number;
  trendText?: string;
  trendDirection?: "up" | "down" | string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  icon,
  apiUrl = "/api/kpi",
  testMode = true,
  className = "",
  link,
  status,
  statusText,
  statusValue,
  mainValue,
  trendText,
  trendDirection,
}) => {
  const [data, setData] = useState<KPIData | null>(null);

  useEffect(() => {
    if (status || statusText || mainValue) {
      setData({
        status,
        statusText,
        statusValue,
        mainValue,
        trendText,
        trendDirection,
      });
      return;
    }

    if (testMode) {
      setTimeout(() => {
        setData({
          status: "success",
          statusText: "Improved",
          statusValue: "12%",
          mainValue: "1,245",
          trendText: "Compared to last week",
          trendDirection: "up",
        });
      }, 800);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetch(apiUrl);
        if (!res.ok) throw new Error(`API Error: ${res.status}`);
        const raw = await res.json();

        const mappedData: KPIData = {
          status: raw.status || raw.state || raw.health || "success",
          statusText: raw.statusText || raw.label || raw.description || "Status",
          statusValue: raw.statusValue || raw.value || raw.percent || "0%",
          mainValue: raw.mainValue || raw.total || raw.count || raw.number || "0",
          trendText: raw.trendText || raw.trendLabel || raw.changeText || "",
          trendDirection: raw.trendDirection || raw.direction || "up",
        };

        setData(mappedData);
      } catch (err) {
        console.error("Error fetching KPI data:", err);
      }
    };

    fetchData();
  }, [
    apiUrl,
    testMode,
    status,
    statusText,
    statusValue,
    mainValue,
    trendText,
    trendDirection,
  ]);

  const statusIcon =
    data?.status === "success" ? (
      <CheckCircle2 className="w-4 h-4 text-green-500" />
    ) : data?.status === "warning" ? (
      <AlertTriangle className="w-4 h-4 text-yellow-500" />
    ) : (
      <XCircle className="w-4 h-4 text-red-500" />
    );

  const trendIcon =
    data?.trendDirection === "up" ? (
      <TrendingUp className="w-3.5 h-3.5 text-green-500" />
    ) : (
      <TrendingDown className="w-3.5 h-3.5 text-red-500" />
    );

  // 🟦 Loading shimmer
  const shimmer = (
    <div className="space-y-3 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="w-1/3 h-3 bg-gray-200 rounded"></div>
        <div className="w-5 h-5 bg-gray-200 rounded-full"></div>
      </div>
      <div className="flex items-center gap-2 mt-2">
        <div className="w-4 h-3 bg-gray-200 rounded"></div>
        <div className="w-1/2 h-3 bg-gray-200 rounded"></div>
      </div>
      <div className="w-1/4 h-6 mt-4 bg-gray-200 rounded"></div>
      <div className="w-2/3 h-3 mt-3 bg-gray-200 rounded"></div>
    </div>
  );

  return (
    <div
      className={`w-full h-[130px] bg-white border border-gray-200 rounded-2xl shadow-sm p-4 ${className}`}
    >
      {data ? (
        <>
          {/* Header */}
          <div className="flex items-start justify-between w-full mb-1">
            {title && <p className="text-sm font-semibold text-gray-700">{title}</p>}
            <div className="text-gray-400">{icon}</div>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2 mb-3 text-xs text-gray-500">
            {statusIcon}
            {data.statusText && (
              <span>
                {data.statusText} by <strong>{data.statusValue}</strong>
              </span>
            )}
          </div>

          {/* Main Value */}
          <div className="text-2xl font-semibold text-[#00104c] leading-none">
            {data.mainValue}
          </div>

          {/* Trend + View More */}
          <div className="flex items-center justify-between mt-2">
            {data.trendText ? (
              <div className="flex items-center gap-1">
                {trendIcon}
                <span className="text-xs text-gray-500">{data.trendText}</span>
              </div>
            ) : (
              <div />
            )}

            {link && (
              <Link
                href={link}
                className="text-xs font-medium text-[#00104c] transition-colors hover:text-blue-800"
              >
                View more
              </Link>
            )}
          </div>
        </>
      ) : (
        shimmer
      )}
    </div>
  );
};
