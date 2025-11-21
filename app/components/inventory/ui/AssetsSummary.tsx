"use client";

import React from "react";
import {
  Loader2,
  Package,
  CheckCircle,
  AlertTriangle,
  Wrench,
  ArchiveIcon,
} from "lucide-react";
import { useAssets } from "../hooks/useAssets";
import { SummaryCard } from "app/components/ui/views/SummaryCard";
import { Loader } from "app/components/ui";

export const AssetsSummary: React.FC = () => {
  const { assetSummary, isSummaryLoading } = useAssets();

  if (isSummaryLoading || !assetSummary) {
    return (
      <div className="flex items-center justify-center h-24">
        <Loader size={40}/>
      </div>
    );
  }

  const { total, active, decommissioned, underMaintenance, inactive, faulty } = assetSummary;

  return (
    <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <SummaryCard
        icon={<Package />}
        title="Total Assets"
        variant="default"
        value={total}
      />

      <SummaryCard
        icon={<CheckCircle />}
        title="Active"
        variant={active > 0 ? "success" : "danger"}
        value={active}
      />

      <SummaryCard
        icon={<Loader2 />}
        title="Inactive"
        variant={inactive > 0 ? "info" : "success"}
        value={inactive}
      />

      <SummaryCard
        icon={<Wrench />}
        title="Under Maintenance"
        variant={underMaintenance > 0 ? "warning" : "success"}
        value={underMaintenance}
      />

      <SummaryCard
        icon={<AlertTriangle />}
        title="Faulty"
        variant={faulty > 0 ? "danger" : "success"}
        value={faulty}
      />

       <SummaryCard
        icon={<ArchiveIcon />}
        title="Decommissioned"
        variant={decommissioned > 0 ? "danger" : "success"}
        value={decommissioned}
      />
   
    </div>
  );
};
