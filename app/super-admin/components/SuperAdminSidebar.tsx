"use client";

import { useState, useEffect, ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  LogOut,
  Menu,
  X,
  BuildingIcon,
  SettingsIcon,
  HistoryIcon,
  ShieldCheckIcon,
} from "lucide-react";

import { useAuth } from "app/context/AuthContext";
import Logo from "app/components/common/Logo";

/* =======================
   Types
======================= */

interface SuperAdminSidebarProps {
  bottomSection?: ReactNode;
  showLogout?: boolean;
}

/* =======================
   Menu
======================= */

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/super-admin/dashboard" },
  { name: "Organizations", icon: BuildingIcon, href: "/super-admin/organizations" },
  { name: "Adminstrators", icon: Users, href: "/super-admin/users" },
  { name: "Roles", icon: ShieldCheckIcon, href: "/super-admin/roles" },
  { name: "Audit Logs", icon: HistoryIcon, href: "/super-admin/audit-logs" },
  { name: "System Settings", icon: SettingsIcon, href: "/super-admin/system-settings" },
];

/* =======================
   Component
======================= */

export default function SuperAdminSidebar({
  bottomSection,
  showLogout = true,
}: SuperAdminSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [open, setOpen] = useState(false);

  const pathname = usePathname();
  const { auth, logout } = useAuth();

  const profileName = auth?.user.fullName ?? "System Administrator";
  const profileRole = auth?.user.roleName ?? "Super Admin";
  const profileImage = "/sidebar.jpg";

  /* Detect screen size & load collapse state */
  useEffect(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    const mobile = window.innerWidth < 1024;

    setIsMobile(mobile);
    setCollapsed(saved === "true" || mobile);

    const handleResize = () => {
      const mobileView = window.innerWidth < 1024;
      setIsMobile(mobileView);
      if (mobileView) {
        setCollapsed(true);
        setOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /* Persist collapse (desktop only) */
  useEffect(() => {
    if (!isMobile) {
      localStorage.setItem("sidebarCollapsed", collapsed.toString());
    }
  }, [collapsed, isMobile]);

  /* Sidebar core */
  const sidebarContent = (
    <div
      className={`h-screen bg-[#111A38] text-white flex flex-col justify-between py-6 shadow-xl transition-all duration-300 ${
        collapsed ? "w-[80px]" : "w-[230px]"
      }`}
    >
      {/* Top */}
      <div>
        <div
          className={`flex items-center justify-between px-4 pb-6 border-b border-white/10 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          {!collapsed && (
            <Link href="/super-admin/dashboard">
              <Logo logo="EMFIXX" companyName="Emfixx" />
            </Link>
          )}

          <button
            onClick={() => (isMobile ? setOpen(false) : setCollapsed(!collapsed))}
            className="transition-colors text-white/70 hover:text-white"
          >
            {isMobile ? <X size={22} /> : collapsed ? <Menu size={22} /> : <X size={22} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1 mt-6">
          {menuItems.map(({ name, icon: Icon, href }) => {
            const isActive = pathname.startsWith(href);

            return (
              <Link
                key={name}
                href={href}
                onClick={() => isMobile && setOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <Icon size={20} strokeWidth={1.8} />
                {!collapsed && <span className="text-sm font-medium">{name}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom */}
      {bottomSection ? (
        <div className="px-4 pt-4 border-t border-white/10">{bottomSection}</div>
      ) : (
        <div
          className={`flex items-center justify-between px-4 pt-4 border-t border-white/10 ${
            collapsed ? "flex-col gap-6" : ""
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 overflow-hidden bg-gray-200 rounded-full">
              <Image
                src={profileImage}
                alt={profileName}
                width={48}
                height={48}
                className="object-cover w-full h-full"
              />
            </div>

            {!collapsed && (
              <div>
                <p className="text-sm font-semibold">{profileName}</p>
                <p className="text-xs text-white/60">{profileRole}</p>
              </div>
            )}
          </div>

          {showLogout && (
            <LogOut
              size={20}
              strokeWidth={1.6}
              className="cursor-pointer text-white/70 hover:text-white"
              onClick={logout}
            />
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop */}
      {!isMobile && sidebarContent}

      {/* Mobile */}
      {isMobile && (
        <>
          <button
            onClick={() => setOpen(true)}
            className="fixed top-4 left-4 z-50 bg-[#111A38] p-2 rounded-lg text-white shadow-lg"
          >
            <Menu size={22} />
          </button>

          {open && (
            <div
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
          )}

          <div
            className={`fixed top-0 left-0 z-50 h-full transition-transform duration-300 ${
              open ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            {sidebarContent}
          </div>
        </>
      )}
    </>
  );
}
