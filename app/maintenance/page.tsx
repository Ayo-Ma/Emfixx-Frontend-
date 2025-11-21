"use client";

import React from "react";

import { PlusIcon } from "lucide-react";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import ProtectedRoute from "app/components/auth/ProtectedRoute";

const MaintenancePage: React.FC = () => {
  const { push } = useToast();

  const openCreate = () => {
    push({ type: "info", message: "Create Maintenance task not yet implemented" });
  };

  return (
    <ProtectedRoute>
    <DashboardLayout
      navbarTitle="Maintenance"
      navbarButtonText="Add Maintenance Task"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
    >
      <div className="flex flex-col w-full h-full gap-4 py-2">
        {/* ✅ Add Maintenance content here later */}
      </div>
    </DashboardLayout>
    </ProtectedRoute>
  );
};

export default MaintenancePage;
