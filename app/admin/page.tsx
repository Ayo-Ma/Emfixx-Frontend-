"use client";

import React from "react";
import { PlusIcon } from "lucide-react";
import { useToast } from "app/components/lib/ToastProvider";
import DashboardLayout from "app/components/layouts/DashboardLayout";

const AdministrationPage: React.FC = () => {
  const { push } = useToast();

  const openCreate = () => {
    push({ type: "info", message: "Add Admin item not yet implemented" });
  };

  return (
    <DashboardLayout
      navbarTitle="Administration"
      navbarButtonText="Add New Item"
      navbarButtonIcon={<PlusIcon className="w-4 h-4" />}
      navbarButtonClick={openCreate}
    >
      <div className="flex flex-col w-full h-full gap-4 py-2">
        {/* ✅ Add Administration content here later */}
      </div>
    </DashboardLayout>
  );
};

export default AdministrationPage;
