"use client";

// Update the import path if Sidebar is located elsewhere, for example:
import Sidebar from "../common/Sidebar";
// Or provide the correct relative path based on your project structure
import Navbar from "../common/Navbar";
import { CloudDownloadIcon } from "lucide-react";
import { OfflineBanner } from "../common/OfflineBanner";
import ProtectedRoute from "../auth/ProtectedRoute";
// import ProtectedRoute from "../components/ProtectedRoute";

interface DashboardLayoutProps {
  children: React.ReactNode;
  /** Navbar title */
  navbarTitle?: string;
  /** Navbar button text */
  navbarButtonText?: string;
  /** Navbar button icon */
  navbarButtonIcon?: React.ReactNode;
  /** Navbar button link */
  navbarButtonLink?: string;
  /** API URL for notifications */
  apiUrl?: string;
  /** Whether to use test mode for navbar data */
  testMode?: boolean;
  /** Optional background color */
  backgroundColor?: string;
  /** Optional button click handler */
  navbarButtonClick?: () => void;
}

export default function DashboardLayout({
  children,
  navbarTitle = "Dashboard",
  navbarButtonText = "Export",
  navbarButtonIcon = <CloudDownloadIcon className="w-5 h-5" />,
  navbarButtonLink = "/export",
  apiUrl = "/api/notifications",
  testMode = true,
  backgroundColor = "bg-gray-50",
  navbarButtonClick = () => {},
}: DashboardLayoutProps) {
  return (
    <ProtectedRoute>
    
    <div className={`flex h-full w-full ${backgroundColor}`}>
      <Sidebar/>
      <div className="flex flex-col flex-1 gap-4 p-6">
        <Navbar
          title={navbarTitle}
          buttonText={navbarButtonText}
          buttonIcon={navbarButtonIcon}
          buttonLink={navbarButtonLink}
          apiUrl={apiUrl}
          testMode={testMode}
          onButtonClick={navbarButtonClick}
        />
        <main className="flex-1 overflow-y-auto">
          <OfflineBanner /> 
          {children}
          
          </main>
      </div>
    </div>
   </ProtectedRoute>
  );
}
