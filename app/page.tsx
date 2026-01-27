"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import {
  Menu,
  X,
  Wrench,
  ClipboardList,
  ShieldCheck,
  BarChart3,
  Users,
  Package,
} from "lucide-react";
import Logo from "./components/common/Logo";
import RedirectIfAuthenticated from "./components/auth/RedirectIfAuthenticated";

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Smooth scroll for section links
useEffect(() => {
  const handleClick = (e: Event) => {
    const target = e.target as HTMLElement | null;
    const href = target?.getAttribute("href");

    if (href?.startsWith("#")) {
      e.preventDefault();
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      setMenuOpen(false);
    }
  };

  const anchors = document.querySelectorAll('a[href^="#"]');
  anchors.forEach((a) => a.addEventListener("click", handleClick));

  return () => {
    anchors.forEach((a) => a.removeEventListener("click", handleClick));
  };
}, []);



  const features = [
    {
      icon: <Package className="w-10 h-10 text-[#00104c]" />,
      title: "Asset Management",
      desc: "Centralize and monitor all equipment and facilities with real-time visibility.",
    },
    {
      icon: <ClipboardList className="w-10 h-10 text-[#00104c]" />,
      title: "Work Orders",
      desc: "Create, assign, and track maintenance jobs effortlessly from request to completion.",
    },
    {
      icon: <ShieldCheck className="w-10 h-10 text-[#00104c]" />,
      title: "Preventive Maintenance",
      desc: "Schedule recurring maintenance to prevent unexpected breakdowns.",
    },
    {
      icon: <Wrench className="w-10 h-10 text-[#00104c]" />,
      title: "Inventory & Spare Parts",
      desc: "Keep track of spare parts, suppliers, and stock levels with automatic alerts.",
    },
    {
      icon: <Users className="w-10 h-10 text-[#00104c]" />,
      title: "User & Roles",
      desc: "Manage teams, roles, and permissions for seamless collaboration.",
    },
    {
      icon: <BarChart3 className="w-10 h-10 text-[#00104c]" />,
      title: "Analytics & Reporting",
      desc: "Gain insights into maintenance KPIs and operational performance.",
    },
  ];

  return (
     <RedirectIfAuthenticated>
    <main className="flex flex-col min-h-screen text-gray-800 bg-gray-50 scroll-smooth">
      {/* ✅ Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 mx-auto max-w-7xl">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold text-[#00104c]">
          <Logo logo="EMFIXX" companyName="Emfixx" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden gap-8 text-sm font-medium md:flex">
            <a href="#about" className="transition hover:text-blue-600">
              About
            </a>
            <a href="#features" className="transition hover:text-blue-600">
              Features
            </a>
            <a href="#preview" className="transition hover:text-blue-600">
              Preview
            </a>
            <a href="#contact" className="transition hover:text-blue-600">
              Contact
            </a>
          </nav>

          {/* Auth Buttons (Desktop) */}
          <div className="hidden gap-3 md:flex">
            <Link
              href="/auth/login"
              className="px-4 py-2 text-sm transition border rounded-full hover:bg-gray-100"
            >
              Login
            </Link>
            <Link
              href="/auth/signup"
              className="px-4 py-2 text-sm bg-[#00104c] text-white rounded-full hover:bg-blue-900 transition"
            >
              Sign Up
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden focus:outline-none"
          >
            {menuOpen ? (
              <X className="w-6 h-6 text-[#00104c]" />
            ) : (
              <Menu className="w-6 h-6 text-[#00104c]" />
            )}
          </button>
        </div>

        {/* ✅ Mobile Dropdown */}
        {menuOpen && (
          <div className="bg-white border-t shadow-lg md:hidden">
            <nav className="flex flex-col items-center py-4 space-y-4 text-sm font-medium">
              <a href="#about" className="hover:text-blue-600">
                About
              </a>
              <a href="#features" className="hover:text-blue-600">
                Features
              </a>
              <a href="#preview" className="hover:text-blue-600">
                Preview
              </a>
              <a href="#contact" className="hover:text-blue-600">
                Contact
              </a>
              <Link
                href="/auth/login"
                className="w-4/5 py-2 text-center border rounded-full hover:bg-gray-100"
              >
                Login
              </Link>
              <Link
                href="/auth/signup"
                className="w-4/5 text-center bg-[#00104c] text-white py-2 rounded-full hover:bg-blue-900"
              >
                Sign Up
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* ✅ Hero Section */}
      <section
        id="hero"
        className="bg-[#00104c] text-white text-center py-32 px-6 mt-20"
      >
        <div className="max-w-4xl mx-auto">
          <h1 className="mb-4 text-5xl font-extrabold leading-tight">
            Smart Maintenance, Simplified
          </h1>
          <p className="mb-8 text-lg text-gray-300">
            EmFixx  helps you manage assets, plan preventive maintenance,
            and track performance — all in one unified platform.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/auth/signup"
              className="px-8 py-3 bg-white text-[#00104c] font-semibold rounded-full hover:bg-gray-100 transition"
            >
              Get Started Free
            </Link>
            <a
              href="#features"
              className="px-8 py-3 border border-white rounded-full font-semibold hover:bg-white hover:text-[#00104c] transition"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* ✅ About Section */}
      <section id="about" className="px-6 py-20 text-center bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="mb-4 text-3xl font-bold">What is EmFixx?</h2>
          <p className="text-lg text-gray-600">
            EmFixx is a next-generation Computerized Maintenance Management
            System that empowers teams to manage equipment, maintenance
            schedules, spare parts, and analytics with ease. Designed for
            efficiency, scalability, and simplicity.
          </p>
        </div>
      </section>

      {/* ✅ Features Section */}
      <section id="features" className="px-6 py-20 bg-gray-100">
        <h2 className="mb-12 text-3xl font-bold text-center">Key Features</h2>
        <div className="grid max-w-6xl gap-10 mx-auto sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item, i) => (
            <div
              key={i}
              className="p-6 text-center transition bg-white shadow rounded-2xl hover:shadow-lg"
            >
              <div className="flex justify-center mb-4">{item.icon}</div>
              <h4 className="mb-2 text-xl font-semibold">{item.title}</h4>
              <p className="text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ✅ Preview Section */}
      <section id="preview" className="px-6 py-20 text-center bg-white">
        <h2 className="mb-8 text-3xl font-bold">See It in Action</h2>
        <div className="max-w-5xl mx-auto overflow-hidden border shadow-lg rounded-xl">
      <Image
        src="/images/dashboard-preview.png"
        alt=" Dashboard Preview"
        width={1200}
        height={600}
        className="object-cover w-full"
      />
        </div>
      </section>

      {/* ✅ Contact Section */}
      <section id="contact" className="px-6 py-20 text-center bg-gray-100">
        <h2 className="mb-4 text-2xl font-bold">Get in Touch</h2>
        <p className="mb-8 text-gray-600">
          Interested in EmFixx? Contact us for demos or partnership
          opportunities.
        </p>
        <a
          href="mailto:info@emfixx.com"
          className="px-6 py-3 bg-[#00104c] text-white rounded-full font-semibold hover:bg-blue-900 transition"
        >
          Contact Us
        </a>
      </section>

      {/* ✅ Footer */}
      <footer className="py-8 text-sm text-center text-gray-500 bg-gray-100">
        <p>
          © {new Date().getFullYear()} EmFixx  — Designed for smarter
          maintenance management.
        </p>
      </footer>
    </main>
     </RedirectIfAuthenticated>
  );
}
