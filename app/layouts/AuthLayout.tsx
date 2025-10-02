// app/components/layouts/AuthLayout.tsx
"use client";

import { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="h-screen flex">
      {/* Left Column (Image + Logo + Footer) */}
   <div className="hidden lg:flex lg:flex-col lg:justify-between lg:w-1/3 xl:w-1/4 text-white p-5 relative overflow-hidden">
  {/* Background Image */}
  <Image
    src="/sidebar.jpg"
    alt="Background"
    fill
    className="object-cover opacity-90"
    priority
  />

  {/* Dark Overlay (optional for readability) */}
  <div className="absolute inset-0 bg-black/30" />

  {/* Logo */}
  <div className="relative z-10">
    <Link href="/" className="text-2xl font-bold">
      Emfixx
    </Link>
  </div>

  {/* Footer */}
  <footer className="relative z-10 text-sm text-gray-300">
    <h3 className="mb-10 font-regular">
      Effortlessly manage your team and operation
    </h3>
    <p>
      By using this app, you agree to our{" "}
      <Link href="/terms" className="underline">
        Terms
      </Link>{" "}
      &{" "}
      <Link href="/privacy" className="underline">
        Privacy Policy
      </Link>
      .
    </p>
    <p className="mt-2">&copy; {new Date().getFullYear()} Emfixx. All rights reserved.</p>
  </footer>
</div>


      {/* Right Column (Content) */}
      {/* Right Column (Content) */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
