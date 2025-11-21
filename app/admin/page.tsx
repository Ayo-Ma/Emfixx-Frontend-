"use client";

import React from "react";
import { PlusIcon } from "lucide-react";
import { useToast } from "app/components/ui/form/lib/ToastProvider";
import DashboardLayout from "app/components/layouts/DashboardLayout";
import ProtectedRoute from "app/components/auth/ProtectedRoute";

const AdministrationPage: React.FC = () => {
  const { push } = useToast();

  const openCreate = () => {
    push({ type: "info", message: "Add Admin item not yet implemented" });
  };

  return (
    <ProtectedRoute>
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
    </ProtectedRoute>
  );
};

export default AdministrationPage;
