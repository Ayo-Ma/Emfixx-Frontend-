// app/components/layouts/AuthLayout.tsx
"use client";

import { ReactNode, useEffect } from "react";
import AuthSidebar from "../common/AuthSidebar";

interface AuthLayoutProps {
  children: ReactNode;
  title?: string; // Optional title prop
}

export default function AuthLayout({ children, title = "Emfixx | CMMS Web Application" }: AuthLayoutProps) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <div className="flex h-screen">
      {/* Left Column (Image + Logo + Footer) */}
      <AuthSidebar />

      {/* Right Column (Content) */}
      <div className="flex items-center justify-center flex-1 px-6 py-12 bg-gray-100">
        <div className="w-full max-w-3xl bg-gray-100">{children}</div>
      </div>
    </div>
  );
}
