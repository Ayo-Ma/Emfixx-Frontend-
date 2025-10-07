"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import UserDropdown from "./UserDropdown"; // 👈 import component
// import { useAuth } from "@/app/context/AuthContext";

interface NavLink {
  href: string;
  label: string;
}

const navLinks: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {

  // const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed z-50 w-full bg-white shadow-md">
      <div className="container flex items-center justify-between px-4 py-3 mx-auto">
        {/* Logo */}
        <Link href="/" className="text-xl font-bold text-gray-800">
          MyApp
        </Link>
        <h1 className="text-xl font-bold">Dashboard</h1>
      <div className="flex items-center gap-4">
        {/* <span className="text-gray-600">{user?.email}</span> */}
        <button
          // onClick={logout}
          className="px-3 py-1 text-white bg-red-500 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

        {/* Desktop Nav */}
        <div className="items-center hidden space-x-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-gray-600 transition hover:text-gray-900"
            >
              {link.label}
            </Link>
          ))}

          {/* Profile Dropdown */}
          <UserDropdown
            avatarUrl="/vercel.svg"
            onLogout={() => console.log("User logged out")}
          />
        </div>

        {/* Mobile Hamburger */}
        <button
          className="text-gray-700 md:hidden"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="bg-white border-t border-gray-200 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block px-4 py-2 text-gray-600 hover:bg-gray-100"
            >
              {link.label}
            </Link>
          ))}

          {/* Profile Dropdown inside Mobile */}
          <div className="px-4 py-2 border-t border-gray-200">
            <UserDropdown />
          </div>
        </div>
      )}
    </nav>
  );
}
