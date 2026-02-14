"use client";


import { CloudDownloadIcon } from "lucide-react";
import SuperAdminSidebar from "./SuperAdminSidebar";
import Navbar from "app/components/common/Navbar";
import OfflineBanner from "app/components/common/OfflineBanner";


interface SuperAdminLayoutProps {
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

  /** Optional button click handler */
  navbarButtonClick?: () => void;
}

export default function SuperAdminLayout({
  children,
  navbarTitle = "Super Admin",
  navbarButtonText = "Export",
  navbarButtonIcon = <CloudDownloadIcon className="w-5 h-5" />,
  navbarButtonLink = "/super-admin/export",
  apiUrl = "/api/notifications",
  testMode = true,
  navbarButtonClick = () => {},
}: SuperAdminLayoutProps) {
  return (
      <div className="flex w-full min-h-screen">
        <SuperAdminSidebar />

        <div className="flex flex-col flex-1  gap-4 p-6">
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
  );
}
