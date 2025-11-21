"use client";

import React from "react";
import {
  Package,
  CheckCircle,
  AlertTriangle,
  Wrench,
  ArchiveIcon,
  PackageOpen,
} from "lucide-react";
import { useParts } from "../hooks/useParts";
import { SummaryCard } from "app/components/ui/views/SummaryCard";
import { Loader } from "app/components/ui";

export const PartsSummary: React.FC = () => {
  const { partSummary, isSummaryLoading } = useParts();

  if (isSummaryLoading || !partSummary) {
    return (
      <div className="flex items-center justify-center h-24">
        <Loader size={40} />
      </div>
    );
  }

  const { total, inStock, lowStock, outOfStock, reserved, defective } =
    partSummary;

  return (
    <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <SummaryCard
        icon={<Package />}
        title="Total Parts"
        variant="default"
        value={total}
      />

      <SummaryCard
        icon={<CheckCircle />}
        title="In Stock"
        variant={inStock > 0 ? "success" : "danger"}
        value={inStock}
      />

      <SummaryCard
        icon={<AlertTriangle />}
        title="Low Stock"
        variant={lowStock > 0 ? "warning" : "success"}
        value={lowStock}
      />

      <SummaryCard
        icon={<PackageOpen />}
        title="Out of Stock"
        variant={outOfStock > 0 ? "danger" : "success"}
        value={outOfStock}
      />

      <SummaryCard
        icon={<Wrench />}
        title="Reserved"
        variant={reserved > 0 ? "info" : "success"}
        value={reserved}
      />

      <SummaryCard
        icon={<ArchiveIcon />}
        title="Defective"
        variant={defective > 0 ? "danger" : "success"}
        value={defective}
      />
    </div>
  );
};
