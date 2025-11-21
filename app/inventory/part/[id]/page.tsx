"use client";

import React from "react";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import { PlusIcon } from "lucide-react";
import DashboardLayout from "app/components/layouts/DashboardLayout";


const AuditHistoryPage: React.FC = () => {
  const { push } = useToast();

  const openCreate = () => {
    push({ type: "info", message: "Audit record creation not yet implemented" });
  };

  return (
    <DashboardLayout
      navbarTitle="Audit & History"
      navbarButtonText="Add Audit Record"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
    >
      <div className="flex flex-col w-full h-full gap-4 py-2">
        {/* ✅ Add Audit & History logs or tables here later */}
      </div>
    </DashboardLayout>
  );
};

export default AuditHistoryPage;
