"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/ui-demo", label: "UI Demo", icon: "🎨" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

type SidebarProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
};

export default function Sidebar({ collapsed, mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static z-50 h-screen border-r border-base bg-[var(--color-bg)] 
        transition-all duration-300 flex flex-col
        ${collapsed ? "w-20" : "w-64"}
        ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <nav className="flex-1 p-4 space-y-2 xs-text">
          {links.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                pathname === href
                  ? "bg-brand text-white"
                  : "hover:bg-neutral-100 dark:hover:bg-neutral-700"
              }`}
            >
              <span>{icon}</span>
              {!collapsed && <span>{label}</span>}

            </Link>
          ))}
        </nav>

        <footer className="p-4 xs-text text-muted mt-auto">
          {!collapsed && <>© {new Date().getFullYear()} Emfixx</>}
        </footer>
      </aside>
    </>
  );
}
