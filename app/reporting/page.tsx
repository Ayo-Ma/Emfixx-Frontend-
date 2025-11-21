"use client";

import React from "react";

import { PlusIcon } from "lucide-react";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import ProtectedRoute from "app/components/auth/ProtectedRoute";

const ReportingPage: React.FC = () => {
  const { push } = useToast();

  const openCreate = () => {
    push({ type: "info", message: "Report creation not yet implemented" });
  };

  return (
    <ProtectedRoute>
    <DashboardLayout
      navbarTitle="Reporting"
      navbarButtonText="Generate Report"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
    >
      <div className="flex flex-col w-full h-full gap-4 py-2">
        {/* ✅ Add Reports or Charts here later */}
      </div>
    </DashboardLayout>
    </ProtectedRoute>
  );
};

export default ReportingPage;
