"use client";

import React, { useMemo } from "react";
import { Loader2, Package, AlertTriangle, CheckCircle } from "lucide-react";
import { useParts } from "../hooks/useParts";
import { SummaryCard } from "app/components/ui/views/SummaryCard";


export const PartsSummary: React.FC = () => {
  const { parts, isLoading, isMockMode } = useParts();

  const summary = useMemo(() => {
    const total = parts.length;
    const lowStock = parts.filter((p) => p.stockQty <= 10).length;
    const outOfStock = parts.filter((p) => p.stockQty === 0).length;
    const available = parts.filter((p) => p.stockQty > 10).length;

    return { total, available, lowStock, outOfStock };
  }, [parts]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <Loader2 className="w-6 h-6 text-gray-500 animate-spin" />
        <span className="ml-2 text-gray-600">Loading summary...</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-2 lg:grid-cols-4">
      <SummaryCard
        icon={<Package />}
        title="Total Parts"
        variant="success"
        value={summary.total}
      />

      <SummaryCard
        icon={<CheckCircle />}
        title="Available"
        variant={summary.available > 20 ? "success" : "warning"}
        value={summary.available}
      />

      <SummaryCard
        icon={<AlertTriangle />}
        title="Low Stock"
        variant={summary.lowStock > 5 ? "warning" : "success"}
        value={summary.lowStock}
      />

      <SummaryCard
        icon={<Loader2 />}
        title="Out of Stock"
        variant={summary.outOfStock > 0 ? "danger" : "success"}
        value={summary.outOfStock}
      />
    </div>
  );
};
