"use client";

// Update the import path if Sidebar is located elsewhere, for example:
import Sidebar from "../components/Sidebar";
// Or provide the correct relative path based on your project structure
import Navbar from "../components/Navbar";
// import ProtectedRoute from "../components/ProtectedRoute";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    // <ProtectedRoute>
      <div className="flex h-screen bg-gray-50">
        {/* <Sidebar collapsed={false} mobileOpen={false} onClose={() => {}} /> */}
        <Sidebar />
        {/* <div className="flex flex-col flex-1">
          <Navbar />
          <main className="flex-1 p-6 overflow-y-auto">{children}</main>
        </div> */}
      </div>
    // </ProtectedRoute>
  );
}
