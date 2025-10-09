"use client";

// Update the import path if Sidebar is located elsewhere, for example:
import Sidebar from "../components/Sidebar";
// Or provide the correct relative path based on your project structure
import Navbar from "../components/Navbar";
import { CloudDownloadIcon, Download, DownloadIcon, FileDown } from "lucide-react";
// import ProtectedRoute from "../components/ProtectedRoute";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    // <ProtectedRoute>
      <div className="flex h-screen bg-gray-50">
        {/* <Sidebar collapsed={false} mobileOpen={false} onClose={() => {}} /> */}
        <Sidebar />
        <div className="flex flex-col flex-1 gap-4 p-6">
          <Navbar
        title="Dashboard"
        buttonText="Export"
        buttonIcon={<CloudDownloadIcon className="w-5 h-5" />}
        buttonLink="/export"
        apiUrl="/api/notifications"
       testMode={true} // set true for test data
      />
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    // </ProtectedRoute>
  );
}
