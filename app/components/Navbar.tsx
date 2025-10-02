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
    <nav className="bg-white shadow-md fixed w-full z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="text-xl font-bold text-gray-800">
          MyApp
        </Link>
        <h1 className="font-bold text-xl">Dashboard</h1>
      <div className="flex items-center gap-4">
        {/* <span className="text-gray-600">{user?.email}</span> */}
        <button
          // onClick={logout}
          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-gray-600 hover:text-gray-900 transition"
            >
              {link.label}
            </Link>
          ))}

          {/* Profile Dropdown */}
          <UserDropdown
            avatarUrl="https://i.pravatar.cc/150?img=3"
            onLogout={() => console.log("User logged out")}
          />
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden text-gray-700"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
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
          <div className="border-t border-gray-200 px-4 py-2">
            <UserDropdown />
          </div>
        </div>
      )}
    </nav>
  );
}
