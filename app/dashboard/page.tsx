// app/dashboard/page.tsx
"use client";

// Update the import path below if the file exists elsewhere, e.g.:
import DashboardLayout from "../layouts/DashboardLayout";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <h2 className="text-2xl font-bold mb-4">Welcome back!</h2>
      <p className="text-gray-600">
        This is your dashboard. You can view reports, manage settings, and more.
      </p>
    </DashboardLayout>
  );
}
