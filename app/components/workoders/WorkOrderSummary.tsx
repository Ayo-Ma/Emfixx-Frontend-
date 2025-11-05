"use client";

import React, { useMemo } from "react";
import { Loader2, ClipboardList, Hammer, CheckCircle } from "lucide-react";
import { useWorkOrders } from "./hooks/useWorkOrders";
import { SummaryCard } from "../ui/views/SummaryCard";
import { useToast } from "../ui/form/lib/ToastProvider";

export const WorkOrderSummary: React.FC = () => {
  const { workOrders, isLoading, isMockMode } = useWorkOrders();

  const { push } = useToast();

  const summary = useMemo(() => {
    const total = workOrders.length;
    const pending = workOrders.filter((wo) => wo.status === "Pending").length;
    const inProgress = workOrders.filter((wo) => wo.status === "In Progress").length;
    const completed = workOrders.filter((wo) => wo.status === "Completed").length;

    return { total, pending, inProgress, completed };
  }, [workOrders]);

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
        icon={<ClipboardList />}
        title="Total"
        variant={summary.total > 20 ? "warning" : summary.total > 50 ? "danger" : "success"}
        value={summary.total}
        />

        <SummaryCard
        icon={<Loader2  />}
        title="Pending"
        variant={summary.pending > 20 ? "warning" : summary.pending > 50 ? "danger" : "success"}
        value={summary.pending}
        />

          <SummaryCard
        icon={<Hammer/>}
        title="In Progress"
        variant={summary.inProgress > 20 ? "warning" : summary.inProgress > 50 ? "danger" : "success"}
        value={summary.inProgress}
        />

         <SummaryCard
        icon={<CheckCircle />}
        title="Completed"
        variant={summary.completed < 20 ? "warning" : summary.completed < 10 ? "danger" : "success"}
        value={summary.completed}
        />

    

      {/* {isMockMode && (
        <div className="py-2 text-sm text-center text-yellow-700 border border-yellow-200 rounded-md col-span-full bg-yellow-50">
          ⚠️ Running in Mock Mode — Data not from API
        </div>
      )} */}
    </div>
  );
};

