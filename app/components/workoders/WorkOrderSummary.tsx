"use client";

import React, { useMemo } from "react";
import { Loader2, ClipboardList, Hammer, CheckCircle } from "lucide-react";
import { useWorkOrders } from "./hooks/useWorkOrders";
import { Card } from "../ui";

export const WorkOrderSummary: React.FC = () => {
  const { workOrders, isLoading, isMockMode } = useWorkOrders();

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
        icon={<ClipboardList className="w-5 h-5 text-blue-600" />}
        title="Total Work Orders"
        value={summary.total}
        color="bg-blue-50 text-blue-800"
      />

      <SummaryCard
        icon={<Loader2 className="w-5 h-5 text-yellow-600" />}
        title="Pending"
        value={summary.pending}
        color="bg-yellow-50 text-yellow-800"
      />

      <SummaryCard
        icon={<Hammer className="w-5 h-5 text-orange-600" />}
        title="In Progress"
        value={summary.inProgress}
        color="bg-orange-50 text-orange-800"
      />

      <SummaryCard
        icon={<CheckCircle className="w-5 h-5 text-green-600" />}
        title="Completed"
        value={summary.completed}
        color="bg-green-50 text-green-800"
      />

      {isMockMode && (
        <div className="py-2 text-sm text-center text-yellow-700 border border-yellow-200 rounded-md col-span-full bg-yellow-50">
          ⚠️ Running in Mock Mode — Data not from API
        </div>
      )}
    </div>
  );
};

interface SummaryCardProps {
  icon: React.ReactNode;
  title: string;
  value: number;
  color: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ icon, title, value, color }) => (
  <Card className={`border-none shadow-sm hover:shadow-md transition-all`}>
    <CardContent className={`flex items-center justify-between p-4 rounded-md ${color}`}>
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
      {icon}
    </CardContent>
  </Card>
);
