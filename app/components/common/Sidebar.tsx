"use client";

import { useState, useEffect, ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Wrench,
  Package,
  Clock,
  Users,
  History,
  BarChart2,
  LogOut,
  Menu,
  X,
  Truck,
} from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "app/context/AuthContext";

interface SidebarProps {
  bottomSection?: ReactNode; // 🔹 Custom React node for bottom section
  profileImage?: string; // 🔹 Default fallback if custom bottomSection not used
  profileName?: string;
  profileRole?: string;
  showLogout?: boolean;
  onLogout?: () => void;
}

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { name: "Work Order", icon: Wrench, href: "/work-order" },
  { name: "Inventory", icon: Package, href: "/inventory" },
  { name: "Suppliers", icon: Truck , href: "/suppliers" },
  { name: "Maintenance", icon: Clock, href: "/maintenance" },
  { name: "Administration", icon: Users, href: "/admin" },
  { name: "Audit & History", icon: History, href: "/audit" },
  { name: "Reporting", icon: BarChart2, href: "/reporting" },
  
];

export default function Sidebar({
  bottomSection,
  profileImage = "/sidebar.jpg",
  profileName = "Total Energies",
  profileRole = "Oil & Gas",
  showLogout = true,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  // profileName = user?.name || "Guest User";
// const displayRole = user?.role || "User";
// const displayImage = user?.profileImage || "/sidebar.jpg";



  // 🧠 Load sidebar state & detect screen size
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

  // 💾 Persist collapse state (for desktop only)
  useEffect(() => {
    if (!isMobile) {
      localStorage.setItem("sidebarCollapsed", collapsed.toString());
    }
  }, [collapsed, isMobile]);

  // 🧩 Sidebar core element
  const sidebarContent = (
    <div
      className={`h-screen bg-[#111A38] text-white flex flex-col justify-between py-6 shadow-xl transition-all duration-300 ${
        collapsed ? "w-[80px]" : "w-[230px]"
      }`}
    >
      {/* --- Top Section --- */}
      <div className="flex flex-col">
        <div
          className={`flex items-center justify-between px-4 pb-6 border-b border-white/10 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          {!collapsed && 
          <Link href="/">
        <Logo logo="EMFIXX" companyName="Emfixx" />
        </Link>
          }
          <button
            onClick={() =>
              isMobile ? setOpen(false) : setCollapsed(!collapsed)
            }
            className="transition-colors text-white/70 hover:text-white"
          >
            {isMobile ? <X size={22} /> : collapsed ? <Menu size={22} /> : <X size={22} />}
          </button>
        </div>

        <nav className="flex flex-col gap-1 mt-6">
            {menuItems.map(({ name, icon: Icon, href }) => {
              const isActive = pathname.startsWith(href);
              return (
                <Link
                  key={name}
                  href={href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  } ${collapsed ? "justify-center" : ""}`}
                  onClick={() => isMobile && setOpen(false)}
                >
                  <Icon size={20} strokeWidth={1.8} />
                  {!collapsed && (
                    <span className="text-sm font-medium">{name}</span>
                  )}
                </Link>
              );
            })}
          </nav>

      </div>

      {/* --- Bottom Section (Customizable) --- */}
      {bottomSection ? (
        // 👇 If user passes a custom React node
        <div className="px-4 pt-4 border-t border-white/10">{bottomSection}</div>
      ) : (
        // 👇 Default layout
        <div
          className={`flex items-center justify-between px-4 pt-4 border-t border-white/10 transition-all duration-300 ${
            collapsed ? "flex-col gap-6" : ""
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-12 h-12 overflow-hidden bg-gray-200 rounded-full">
              <Link 
              href={"/org"}
              >
               <Image
                src={profileImage}
                alt={profileName}
                width={48}
                height={48}
                className="object-cover w-full h-auto"
              />
              </Link>
             
            </div>
            {!collapsed && (
              <div>
                 <Link 
              href={"/org"}
              ><p className="text-sm font-semibold leading-tight">
                  {profileName}
                </p></Link>
                
                <p className="text-xs text-white/60">{profileRole}</p>
              </div>
            )}
          </div>

          {showLogout && (
            <LogOut
              className="transition-colors cursor-pointer text-white/70 hover:text-white"
              size={20}
              strokeWidth={1.6}
              onClick={logout}
            />
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      {!isMobile && sidebarContent}

      {/* Mobile Drawer */}
      {isMobile && (
        <>
          {/* Top Bar Toggle */}
          <button
            onClick={() => setOpen(true)}
            className="fixed top-4 left-4 z-50 bg-[#111A38] text-white p-2 rounded-lg shadow-lg hover:bg-[#1a2550] transition-colors"
          >
            <Menu size={22} />
          </button>

          {/* Overlay */}
          {open && (
            <div
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
          )}

          {/* Drawer */}
          <div
            className={`fixed top-0 left-0 z-50 h-full transform transition-transform duration-300 ${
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
