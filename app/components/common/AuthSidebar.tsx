"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "./Logo"; // ✅ import the new component

type AuthBackgroundProps = {
  children?: React.ReactNode;
  imageSrc?: string;
  logo?: string | React.ReactNode;
  companyName?: string;
};

export default function AuthSidebar({
  children,
  imageSrc = "/sidebar.jpg",
  logo = "EMFIXX",
  companyName = "Emfixx",
}: AuthBackgroundProps) {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);

  useEffect(() => {
    const current = new Date().getFullYear();
    if (current !== year) setYear(current);
  }, [year]);

  return (
    <div className="hidden lg:flex lg:flex-col lg:justify-between lg:w-[400px] text-white p-5 relative overflow-hidden">
      <Image
        src={imageSrc}
        alt="Background"
        fill
        className="object-cover opacity-90"
        priority
      />
      <div className="absolute inset-0 bg-black/40" />

      {/* ✅ Logo now simplified */}
      <div className="relative z-10">
        <Link href="/">
        <Logo logo={logo} companyName={companyName} />
        </Link>
      </div>

      {children && <div className="relative z-10">{children}</div>}

      <footer className="relative z-10 text-sm text-gray-300">
        <h3 className="mb-10 font-regular">
          Effortlessly manage your team and operation
        </h3>
        <p className="mt-2">By using this app, you agree to our</p>
        <p className="mt-2">
          <Link href="/terms" className="underline">
            Terms
          </Link>{" "}
          &{" "}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
        <p className="mt-2">&copy; {year} {companyName}. All rights reserved.</p>
      </footer>
    </div>
  );
}
