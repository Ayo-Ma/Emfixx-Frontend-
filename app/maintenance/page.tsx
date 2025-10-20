"use client";

import React from "react";

import { PlusIcon } from "lucide-react";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { useToast } from "app/components/lib/ToastProvider";

const MaintenancePage: React.FC = () => {
  const { push } = useToast();

  const openCreate = () => {
    push({ type: "info", message: "Create Maintenance task not yet implemented" });
  };

  return (
    <DashboardLayout
      navbarTitle="Maintenance"
      navbarButtonText="Add Maintenance Task"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
    >
      <div className="flex flex-col w-full gap-4 py-2 h-full">
        {/* ✅ Add Maintenance content here later */}
      </div>
    </DashboardLayout>
  );
};

export default MaintenancePage;
