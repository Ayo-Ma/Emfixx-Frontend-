"use client";

import React from "react";
import { Settings, Download } from "lucide-react";
import IconButton from "./IconButton";
import NotificationBell from "./NotificationBell";
import { Button } from "../ui";

interface NavbarProps {
  title: string;
  buttonText?: string;
  buttonIcon?: React.ReactNode;
  buttonLink?: string;
  apiUrl?: string;
  testMode?: boolean;
  onButtonClick?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  title,
  buttonText = "Export",
  buttonIcon = <Download className="w-4 h-4" />,
  apiUrl = "/api/notifications",
  testMode = true,
  onButtonClick = () => {},
}) => {
  return (
     <header className="flex items-center justify-between w-full bg-white">
      {/* Page Title */}
     <h4 className="font-semibold text-gray-900">{title}</h4>
      {/* Right Section */}
      <div className="flex justify-end gap-8">
        <NotificationBell apiUrl={apiUrl} testMode={testMode} href="/notifications"/>
        <IconButton
          icon={<Settings className="w-6 h-6 text-gray-700" />}
          href="/settings"
          aria-label="Settings"
        />
        <Button
          variant="primary"
          // href={buttonLink}
          icon={buttonIcon}
          className="flex items-center gap-2 bg-[#00104c] text-white px-4 py-2 rounded-full hover:bg-[#00186a] transition"
          onClick={onButtonClick}
          >{buttonText}</Button>
      </div>
    </header>
  );
};

export default Navbar;
