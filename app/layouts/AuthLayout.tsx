// app/components/layouts/AuthLayout.tsx
"use client";

import { ReactNode } from "react";
import AuthSidebar from "../components/AuthSidebar";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (

    <div className="h-screen flex">
      {/* Left Column (Image + Logo + Footer) */}
      <AuthSidebar/>
  
      {/* Right Column (Content) */}
      {/* Right Column (Content) */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
