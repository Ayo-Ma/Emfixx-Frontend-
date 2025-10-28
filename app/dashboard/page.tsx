// app/dashboard/page.tsx
"use client";

import { Package, Users, Wrench } from "lucide-react";
import { KPICard } from "../components/ui";
// Update the import path below if the file exists elsewhere, e.g.:
import DashboardLayout from "../components/layouts/DashboardLayout";
import ProtectedRoute from "app/components/auth/ProtectedRoute";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
    <DashboardLayout>
      
       <div className="flex gap-4">
      <KPICard
        title="Open Work Order"
        icon={<Wrench className="w-5 h-5" />}
        status="success"
        statusText="Under target"
        statusValue="92.00"
        mainValue="173"
        trendText="+5 since last week"
        trendDirection="up"
        testMode={false}
        link="/work-orders"
      />

      <KPICard
        title="Inventory Items"
        icon={<Package className="w-5 h-5" />}
        status="warning"
        statusText="Slightly above"
        statusValue="12.50"
        mainValue="2,341"
        trendText="-12 since last week"
        trendDirection="down"
        apiUrl="/api/inventory" // Example of custom API endpoint
      />

      <KPICard
        title="Inventory Items"
        icon={<Package className="w-5 h-5" />}
        status="warning"
        statusText="Slightly above"
        statusValue="12.50"
        mainValue="2,341"
        trendText="-12 since last week"
        trendDirection="down"
      />

      <KPICard
        title="Technicians"
        icon={<Users className="w-5 h-5" />}
        status="error"
        statusText="Below target"
        statusValue="6.00"
        mainValue="23"
        trendText="-3 since last week"
        trendDirection="down"
      />

     
    </div>
    
    </DashboardLayout>
    </ProtectedRoute>
  );
}
